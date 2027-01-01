import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import { generateBuildBar, generateBuildPictogram, generateChartQuestion, type Chart, type ChartProblem } from '$lib/math/charts';
import { DATA_MISTAKES, SURVEY_IDS, type DataTable } from '$lib/math/data';
import { data, question } from './activity';

const fruit: DataTable = {
	survey: 'fruta',
	rows: [
		{ category: 0, count: 7 },
		{ category: 1, count: 4 },
		{ category: 2, count: 10 }
	]
};
const days: DataTable = {
	survey: 'tiempo',
	rows: [
		{ category: 0, count: 1 },
		{ category: 2, count: 5 }
	]
};
const pict1: Chart = { kind: 'pictogram', scale: 1 };
const pict2: Chart = { kind: 'pictogram', scale: 2 };
const bars: Chart = { kind: 'bars', labels: 1 };
const bars2: Chart = { kind: 'bars', labels: 2 };
const at = (p: ChartProblem, answer: number) => feedbackFor(data, p, { answer, attempt: 1, support: 'independent', work: null });

describe('data Activity on charts', () => {
	it('asks with the right gender and verb', () => {
		expect(question({ type: 'chart', chart: pict2, question: { type: 'how-many', table: fruit, row: 1 } })).toBe('¿Cuántos plátanos hay?');
		expect(question({ type: 'build-pictogram', scale: 2, table: fruit, row: 0 })).toBe('¿Cuántos dibujos van en la fila de las manzanas?');
		expect(question({ type: 'build-bar', table: days, row: 0 })).toBe('¿Hasta qué número sube la barra de los días de sol?');
	});

	it('explains a half icon as 1', () => {
		expect(data.worked({ type: 'chart', chart: pict2, question: { type: 'how-many', table: fruit, row: 0 } })).toBe(
			'En la fila de manzanas hay 3 dibujos enteros y medio dibujo. Cada dibujo vale 2 y el medio vale 1: 2, 4, 6 y 7. Hay 7 manzanas.'
		);
		expect(data.worked({ type: 'chart', chart: pict2, question: { type: 'how-many', table: days, row: 0 } })).toBe(
			'En la fila de días de sol hay medio dibujo. El medio dibujo vale 1. Hubo 1 día de sol.'
		);
		expect(data.worked({ type: 'chart', chart: pict2, question: { type: 'how-many', table: fruit, row: 2 } })).toBe(
			'En la fila de naranjas hay 5 dibujos enteros. Cada dibujo vale 2: 2, 4, 6, 8 y 10. Hay 10 naranjas.'
		);
		expect(
			data.worked({ type: 'chart', chart: pict2, question: { type: 'how-many', table: { survey: 'granja', rows: [{ category: 0, count: 2 }] }, row: 0 } })
		).toBe('En la fila de vacas hay 1 dibujo entero. Cada dibujo vale 2. Hay 2 vacas.');
		expect(data.worked({ type: 'chart', chart: pict1, question: { type: 'how-many', table: days, row: 0 } })).toBe(
			'En la fila de días de sol hay 1 dibujo. Cada dibujo es 1. Hubo 1 día de sol.'
		);
	});

	it('explains bars from 0, also between two labelled lines', () => {
		expect(data.worked({ type: 'chart', chart: bars, question: { type: 'how-many', table: fruit, row: 0 } })).toBe(
			'La barra de manzanas sube desde el 0 hasta la línea del 7. Hay 7 manzanas.'
		);
		expect(data.worked({ type: 'chart', chart: bars2, question: { type: 'how-many', table: fruit, row: 0 } })).toBe(
			'La barra de manzanas sube desde el 0 hasta la línea sin número que hay entre el 6 y el 8: es el 7. Hay 7 manzanas.'
		);
	});

	it('explains the questions with the numbers read from the chart', () => {
		expect(data.worked({ type: 'chart', chart: bars, question: { type: 'most', table: fruit } })).toBe(
			'Leemos el gráfico: 7 manzanas, 4 plátanos y 10 naranjas. Hay más naranjas: 10.'
		);
		expect(data.worked({ type: 'chart', chart: bars, question: { type: 'difference', table: fruit, a: 2, b: 1 } })).toBe(
			'Leemos el gráfico: 10 naranjas y 4 plátanos. 10 − 4 = 6. Hay 6 naranjas más que plátanos.'
		);
		expect(data.worked({ type: 'chart', chart: pict1, question: { type: 'total', table: days } })).toBe(
			'Leemos el gráfico: 1 día de sol y 5 días de lluvia. Juntamos: 1 + 5 = 6. Hubo 6 días en total.'
		);
		expect(data.worked({ type: 'build-pictogram', scale: 2, table: { survey: 'granja', rows: [{ category: 0, count: 6 }] }, row: 0 })).toBe(
			'En la tabla hay 6 vacas. Cada dibujo vale 2: 2, 4, 6. Van 3 dibujos.'
		);
		expect(data.worked({ type: 'build-pictogram', scale: 2, table: { survey: 'granja', rows: [{ category: 0, count: 2 }] }, row: 0 })).toBe(
			'En la tabla hay 2 vacas. Cada dibujo vale 2, así que va 1 dibujo.'
		);
		expect(data.worked({ type: 'build-pictogram', scale: 1, table: days, row: 0 })).toBe('En la tabla hay 1 día de sol. Cada dibujo es 1: va 1 dibujo.');
		expect(data.worked({ type: 'build-bar', table: fruit, row: 1 })).toBe('En la tabla hay 4 plátanos. La barra empieza en el 0 y sube hasta la línea del 4.');
	});

	it('gives hints that name no number, never mention tallies on a chart and fit the chart', () => {
		const tables = [fruit, days];
		const ps: ChartProblem[] = [];
		for (const table of tables)
			for (const chart of [pict1, pict2, bars, bars2]) {
				ps.push({ type: 'chart', chart, question: { type: 'how-many', table, row: 0 } });
				ps.push({ type: 'chart', chart, question: { type: 'most', table } });
				ps.push({ type: 'chart', chart, question: { type: 'least', table } });
				ps.push({ type: 'chart', chart, question: { type: 'difference', table, a: 1, b: 0 } });
				ps.push({ type: 'chart', chart, question: { type: 'total', table } });
			}
		for (const p of ps)
			for (const m of DATA_MISTAKES)
				for (const s of ['guided', 'independent', 'paper'] as const) {
					const h = data.hint(p, m, s);
					expect(h.length).toBeGreaterThan(10);
					expect(h).not.toMatch(/\p{Extended_Pictographic}/u);
					expect(h.replace(/de 2 en 2|vale 2|vale 1|es 1|por cada 2|el 0/g, '')).not.toMatch(/\d/);
					expect(h).not.toMatch(/palote/);
					if (p.type !== 'chart') continue;
					if (p.chart.kind === 'bars') expect(h).not.toMatch(/dibujo|fila/);
					else expect(h).not.toMatch(/barra|línea/);
					if (p.chart.kind === 'pictogram' && p.chart.scale === 1) expect(h).not.toMatch(/vale 2|medio/);
				}
	});

	it('hints about the half icon and the gridlines', () => {
		const f = at({ type: 'chart', chart: pict2, question: { type: 'how-many', table: fruit, row: 0 } }, 4);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'data:counted-icons' });
		if (f.kind === 'hint') expect(f.text).toContain('vale 2');
		const g = at({ type: 'chart', chart: bars, question: { type: 'how-many', table: fruit, row: 0 } }, 8);
		expect(g).toMatchObject({ kind: 'hint', mistake: 'data:wrong-gridline' });
		const s = at({ type: 'chart', chart: bars, question: { type: 'most', table: fruit } }, 1);
		if (s.kind === 'hint') expect(s.text).toContain('más baja');
	});

	it('uses the right gender in hints and worked examples', () => {
		const f = at({ type: 'chart', chart: bars, question: { type: 'difference', table: fruit, a: 0, b: 1 } }, 11);
		if (f.kind === 'hint') expect(f.text).toContain('cuántas más');
		const p = at({ type: 'chart', chart: bars, question: { type: 'difference', table: fruit, a: 1, b: 0 } }, 99);
		expect(p.kind).toBe('hint');
	});

	it('asks, answers and explains every generated problem in words only', () => {
		for (const survey of SURVEY_IDS)
			for (let seed = 0; seed < 30; seed++) {
				const ps: ChartProblem[] = [
					generateBuildPictogram(seed, survey, 1),
					generateBuildPictogram(seed, survey, 2),
					generateBuildBar(seed, survey),
					...[pict1, pict2, bars, bars2].flatMap((c) =>
						(['how-many', 'most', 'least', 'difference', 'total'] as const).map((t) => generateChartQuestion(seed, survey, c, t))
					)
				];
				for (const p of ps) {
					const text = question(p) + data.worked(p);
					expect(question(p)).toMatch(/^¿.*\?$/);
					expect(text).not.toMatch(/\p{Extended_Pictographic}|undefined|NaN/u);
					expect(text).not.toMatch(/\b1 (dibujos|días|manzanas|plátanos|naranjas|peras|vacas|cerdos|gallinas|ovejas)\b/);
				}
			}
	});

	it('offers a chart Refuerzo demo', () => {
		expect(data.refuerzo?.({ type: 'chart', chart: pict2, question: { type: 'total', table: fruit } })).toMatchObject({
			kind: 'explore',
			widget: { type: 'chart', chart: pict2, table: fruit, byRow: true }
		});
		expect(data.refuerzo?.({ type: 'build-bar', table: fruit, row: 0 })).toMatchObject({ widget: { type: 'chart', chart: bars } });
	});
});
