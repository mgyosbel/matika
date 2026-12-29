import { describe, expect, it } from 'vitest';
import { EQ, GT, LT } from '$lib/math/compare';
import type { NegativeProblem } from '$lib/math/negative';
import { askOf, negative, workedNegative } from './activity';

const EMOJI = /\p{Extended_Pictographic}/u;

describe('negative activity', () => {
	const samples: NegativeProblem[] = [
		{ type: 'read', context: 'temp', n: -3, min: -10, max: 10, step: 1 },
		{ type: 'read', context: 'sea', n: 0, min: -25, max: 25, step: 5 },
		{ type: 'read', context: 'floor', n: -2, min: -3, max: 4, step: 1 },
		{ type: 'read', context: 'line', n: 0, min: -6, max: 6, step: 1 },
		{ type: 'compare', context: 'temp', a: -8, b: -3, ask: 'sign' },
		{ type: 'compare', context: 'sea', a: -20, b: -20, ask: 'sign' },
		{ type: 'compare', context: 'temp', a: -8, b: -3, ask: 'less' },
		{ type: 'compare', context: 'floor', a: -2, b: 1, ask: 'more' },
		{ type: 'order', context: 'temp', items: [2, -5, 0, -1], dir: 'up' },
		{ type: 'order', context: 'line', items: [2, -5, 0, -1], dir: 'down' },
		{ type: 'change', context: 'temp', from: -3, delta: 5 },
		{ type: 'change', context: 'sea', from: 10, delta: -25 },
		{ type: 'change', context: 'floor', from: -2, delta: 1 }
	];

	it('produces non-empty, emoji-free prompts, worked explanations, hints and Refuerzo Steps', () => {
		for (const p of samples) {
			expect(askOf(p).length).toBeGreaterThan(0);
			expect(askOf(p)).not.toMatch(EMOJI);
			const w = workedNegative(p);
			expect(w.length).toBeGreaterThan(0);
			expect(w).not.toMatch(EMOJI);
			const ref = negative.refuerzo?.(p);
			expect(ref?.kind).toBe('explore');
			expect(ref?.text).not.toMatch(EMOJI);

			for (const m of negative.mistakes) {
				for (const s of ['guided', 'independent', 'paper'] as const) {
					const h = negative.hint(p, m, s);
					expect(h.length).toBeGreaterThan(0);
					expect(h).not.toMatch(EMOJI);
					// Never rely on red vs blue alone in hints.
					expect(h).not.toMatch(/\b(rojo|roja|azul)\b/i);
				}
			}
		}
	});

	it('diagnoses and hints the key Diagnosed mistakes accurately', () => {
		const cmp: NegativeProblem = { type: 'compare', context: 'temp', a: -8, b: -3, ask: 'sign' };
		expect(negative.isCorrect(cmp, LT)).toBe(true);
		expect(negative.diagnose(cmp, { support: 'independent', work: null, answer: GT })).toBe('negative:bigger-magnitude');
		expect(negative.hint(cmp, 'negative:bigger-magnitude', 'independent')).toContain('más abajo en el termómetro');

		const chg: NegativeProblem = { type: 'change', context: 'temp', from: -3, delta: 5 };
		expect(negative.diagnose(chg, { support: 'independent', work: null, answer: 0 })).toBe('negative:stopped-at-zero');
		expect(negative.hint(chg, 'negative:stopped-at-zero', 'independent')).toContain('aún te faltan 2 grados');

		const chgOne: NegativeProblem = { type: 'change', context: 'temp', from: -3, delta: 4 };
		expect(negative.diagnose(chgOne, { support: 'independent', work: null, answer: 0 })).toBe('negative:stopped-at-zero');
		expect(negative.hint(chgOne, 'negative:stopped-at-zero', 'independent')).toContain('aún te falta 1 grado');
	});

	it('uses no-break spaces before °C and m across hints, worked text, and Refuerzo', () => {
		const plainSpaceUnit = /\d (?:°C|m(?!\p{L}))/u;
		for (const p of samples) {
			expect(askOf(p)).not.toMatch(plainSpaceUnit);
			expect(workedNegative(p)).not.toMatch(plainSpaceUnit);
			expect(negative.refuerzo?.(p)?.text ?? '').not.toMatch(plainSpaceUnit);
			for (const m of negative.mistakes) {
				expect(negative.hint(p, m, 'guided')).not.toMatch(plainSpaceUnit);
				expect(negative.hint(p, m, 'independent')).not.toMatch(plainSpaceUnit);
			}
		}
	});

	it('uses clean Spanish phrasing for equal comparisons and zero sea level', () => {
		expect(workedNegative({ type: 'compare', context: 'sea', a: -20, b: -20, ask: 'sign' })).toBe(
			'−20\u00a0m = −20\u00a0m: −20\u00a0m es igual a −20\u00a0m. Están en el mismo sitio.'
		);
		expect(workedNegative({ type: 'read', context: 'sea', n: 0, min: -25, max: 25, step: 5 })).toBe('La marca está justo en el nivel del mar (0\u00a0m).');
		expect(EQ).toBe(2);
	});
});
