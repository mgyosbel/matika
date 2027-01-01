import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import { DATA_MISTAKES, generateCompare, generateHowMany, generateSortCount, SURVEY_IDS, type DataProblem, type DataTable } from '$lib/math/data';
import { categoryCount, data, question } from './activity';

const fruit: DataTable = {
	survey: 'fruta',
	rows: [
		{ category: 0, count: 9 },
		{ category: 1, count: 4 },
		{ category: 3, count: 6 }
	]
};
const weather: DataTable = {
	survey: 'tiempo',
	rows: [
		{ category: 0, count: 12 },
		{ category: 2, count: 1 },
		{ category: 3, count: 5 }
	]
};
const at = (p: DataProblem, answer: number) => feedbackFor(data, p, { answer, attempt: 1, support: 'independent', work: null });

describe('data Activity', () => {
	it('prefixes every Diagnosed mistake id', () => {
		for (const m of data.mistakes) expect(m).toMatch(/^data:/);
	});

	it('asks with the right gender and verb', () => {
		expect(question({ type: 'how-many', table: fruit, row: 1 })).toBe('¿Cuántos plátanos hay?');
		expect(question({ type: 'how-many', table: fruit, row: 0 })).toBe('¿Cuántas manzanas hay?');
		expect(question({ type: 'how-many', table: weather, row: 1 })).toBe('¿Cuántos días de lluvia hubo?');
		expect(question({ type: 'difference', table: fruit, a: 0, b: 1 })).toBe('¿Cuántas manzanas más que plátanos hay?');
		expect(question({ type: 'total', table: fruit })).toBe('¿Cuántas frutas hay en total?');
		expect(question({ type: 'total', table: weather })).toBe('¿Cuántos días hubo en total?');
		expect(question({ type: 'tally-read', count: 3 })).toBe('¿Cuántos palotes hay?');
	});

	it('uses singular and plural correctly', () => {
		expect(categoryCount(fruit.survey, 3, 1)).toBe('1 pera');
		expect(categoryCount(weather.survey, 2, 1)).toBe('1 día de lluvia');
		expect(categoryCount(weather.survey, 0, 12)).toBe('12 días de sol');
		expect(data.worked({ type: 'tally-read', count: 6 })).toBe('Hay 1 grupo de 5 y 1 palote suelto: 5, 6. Son 6 palotes.');
		expect(data.worked({ type: 'tally-read', count: 10 })).toBe('Hay 2 grupos de 5: 5, 10. Son 10 palotes.');
		expect(data.worked({ type: 'tally-read', count: 3 })).toBe('Hay 3 palotes sueltos: 1, 2, 3. Son 3 palotes.');
		expect(data.worked({ type: 'how-many', table: weather, row: 1 })).toBe('En la fila de días de lluvia hay 1 palote suelto: 1. Hubo 1 día de lluvia.');
	});

	it('explains every question with the table', () => {
		expect(data.worked({ type: 'how-many', table: fruit, row: 0 })).toBe(
			'En la fila de manzanas hay 1 grupo de 5 y 4 palotes sueltos: 5, 6, 7, 8, 9. Hay 9 manzanas.'
		);
		expect(data.worked({ type: 'most', table: fruit })).toBe('La fila de manzanas es la que tiene más palotes: 9. Hay más manzanas.');
		expect(data.worked({ type: 'least', table: weather })).toBe('La fila de días de lluvia es la que tiene menos palotes: 1. Hubo menos días de lluvia.');
		expect(data.worked({ type: 'difference', table: fruit, a: 0, b: 1 })).toBe(
			'Hay 9 manzanas y 4 plátanos. Si emparejas cada plátano con una manzana, sobran 5 manzanas: 9 − 4 = 5.'
		);
		expect(data.worked({ type: 'total', table: fruit })).toBe('Juntamos todas las filas: 9 + 4 + 6 = 19. Hay 19 frutas en total.');
		expect(data.worked({ type: 'sort-count', survey: 'granja', items: [1, 0, 1], target: 0 })).toBe('Contamos solo las vacas: 1. Hay 1 vaca.');
	});

	it('gives a hint for every mistake, in every problem type, that names no number but the group of 5', () => {
		const ps: DataProblem[] = [
			{ type: 'sort-count', survey: 'fruta', items: [0, 1, 0], target: 0 },
			{ type: 'tally-read', count: 12 },
			{ type: 'how-many', table: fruit, row: 0 },
			{ type: 'most', table: fruit },
			{ type: 'least', table: fruit },
			{ type: 'difference', table: fruit, a: 0, b: 1 },
			{ type: 'total', table: fruit }
		];
		for (const p of ps)
			for (const m of DATA_MISTAKES) {
				const h = data.hint(p, m, 'independent');
				expect(h.length).toBeGreaterThan(10);
				expect(h).not.toMatch(/\p{Extended_Pictographic}/u);
				expect(h.replace(/5 palotes: 4 de pie y 1|de 5 en 5|de 5/g, '')).not.toMatch(/\d/);
			}
	});

	it('explains in words only, without pictures, for every survey', () => {
		for (const survey of SURVEY_IDS)
			for (let seed = 0; seed < 20; seed++)
				for (const p of [generateSortCount(seed, survey, 3), generateHowMany(seed, survey, 4), generateCompare(seed, survey, 'most')])
					expect(question(p) + data.worked(p)).not.toMatch(/\p{Extended_Pictographic}/u);
	});

	it('diagnoses through the engine', () => {
		expect(at({ type: 'tally-read', count: 12 }, 14)).toMatchObject({ kind: 'hint', mistake: 'data:miscount-five' });
		expect(at({ type: 'most', table: fruit }, 1)).toMatchObject({ kind: 'hint', mistake: 'data:more-less-swapped' });
		const f = at({ type: 'difference', table: fruit, a: 0, b: 1 }, 13);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'data:total-not-difference' });
		if (f.kind === 'hint') expect(f.text).toContain('empareja');
	});

	it('offers a Refuerzo demo', () => {
		expect(data.refuerzo?.({ type: 'tally-read', count: 12 })).toMatchObject({ kind: 'explore', widget: { type: 'tally', total: 12 } });
		const r = data.refuerzo?.({ type: 'total', table: fruit });
		expect(r).toMatchObject({ kind: 'explore', widget: { type: 'build', survey: 'fruta' } });
		if (r?.kind === 'explore' && r.widget?.type === 'build') expect(r.widget.items).toHaveLength(19);
	});
});
