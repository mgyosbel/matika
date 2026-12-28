import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import type { PlaceProblem } from '$lib/math/place-value';
import { answerOf, CIEN_SLIP } from '$lib/math/place-value';
import { placesFull } from '$lib/math/place-value';
import { hasPicture, placeValue } from './activity';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;

const HUNDREDS: PlaceProblem[] = [
	{ type: 'count', n: 352, show: 'blocks' },
	{ type: 'count', n: 134, show: 'loose' },
	{ type: 'place', n: 472, place: 2, show: 'digits' },
	{ type: 'place', n: 472, place: 1, show: 'blocks' },
	{ type: 'place', n: 472, place: 0, show: 'digits' },
	{ type: 'compose', parts: [5, 0, 3] },
	{ type: 'compose', parts: [1, 1, 1] },
	{ type: 'compose', parts: [0, 4, 3] },
	{ type: 'word', n: 305 },
	{ type: 'word', n: 100 },
	{ type: 'word', n: 472 },
	{ type: 'name', n: 105 },
	{ type: 'name', n: 340 },
	{ type: 'name', n: 100 },
	{ type: 'split', n: 472, parts: [null, 0, 4], form: 'places' },
	{ type: 'split', n: 472, parts: [2, null], form: 'places' },
	{ type: 'split', n: 172, parts: [null, 0, 1], form: 'places' },
	{ type: 'split', n: 512, parts: [2, null], form: 'places' },
	{ type: 'split', n: 472, parts: [2, null, 400], form: 'sum' },
	{ type: 'split', n: 472, parts: [null, 70, 400], form: 'sum' },
	{ type: 'split', n: 472, parts: [2, 70, null], form: 'sum' }
];

const at = (p: PlaceProblem, answer: number) => feedbackFor(placeValue, p, { answer, attempt: 1, support: 'independent', work: null });
const hint = (p: PlaceProblem, answer: number) => {
	const f = at(p, answer);
	return f.kind === 'hint' ? f.text : '';
};

describe('placeValue with hundreds', () => {
	it('writes places in full, zeros included, singular for one', () => {
		expect(placesFull(305)).toBe('3 centenas, 0 decenas y 5 unidades');
		expect(placesFull(111)).toBe('1 centena, 1 decena y 1 unidad');
	});

	it('has a hint for every mistake, support and problem, with no colour-only or singular/plural slips', () => {
		for (const p of HUNDREDS)
			for (const m of placeValue.mistakes)
				for (const s of SUPPORTS) {
					const h = placeValue.hint(p, m, s);
					expect(h.length).toBeGreaterThan(10);
					expect(h).not.toMatch(/roj|verde|azul/);
					expect(h).not.toMatch(/\b1 (centenas|decenas|unidades)\b/);
				}
	});

	it('only mentions blocks when the Step shows them', () => {
		for (const p of HUNDREDS)
			for (const m of placeValue.mistakes)
				for (const s of SUPPORTS) {
					const h = placeValue.hint(p, m, s);
					if (!hasPicture(p, s)) expect(h, `${JSON.stringify(p)} ${m} ${s}`).not.toMatch(/placa|barra|cubo|dibujo/);
				}
		// Loose rods have no hundreds flats yet.
		expect(placeValue.hint({ type: 'count', n: 134, show: 'loose' }, 'place:tens-as-units', 'independent')).not.toMatch(/placa/);
		expect(placeValue.hint({ type: 'count', n: 352, show: 'blocks' }, 'place:tens-as-units', 'independent')).toMatch(/placa/);
	});

	it('explains a dropped zero with the right number', () => {
		const h = hint({ type: 'word', n: 305 }, 35);
		expect(h).toContain('305');
		expect(h).toContain('0 decenas');
		expect(hint({ type: 'word', n: 340 }, 34)).toContain('0 unidades');
		expect(hint({ type: 'name', n: 340 }, 34)).toContain('trescientos cuarenta');
	});

	it('explains cien and ciento', () => {
		const h = hint({ type: 'name', n: 105 }, CIEN_SLIP(105));
		expect(h).toContain('ciento');
		expect(h).toContain('cien');
	});

	it('asks for the count of hundreds, not their value', () => {
		expect(hint({ type: 'place', n: 472, place: 2, show: 'digits' }, 400)).toContain('cuántas centenas, no cuánto valen');
	});

	it('explains the total tens and units from the problem itself', () => {
		expect(hint({ type: 'split', n: 472, parts: [2, null], form: 'places' }, 7)).toContain('47');
		expect(hint({ type: 'split', n: 472, parts: [null, 0, 4], form: 'places' }, 2)).toContain('72');
		const one = hint({ type: 'split', n: 172, parts: [null, 0, 1], form: 'places' }, 2);
		expect(one).toContain('7 decenas son 70 unidades');
	});

	it('says to swap places back for any digit order', () => {
		expect(hint({ type: 'word', n: 472 }, 274)).toContain('centenas');
		expect(hint({ type: 'compose', parts: [2, 7, 4] }, 427)).toContain('centenas');
	});

	it('works every problem out in words, with the answer and no singular/plural slips', () => {
		for (const p of HUNDREDS) {
			const w = placeValue.worked(p);
			expect(w).toContain(String(answerOf(p)));
			expect(w).not.toMatch(/\b1 (centenas|decenas|unidades)\b/);
			expect(w).not.toMatch(/roj|verde|azul/);
		}
		expect(placeValue.worked({ type: 'word', n: 305 })).toContain('trescientos cinco');
		expect(placeValue.worked({ type: 'split', n: 472, parts: [2, null], form: 'places' })).toContain('47 decenas');
	});

	it('offers a Refuerzo with blocks, or tens to group into a hundred', () => {
		for (const p of HUNDREDS) expect(placeValue.refuerzo!(p)).toMatchObject({ kind: 'explore' });
		expect(placeValue.refuerzo!({ type: 'count', n: 134, show: 'loose' })).toMatchObject({ widget: { type: 'bundle', n: 134 } });
		expect(placeValue.refuerzo!({ type: 'word', n: 305 })).toMatchObject({ widget: { type: 'blocks', n: 305 } });
		for (const p of HUNDREDS) expect(placeValue.refuerzo!(p)!.text).not.toMatch(/\b1 (centenas|decenas|unidades)\b/);
	});

	it('says which picture each Step shows', () => {
		expect(hasPicture({ type: 'word', n: 305 }, 'guided')).toBe(false);
		expect(hasPicture({ type: 'split', n: 472, parts: [2, null], form: 'places' }, 'guided')).toBe(false);
		expect(hasPicture({ type: 'compose', parts: [5, 0, 3] }, 'guided')).toBe(true);
		expect(hasPicture({ type: 'compose', parts: [5, 0, 3] }, 'independent')).toBe(false);
		expect(hasPicture({ type: 'count', n: 352, show: 'blocks' }, 'paper')).toBe(true);
	});
});

