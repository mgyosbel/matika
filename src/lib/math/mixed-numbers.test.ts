import { describe, expect, it } from 'vitest';
import { MIXED_MISTAKES, answerOfMixed, diagnoseMixed, generateMixed, isCorrectMixed, mixedKey, mixedWords, toImproper, toMixed } from './mixed-numbers';

describe('mixed-numbers math', () => {
	it('converts between mixed numbers and improper fractions', () => {
		expect(toImproper({ whole: 2, num: 1, den: 3 })).toEqual({ num: 7, den: 3 });
		expect(toImproper({ whole: 1, num: 3, den: 4 })).toEqual({ num: 7, den: 4 });
		expect(toImproper({ whole: 3, num: 2, den: 5 })).toEqual({ num: 17, den: 5 });

		expect(toMixed(7, 3)).toEqual({ whole: 2, num: 1, den: 3 });
		expect(toMixed(7, 4)).toEqual({ whole: 1, num: 3, den: 4 });
		expect(toMixed(17, 5)).toEqual({ whole: 3, num: 2, den: 5 });
	});

	it('produces Spanish words without symbols or emoji', () => {
		expect(mixedWords(1, 1, 2)).toBe('un entero y un medio');
		expect(mixedWords(2, 3, 4)).toBe('dos enteros y tres cuartos');
		expect(mixedWords(3, 1, 5)).toBe('tres enteros y un quinto');
	});

	it('has unique prefixed mistake ids', () => {
		expect(new Set(MIXED_MISTAKES).size).toBe(MIXED_MISTAKES.length);
		for (const id of MIXED_MISTAKES) {
			expect(id.startsWith('mixed-numbers:')).toBe(true);
		}
	});

	it('generates valid deterministic problems for both directions', () => {
		const p1 = generateMixed(42, { kind: 'to-mixed', visual: 'bar' });
		const p2 = generateMixed(42, { kind: 'to-mixed', visual: 'bar' });
		expect(p1).toEqual(p2);
		expect(p1.whole).toBeGreaterThanOrEqual(1);
		expect(p1.num).toBeGreaterThanOrEqual(1);
		expect(p1.num).toBeLessThan(p1.den);
		expect(mixedKey(p1)).toBe(mixedKey(p2));

		const p3 = generateMixed(99, { kind: 'to-improper', word: true, visual: 'circle' });
		expect(p3.kind).toBe('to-improper');
		expect(p3.story).toBeDefined();
		expect(isCorrectMixed(p3, answerOfMixed(p3))).toBe(true);
	});

	it('diagnoses common mistakes for to-mixed problems', () => {
		const p = { kind: 'to-mixed' as const, whole: 2, num: 1, den: 4, visual: 'bar' as const };
		expect(isCorrectMixed(p, { kind: 'to-mixed', whole: 2, num: 1, den: 4 })).toBe(true);
		expect(isCorrectMixed(p, { kind: 'to-mixed', whole: 1, num: 5, den: 4 })).toBe(false);

		expect(diagnoseMixed(p, { kind: 'to-mixed', whole: 0, num: 9, den: 4 })).toBe('mixed-numbers:kept-improper');
		expect(diagnoseMixed(p, { kind: 'to-mixed', whole: 1, num: 5, den: 4 })).toBe('mixed-numbers:kept-improper');
		expect(diagnoseMixed(p, { kind: 'to-mixed', whole: 2, num: 1, den: 3 })).toBe('mixed-numbers:wrong-denominator');
		expect(diagnoseMixed(p, { kind: 'to-mixed', whole: 2, num: 2, den: 4 })).toBe('mixed-numbers:wrong-remainder');
		expect(diagnoseMixed(p, { kind: 'to-mixed', whole: 1, num: 1, den: 4 })).toBe('mixed-numbers:wrong-whole');
	});

	it('diagnoses common mistakes for to-improper problems', () => {
		const p = { kind: 'to-improper' as const, whole: 2, num: 3, den: 4, visual: 'bar' as const };
		expect(isCorrectMixed(p, { kind: 'to-improper', num: 11, den: 4 })).toBe(true);
		expect(diagnoseMixed(p, { kind: 'to-improper', num: 5, den: 4 })).toBe('mixed-numbers:added-instead');
		expect(diagnoseMixed(p, { kind: 'to-improper', num: 8, den: 4 })).toBe('mixed-numbers:forgot-numerator');
		expect(diagnoseMixed(p, { kind: 'to-improper', num: 11, den: 3 })).toBe('mixed-numbers:wrong-denominator');
		expect(diagnoseMixed(p, { kind: 'to-improper', num: 10, den: 4 })).toBe('mixed-numbers:unknown');
	});
});
