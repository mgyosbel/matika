import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import type { PlaceProblem } from '$lib/math/place-value';
import { answerOf, CIEN_SLIP, diagnosePlace } from '$lib/math/place-value';
import { placesFull } from '$lib/math/place-value';
import { hasPicture, placeValue } from './activity';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;

const THOUSANDS: PlaceProblem[] = [
	{ type: 'count', n: 2314, show: 'blocks' },
	{ type: 'count', n: 1234, show: 'loose' },
	{ type: 'place', n: 4725, place: 3, show: 'digits' },
	{ type: 'place', n: 4725, place: 2, show: 'blocks' },
	{ type: 'place', n: 4725, place: 0, show: 'digits' },
	{ type: 'compose', parts: [5, 0, 0, 3] },
	{ type: 'compose', parts: [1, 1, 1, 1] },
	{ type: 'compose', parts: [0, 4, 0, 3] },
	{ type: 'word', n: 3040 },
	{ type: 'word', n: 7005 },
	{ type: 'word', n: 1000 },
	{ type: 'name', n: 1205 },
	{ type: 'name', n: 3040 },
	{ type: 'name', n: 4725 },
	{ type: 'split', n: 3507, parts: [null, 0, 0, 3], form: 'places' },
	{ type: 'split', n: 3527, parts: [null, 0, 0, 3], form: 'places' },
	{ type: 'split', n: 4725, parts: [5, 2, null], form: 'places' },
	{ type: 'split', n: 3507, parts: [7, 0, null, 3000], form: 'sum' },
	{ type: 'split', n: 3507, parts: [null, 0, 500, 3000], form: 'sum' },
	{ type: 'split', n: 4725, parts: [5, 20, 700, null], form: 'sum' }
];

const at = (p: PlaceProblem, answer: number, support: (typeof SUPPORTS)[number] = 'independent') =>
	feedbackFor(placeValue, p, { answer, attempt: 1, support, work: null });
const hint = (p: PlaceProblem, answer: number, support: (typeof SUPPORTS)[number] = 'independent') => {
	const f = at(p, answer, support);
	return f.kind === 'hint' ? f.text : '';
};

describe('placeValue with thousands', () => {
	it('writes the four places in full, zeros included, singular for one', () => {
		expect(placesFull(3040)).toBe('3 unidades de millar, 0 centenas, 4 decenas y 0 unidades');
		expect(placesFull(1111)).toBe('1 unidad de millar, 1 centena, 1 decena y 1 unidad');
	});

	it('has a hint for every mistake, support and problem, with no colour-only or singular/plural slips', () => {
		for (const p of THOUSANDS)
			for (const m of placeValue.mistakes)
				for (const s of SUPPORTS) {
					const h = placeValue.hint(p, m, s);
					expect(h.length).toBeGreaterThan(10);
					expect(h).not.toMatch(/roj|verde|azul|morad/);
					expect(h).not.toMatch(/\b1 (unidades|centenas|decenas)\b|\bmillares\b(?! con)|\bun (unidad|centena|decena)|\b(los|unos) (unidades|centenas)|cuántos/);
					expect(h).not.toMatch(/las millares|los centenas|los unidades/);
				}
	});

	it('only mentions blocks when the Step shows them', () => {
		for (const p of THOUSANDS)
			for (const m of placeValue.mistakes)
				for (const s of SUPPORTS) {
					const h = placeValue.hint(p, m, s);
					if (!hasPicture(p, s)) expect(h, `${JSON.stringify(p)} ${m} ${s}`).not.toMatch(/placa|barra|cubo|dibujo/);
				}
		// Loose flats have no thousand cubes yet.
		expect(hint({ type: 'count', n: 1234, show: 'loose' }, 10)).toBe('Cada placa es una centena: vale 100, no 1. Con 10 placas se hace un millar, que vale 1000.');
		expect(hint({ type: 'count', n: 2314, show: 'blocks' }, 10)).toContain('Cada cubo grande es una unidad de millar y vale 1000');
	});

	it('gives a true hint at every support level for every diagnosable wrong answer', () => {
		for (const p of THOUSANDS) {
			const c = answerOf(p);
			const wrongs = [c + 1, c - 1, c * 10, Math.floor(c / 10), ...(p.type === 'name' ? [CIEN_SLIP(p.n)] : [])].filter((a) => a !== c);
			for (const a of wrongs)
				for (const s of SUPPORTS) {
					const f = at(p, a, s);
					expect(f.kind).toBe('hint');
					if (diagnosePlace(p, a) === 'place:off-by-one') expect(Math.abs(a - c)).toBe(1);
				}
		}
	});

	it('explains a dropped zero with the right number', () => {
		const h = hint({ type: 'word', n: 3040 }, 304);
		expect(h).toContain('3040');
		expect(h).toContain('0 centenas');
		expect(hint({ type: 'word', n: 7005 }, 75)).toContain('siete mil cinco');
		expect(hint({ type: 'name', n: 3040 }, 340)).toContain('tres mil cuarenta');
	});

	it('explains «mil» without «un»', () => {
		const h = hint({ type: 'name', n: 1205 }, CIEN_SLIP(1205));
		expect(h).toContain('«mil»');
		expect(h).toContain('sin «un»');
	});

	it('asks for the count of thousands, not their value', () => {
		expect(hint({ type: 'place', n: 4725, place: 3, show: 'digits' }, 4000)).toContain('cuántas unidades de millar, no cuánto valen');
		expect(hint({ type: 'place', n: 4725, place: 2, show: 'digits' }, 4)).toBe(
			'Esa cifra está en otro lugar. Las unidades de millar van a la izquierda, las centenas después, las decenas en el medio y las unidades a la derecha.'
		);
	});

	it('explains the total from the problem itself', () => {
		expect(hint({ type: 'split', n: 3507, parts: [null, 0, 0, 3], form: 'places' }, 7)).toContain(
			'5 centenas son 500 unidades, y 500 + 7 = 507 unidades'
		);
		expect(hint({ type: 'split', n: 4725, parts: [5, 2, null], form: 'places' }, 7)).toContain('4 unidades de millar son 40 centenas, y 40 + 7 = 47 centenas');
		expect(hint({ type: 'split', n: 3527, parts: [null, 0, 0, 3], form: 'places' }, 7)).toContain(
			'5 centenas y 2 decenas son 520 unidades, y 520 + 7 = 527 unidades'
		);
	});

	it('says the order of the four places when the digits are swapped', () => {
		expect(hint({ type: 'word', n: 4725 }, 4275)).toBe(
			'Has cambiado las cifras de sitio. Primero se escriben las unidades de millar, luego las centenas, luego las decenas y al final las unidades.'
		);
		expect(hint({ type: 'name', n: 4725 }, 4275)).toContain('Mira qué cifra hay en las unidades de millar, en las centenas, en las decenas y en las unidades.');
	});

	it('works every problem out in words, with the answer and no singular/plural slips', () => {
		for (const p of THOUSANDS) {
			const w = placeValue.worked(p);
			expect(w).toContain(String(answerOf(p)));
			expect(w).not.toMatch(/\b1 (unidades|centenas|decenas)\b/);
		}
		expect(placeValue.worked({ type: 'split', n: 3507, parts: [7, 0, null, 3000], form: 'sum' })).toContain('3507 = 3000 + 500 + 7');
		expect(placeValue.worked({ type: 'word', n: 7005 })).toBe('siete mil cinco es 7005: 7 unidades de millar, 0 centenas, 0 decenas y 5 unidades.');
	});

	it('only names the flats when the number has hundreds', () => {
		const h = placeValue.hint({ type: 'compose', parts: [0, 4, 0, 3] }, 'place:tens-as-units', 'guided');
		expect(h).not.toMatch(/placa/);
		expect(h).toContain('cubo grande');
	});

	it('never works a count out as «1000 = 1000»', () => {
		expect(placeValue.worked({ type: 'count', n: 1000, show: 'blocks' })).toBe(
			'Hay 1 unidad de millar, 0 centenas, 0 decenas y 0 unidades. ¡Es el 1000, mil!'
		);
	});

	it('offers blocks in a Refuerzo only up to 3 thousands', () => {
		expect(placeValue.refuerzo!({ type: 'word', n: 9015 })).toEqual({
			kind: 'explore',
			text: '«nueve mil quince» es el 9015: 9 unidades de millar, 0 centenas, 1 decena y 5 unidades.',
			widget: undefined
		});
		expect(placeValue.refuerzo!({ type: 'word', n: 3015 })).toMatchObject({ widget: { type: 'blocks', n: 3015 } });
	});

	it('offers a Refuerzo with blocks, or flats to group into a thousand', () => {
		for (const p of THOUSANDS) expect(placeValue.refuerzo!(p)).toMatchObject({ kind: 'explore' });
		expect(placeValue.refuerzo!({ type: 'count', n: 1234, show: 'loose' })).toMatchObject({
			text: 'Vamos a hacer millares con 12 placas de centena. Toca «Hacer un millar».',
			widget: { type: 'bundle', n: 1234 }
		});
		expect(placeValue.refuerzo!({ type: 'word', n: 3040 })).toMatchObject({ widget: { type: 'blocks', n: 3040 } });
	});
});
