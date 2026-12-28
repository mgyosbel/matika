import { describe, expect, it } from 'vitest';
import { answerOf, generateMental, MENTAL_KINDS, MENTAL_MISTAKES, type MentalProblem } from '$lib/math/mental';
import type { Support } from '$lib/engine/types';
import { entryText, mental } from './activity';

const SUPPORTS: Support[] = ['guided', 'independent', 'paper'];
const EMOJI = /\p{Extended_Pictographic}/u;

const compAdd: MentalProblem = { type: 'compensate', a: 47, b: 9, op: '+' };
const compSub: MentalProblem = { type: 'compensate', a: 53, b: 9, op: '-' };
const FIXED: MentalProblem[] = [
	{ type: 'tens', a: 47, b: 30, op: '+' },
	{ type: 'tens', a: 76, b: 10, op: '-' },
	{ type: 'bridge', a: 38, b: 5, op: '+' },
	{ type: 'bridge', a: 43, b: 5, op: '-' },
	{ type: 'bridge', a: 39, b: 2, op: '+' },
	compAdd,
	compSub,
	{ type: 'compensate', a: 45, b: 29, op: '+' },
	{ type: 'double', n: 30 },
	{ type: 'double', n: 7 },
	{ type: 'half', n: 60 },
	{ type: 'half', n: 14 },
	{ type: 'split', a: 34, b: 25, op: '+' },
	{ type: 'split', a: 58, b: 23, op: '-' },
	{ type: 'difference', a: 52, b: 48 }
];
const ALL = [...FIXED, ...MENTAL_KINDS.flatMap((k) => [1, 2, 3].map((s) => generateMental(s, k)))];

describe('mental Activity', () => {
	it('grades the result', () => {
		expect(mental.isCorrect(compAdd, 56)).toBe(true);
		expect(mental.isCorrect(compAdd, 58)).toBe(false);
	});

	it('compensates in the right direction, in hints and worked explanations', () => {
		for (const s of SUPPORTS) {
			expect(mental.hint(compAdd, 'mental:compensate-wrong-way', s)).toContain('quitar 1');
			expect(mental.hint(compAdd, 'mental:compensate-wrong-way', s)).not.toMatch(/sumar 1\b/);
			expect(mental.hint(compSub, 'mental:compensate-wrong-way', s)).toContain('sumar 1');
			expect(mental.hint(compSub, 'mental:compensate-wrong-way', s)).not.toMatch(/quitar 1\b/);
		}
		expect(mental.worked(compAdd)).toBe('Sumar 9 es sumar 10 y quitar 1: 47 + 10 = 57, y 57 − 1 = 56. Así que 47 + 9 = 56.');
		expect(mental.worked(compSub)).toBe('Restar 9 es restar 10 y sumar 1: 53 − 10 = 43, y 43 + 1 = 44. Así que 53 − 9 = 44.');
	});

	it('works every strategy', () => {
		expect(mental.worked({ type: 'bridge', a: 38, b: 5, op: '+' })).toBe(
			'Primero completamos la decena: 38 + 2 = 40. Quedan 3: 40 + 3 = 43. Así que 38 + 5 = 43.'
		);
		expect(mental.worked({ type: 'bridge', a: 43, b: 5, op: '-' })).toBe(
			'Primero bajamos al 40: 43 − 3 = 40. Quedan 2: 40 − 2 = 38. Así que 43 − 5 = 38.'
		);
		expect(mental.worked({ type: 'bridge', a: 39, b: 2, op: '+' })).toContain('Queda 1:');
		expect(mental.worked({ type: 'tens', a: 47, b: 30, op: '+' })).toBe('Sumar 30 es sumar 3 decenas: 47, 57, 67, 77. Así que 47 + 30 = 77.');
		expect(mental.worked({ type: 'tens', a: 76, b: 10, op: '-' })).toBe('Restar 10 es quitar 1 decena: 76, 66. Así que 76 − 10 = 66.');
		expect(mental.worked({ type: 'difference', a: 52, b: 48 })).toBe(
			'Contamos hacia delante desde el 48: del 48 al 50 hay 2, y del 50 al 52 hay 2. 2 + 2 = 4, así que 52 − 48 = 4.'
		);
		expect(mental.worked({ type: 'half', n: 60 })).toBe('La mitad de 60 es 30, porque 30 + 30 = 60.');
		expect(mental.worked({ type: 'split', a: 34, b: 25, op: '+' })).toBe(
			'Primero las decenas: 34 + 20 = 54. Luego las unidades: 54 + 5 = 59. Así que 34 + 25 = 59.'
		);
	});

	it('mentions the number line only when one is shown', () => {
		for (const p of FIXED)
			for (const m of MENTAL_MISTAKES) {
				expect(mental.hint(p, m, 'guided')).toContain('recta');
				expect(mental.hint(p, m, 'independent')).not.toContain('recta');
				expect(mental.hint(p, m, 'paper')).toContain('cuaderno');
			}
	});

	it('uses singular and plural right', () => {
		const texts = ALL.flatMap((p) => [mental.worked(p), ...MENTAL_MISTAKES.flatMap((m) => SUPPORTS.map((s) => mental.hint(p, m, s)))]);
		for (const t of texts) {
			expect(t).not.toMatch(/\b1 (decenas|unidades)\b/);
			expect(t).not.toMatch(/\b(faltan|quedan) 1\b/i);
			expect(t).not.toMatch(/\b(falta|queda) ([2-9]|\d\d)\b/i);
		}
		expect(mental.hint({ type: 'tens', a: 47, b: 10, op: '+' }, 'mental:unknown', 'independent')).toContain('1 decena');
	});

	it('has a non-empty, emoji-free hint that never gives the answer away', () => {
		for (const p of ALL)
			for (const m of MENTAL_MISTAKES)
				for (const s of SUPPORTS) {
					const h = mental.hint(p, m, s);
					expect(h.length).toBeGreaterThan(10);
					expect(h).not.toMatch(EMOJI);
					expect(h).not.toContain(`= ${answerOf(p)}`);
					expect(h).not.toContain(`es ${answerOf(p)}`);
				}
		for (const p of ALL) expect(mental.worked(p)).not.toMatch(EMOJI);
	});

	it('names the entry: «47 + 9 =», «El doble de 30 es»', () => {
		expect(entryText(compAdd)).toBe('47 + 9 =');
		expect(entryText(compSub)).toBe('53 − 9 =');
		expect(entryText({ type: 'double', n: 30 })).toBe('El doble de 30 es');
		expect(entryText({ type: 'half', n: 60 })).toBe('La mitad de 60 es');
	});

	it('offers a Refuerzo on the number line', () => {
		const r = mental.refuerzo!(compAdd);
		expect(r).toEqual({ kind: 'explore', text: mental.worked(compAdd), widget: compAdd });
	});
});
