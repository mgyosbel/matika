import { describe, expect, it } from 'vitest';
import {
	answerOfFractionOf,
	CONTEXT_IDS,
	CONTEXTS,
	diagnoseFractionOf,
	divText,
	FRACTION_OF_DENS,
	FRACTION_OF_MISTAKES,
	generateNonUnit,
	generateUnit,
	generateWord,
	isCorrectFractionOf,
	type FractionOfProblem
} from './fraction-of';

const expectExact = (p: FractionOfProblem) => {
	expect(p.den).toBeGreaterThanOrEqual(2);
	expect(p.num).toBeGreaterThanOrEqual(1);
	expect(p.num).toBeLessThan(p.den);
	expect(p.total % p.den).toBe(0);
	expect(p.total / p.den).toBeGreaterThanOrEqual(2);
	expect(p.total).toBeLessThanOrEqual(60);
};

describe('fraction-of maths', () => {
	it('computes answer and formats division with Spain colon notation', () => {
		const p: FractionOfProblem = { type: 'non-unit', num: 3, den: 4, total: 20 };
		expect(answerOfFractionOf(p)).toBe(15);
		expect(isCorrectFractionOf(p, 15)).toBe(true);
		expect(isCorrectFractionOf(p, 5)).toBe(false);
		expect(divText(20, 4)).toBe('20 : 4');
	});

	it('generates unit, non-unit and word problems with exact division only', () => {
		for (let seed = 0; seed < 40; seed++) {
			const u = generateUnit(seed);
			expectExact(u);
			expect(u.type).toBe('unit');
			expect(u.num).toBe(1);
			expect(FRACTION_OF_DENS).toContain(u.den);

			const n = generateNonUnit(seed);
			expectExact(n);
			expect(n.type).toBe('non-unit');
			expect(n.num).toBeGreaterThanOrEqual(2);

			const w = generateWord(seed);
			expectExact(w);
			expect(w.type).toBe('word');
			expect(CONTEXT_IDS).toContain(w.context);
			expect(CONTEXTS[w.context].icon).toBeTruthy();
		}
	});

	it('respects optional denominator and context filters', () => {
		for (let seed = 0; seed < 20; seed++) {
			const u = generateUnit(seed, { dens: [2, 4], maxTotal: 20 });
			expect([2, 4]).toContain(u.den);
			expect(u.total).toBeLessThanOrEqual(20);

			const w = generateWord(seed, { context: 'euro', kind: 'non-unit', dens: [5] });
			expect(w.context).toBe('euro');
			expect(w.den).toBe(5);
			expect(w.num).toBeGreaterThanOrEqual(2);
		}
	});

	it('diagnoses forgot-multiply, used-numerator, multiplied-denominator, off-by-one and unknown', () => {
		const threeFourths: FractionOfProblem = { type: 'non-unit', num: 3, den: 4, total: 20 };
		expect(diagnoseFractionOf(threeFourths, 5)).toBe('fraction-of:forgot-multiply');
		expect(diagnoseFractionOf(threeFourths, 80)).toBe('fraction-of:multiplied-denominator');
		expect(diagnoseFractionOf(threeFourths, 14)).toBe('fraction-of:off-by-one');
		expect(diagnoseFractionOf(threeFourths, 16)).toBe('fraction-of:off-by-one');
		expect(diagnoseFractionOf(threeFourths, 12)).toBe('fraction-of:unknown');

		const twoFifths: FractionOfProblem = { type: 'non-unit', num: 2, den: 5, total: 20 };
		expect(diagnoseFractionOf(twoFifths, 4)).toBe('fraction-of:forgot-multiply');
		expect(diagnoseFractionOf(twoFifths, 10)).toBe('fraction-of:used-numerator');
		expect(diagnoseFractionOf(twoFifths, 100)).toBe('fraction-of:multiplied-denominator');

		const twoSixths: FractionOfProblem = { type: 'non-unit', num: 2, den: 6, total: 12 };
		// 12 : 2 = 6 should diagnose as used-numerator even though 6 is close to 4;
		// for 2/3 of 6 (answer 4), 6 : 2 = 3 takes precedence over off-by-one.
		expect(diagnoseFractionOf(twoSixths, 6)).toBe('fraction-of:used-numerator');
		const twoThirdsOfSix: FractionOfProblem = { type: 'non-unit', num: 2, den: 3, total: 6 };
		expect(diagnoseFractionOf(twoThirdsOfSix, 3)).toBe('fraction-of:used-numerator');
		expect(diagnoseFractionOf(twoThirdsOfSix, 2)).toBe('fraction-of:forgot-multiply');

		const oneFourth: FractionOfProblem = { type: 'unit', num: 1, den: 4, total: 20 };
		expect(diagnoseFractionOf(oneFourth, 20)).toBe('fraction-of:used-numerator');
		expect(diagnoseFractionOf(oneFourth, 80)).toBe('fraction-of:multiplied-denominator');
		expect(diagnoseFractionOf(oneFourth, 4)).toBe('fraction-of:off-by-one');
		expect(diagnoseFractionOf(oneFourth, 6)).toBe('fraction-of:off-by-one');
		expect(diagnoseFractionOf(oneFourth, 10)).toBe('fraction-of:unknown');

		expect(FRACTION_OF_MISTAKES).toEqual([
			'fraction-of:forgot-multiply',
			'fraction-of:used-numerator',
			'fraction-of:multiplied-denominator',
			'fraction-of:off-by-one',
			'fraction-of:unknown'
		]);
	});
});
