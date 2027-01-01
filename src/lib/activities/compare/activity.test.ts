import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import {
	answerOf,
	compareOptions,
	EQ,
	generateBetween,
	generateCompare,
	generateLine,
	generateNeighbour,
	generateOrder,
	GT,
	LT,
	type CompareProblem
} from '$lib/math/compare';
import { compare, signSentence } from './activity';

const at = (p: CompareProblem, answer: number, attempt = 1, support: 'guided' | 'independent' = 'independent') =>
	feedbackFor(compare, p, { answer, attempt, support, work: null });

const hintOf = (p: CompareProblem, answer: number) => {
	const f = at(p, answer);
	if (f.kind !== 'hint') throw new Error(`expected a hint, got ${f.kind}`);
	return f;
};

const seeds = Array.from({ length: 60 }, (_, i) => i * 13 + 1);
const GENERATED: CompareProblem[] = seeds.flatMap((s) => [
	generateCompare(s, 'tens', 'blocks', false),
	generateCompare(s, 'units', 'digits', true),
	generateCompare(s, 'trap', 'digits', true),
	generateCompare(s, 'equal', 'digits', true),
	generateOrder(s, 3, 'up'),
	generateOrder(s, 4, 'down'),
	generateLine(s, 1),
	generateLine(s, 10),
	generateNeighbour(s, s % 2 === 0),
	generateBetween(s)
]);

/** Plausible wrong answers for a problem. */
function wrongAnswers(p: CompareProblem): number[] {
	const c = answerOf(p);
	if (p.type === 'compare')
		return compareOptions(p)
			.map((o) => o.value)
			.filter((v) => v !== c);
	if (p.type === 'order') {
		const perms = (xs: number[]): number[][] => (xs.length ? xs.flatMap((x) => perms(xs.filter((y) => y !== x)).map((r) => [x, ...r])) : [[]]);
		return perms(p.items.map((_, i) => i + 1))
			.map((r) => Number(r.join('')))
			.filter((v) => v !== c);
	}
	return [c - 10, c - 1, c + 1, c + 10, c + 2].filter((v) => v >= 0);
}

describe('compare Activity', () => {
	it('prefixes every Diagnosed mistake id', () => {
		for (const m of compare.mistakes) expect(m).toMatch(/^compare:/);
	});

	it('marks the right answer correct', () => {
		expect(at({ type: 'compare', a: 29, b: 31, show: 'digits', signs: true }, LT)).toEqual({ kind: 'correct' });
	});

	it('points at the tens when the units were compared first', () => {
		const f = hintOf({ type: 'compare', a: 29, b: 31, show: 'blocks', signs: false }, GT);
		expect(f.mistake).toBe('compare:units-first');
		expect(f.text).toContain('el 29 tiene 2 decenas y el 31 tiene 3 decenas');
	});

	it('uses the singular for one ten', () => {
		const f = hintOf({ type: 'compare', a: 19, b: 21, show: 'digits', signs: true }, GT);
		expect(f.text).toContain('el 19 tiene 1 decena y');
		expect(compare.worked({ type: 'line', from: 40, step: 1, at: 1 })).toContain('contamos 1 rayita de');
		expect(compare.worked({ type: 'compare', a: 41, b: 43, show: 'digits', signs: true })).toContain('1 unidad y');
	});

	it('says which way an order was asked', () => {
		const up: CompareProblem = { type: 'order', items: [45, 12, 38], dir: 'up' };
		expect(hintOf(up, 132).text).toContain('de menor a mayor');
		expect(hintOf({ ...up, dir: 'down' }, 231).text).toContain('de mayor a menor');
	});

	it('reads the signs', () => {
		expect(signSentence(29, 31, LT)).toBe('el 29 es menor que el 31');
		expect(signSentence(31, 29, GT)).toBe('el 31 es mayor que el 29');
		expect(signSentence(45, 45, EQ)).toBe('el 45 es igual al 45');
	});

	it('explains equal numbers without picking a larger one', () => {
		const w = compare.worked({ type: 'compare', a: 45, b: 45, show: 'digits', signs: true });
		expect(w).toBe('Tienen las mismas decenas y las mismas unidades. 45 = 45: el 45 es igual al 45.');
	});

	it('never claims the larger number has fewer units unless it does', () => {
		for (const p of GENERATED)
			for (const a of wrongAnswers(p)) {
				const f = hintOf(p, a);
				expect(f.text).not.toMatch(/undefined|NaN/);
				if (p.type === 'compare' && f.text.includes('aunque tenga menos unidades')) {
					const [big, small] = p.a > p.b ? [p.a, p.b] : [p.b, p.a];
					expect(Math.floor(big / 10)).toBeGreaterThan(Math.floor(small / 10));
					expect(big % 10).toBeLessThan(small % 10);
				}
			}
	});

	it('gives every problem a Worked explanation and a Refuerzo that shows its numbers', () => {
		for (const p of GENERATED) {
			expect(compare.worked(p)).not.toMatch(/undefined|NaN/);
			const r = compare.refuerzo?.(p);
			expect(r?.kind).toBe('explore');
			if (r?.kind === 'explore' && r.widget?.type === 'line') {
				const { from, step, marks } = r.widget;
				for (const m of marks) {
					expect(m).toBeGreaterThanOrEqual(from);
					expect(m).toBeLessThanOrEqual(from + 10 * step);
				}
			}
		}
	});
});
