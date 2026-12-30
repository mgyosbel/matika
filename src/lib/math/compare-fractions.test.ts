import { describe, expect, it } from 'vitest';
import { decodeOrder, encodeOrder, EQ, GT, LT } from './compare';
import {
	answerOfCompareFraction,
	COMPARE_FRACTIONS_MISTAKES,
	compareFractions,
	diagnoseCompareFraction,
	generateCompareFraction,
	generateOrderFraction,
	generatePickFraction,
	isCorrectCompareFraction,
	sortedFractions,
	type CompareFractionProblem
} from './compare-fractions';

describe('compareFractions', () => {
	it('compares fractions with same denominator, same numerator, and equal values', () => {
		expect(compareFractions({ num: 3, den: 8 }, { num: 5, den: 8 })).toBe(LT);
		expect(compareFractions({ num: 5, den: 8 }, { num: 3, den: 8 })).toBe(GT);
		expect(compareFractions({ num: 1, den: 4 }, { num: 1, den: 6 })).toBe(GT);
		expect(compareFractions({ num: 2, den: 5 }, { num: 2, den: 3 })).toBe(LT);
		expect(compareFractions({ num: 3, den: 5 }, { num: 3, den: 5 })).toBe(EQ);
		expect(compareFractions({ num: 4, den: 4 }, { num: 6, den: 6 })).toBe(EQ);
	});
});

describe('sortedFractions', () => {
	it('returns positions ordered from smallest to largest (up) or back (down)', () => {
		const sameNum = [
			{ num: 1, den: 3 },
			{ num: 1, den: 6 },
			{ num: 1, den: 4 }
		];
		expect(sortedFractions(sameNum, 'up')).toEqual([1, 2, 0]);
		expect(sortedFractions(sameNum, 'down')).toEqual([0, 2, 1]);

		const sameDen = [
			{ num: 5, den: 8 },
			{ num: 2, den: 8 },
			{ num: 7, den: 8 }
		];
		expect(sortedFractions(sameDen, 'up')).toEqual([1, 0, 2]);
		expect(sortedFractions(sameDen, 'down')).toEqual([2, 0, 1]);
	});
});

describe('diagnoseCompareFraction', () => {
	it('recognises bigger-denominator-bigger when comparing same-numerator fractions', () => {
		const cmp: CompareFractionProblem = {
			type: 'compare',
			a: { num: 1, den: 6 },
			b: { num: 1, den: 4 },
			rule: 'same-num'
		};
		expect(diagnoseCompareFraction(cmp, GT)).toBe('compare-fractions:bigger-denominator-bigger');
		expect(diagnoseCompareFraction(cmp, EQ)).toBe('compare-fractions:unknown');

		const pick: CompareFractionProblem = {
			type: 'pick',
			a: { num: 2, den: 5 },
			b: { num: 2, den: 3 },
			rule: 'same-num',
			ask: 'bigger'
		};
		expect(diagnoseCompareFraction(pick, 0)).toBe('compare-fractions:bigger-denominator-bigger');
	});

	it('recognises sign-reversed on same-denominator comparisons', () => {
		const cmp: CompareFractionProblem = {
			type: 'compare',
			a: { num: 3, den: 8 },
			b: { num: 5, den: 8 },
			rule: 'same-den'
		};
		expect(diagnoseCompareFraction(cmp, GT)).toBe('compare-fractions:sign-reversed');
		expect(diagnoseCompareFraction(cmp, EQ)).toBe('compare-fractions:unknown');
	});

	it('recognises order-reversed on same-den orders and bigger-denominator-bigger on same-num orders', () => {
		const sameDen: CompareFractionProblem = {
			type: 'order',
			items: [
				{ num: 5, den: 8 },
				{ num: 2, den: 8 },
				{ num: 7, den: 8 }
			],
			rule: 'same-den',
			dir: 'up'
		};
		expect(diagnoseCompareFraction(sameDen, encodeOrder([2, 0, 1]))).toBe('compare-fractions:order-reversed');
		expect(diagnoseCompareFraction(sameDen, encodeOrder([0, 1, 2]))).toBe('compare-fractions:unknown');

		const sameNum: CompareFractionProblem = {
			type: 'order',
			items: [
				{ num: 1, den: 6 },
				{ num: 1, den: 3 },
				{ num: 1, den: 4 }
			],
			rule: 'same-num',
			dir: 'up'
		};
		// Ordering 1/3, 1/4, 1/6 as if bigger denominator meant a bigger fraction
		expect(diagnoseCompareFraction(sameNum, encodeOrder([1, 2, 0]))).toBe('compare-fractions:bigger-denominator-bigger');
		expect(diagnoseCompareFraction(sameNum, encodeOrder([2, 0, 1]))).toBe('compare-fractions:unknown');
	});

	it('keeps all mistake ids prefixed with compare-fractions:', () => {
		for (const id of COMPARE_FRACTIONS_MISTAKES) {
			expect(id.startsWith('compare-fractions:')).toBe(true);
		}
	});
});

describe('generators', () => {
	it('generates valid same-den, same-num and equal compare problems', () => {
		for (let seed = 0; seed < 40; seed++) {
			const sd = generateCompareFraction(seed, { rule: 'same-den' });
			expect(sd.a.den).toBe(sd.b.den);
			expect(sd.a.num).not.toBe(sd.b.num);
			expect(isCorrectCompareFraction(sd, answerOfCompareFraction(sd))).toBe(true);
			expect(answerOfCompareFraction(sd)).not.toBe(EQ);

			const sn = generateCompareFraction(seed, { rule: 'same-num' });
			expect(sn.a.num).toBe(sn.b.num);
			expect(sn.a.den).not.toBe(sn.b.den);
			expect(sn.a.num).toBeLessThanOrEqual(Math.min(sn.a.den, sn.b.den));
			expect(isCorrectCompareFraction(sn, answerOfCompareFraction(sn))).toBe(true);
			expect(answerOfCompareFraction(sn)).not.toBe(EQ);

			const eq = generateCompareFraction(seed, { rule: 'equal' });
			expect(compareFractions(eq.a, eq.b)).toBe(EQ);
			expect(answerOfCompareFraction(eq)).toBe(EQ);
		}
	});

	it('generates valid pick problems for both bigger and smaller', () => {
		for (let seed = 0; seed < 40; seed++) {
			const p = generatePickFraction(seed);
			expect(compareFractions(p.a, p.b)).not.toBe(EQ);
			const ans = answerOfCompareFraction(p);
			expect([0, 1]).toContain(ans);
			expect(isCorrectCompareFraction(p, ans)).toBe(true);
			expect(isCorrectCompareFraction(p, ans === 0 ? 1 : 0)).toBe(false);
		}
	});

	it('generates 3 distinct fractions not already sorted in either order', () => {
		for (let seed = 0; seed < 40; seed++) {
			for (const rule of ['same-den', 'same-num'] as const) {
				const p = generateOrderFraction(seed, { rule });
				expect(p.items).toHaveLength(3);
				expect(new Set(p.items.map((f) => `${f.num}:${f.den}`)).size).toBe(3);
				if (rule === 'same-den') {
					expect(new Set(p.items.map((f) => f.den)).size).toBe(1);
				} else {
					expect(new Set(p.items.map((f) => f.num)).size).toBe(1);
					expect(new Set(p.items.map((f) => f.den)).size).toBe(3);
				}
				const order = sortedFractions(p.items, p.dir);
				expect(order).not.toEqual([0, 1, 2]);
				expect(order).not.toEqual([2, 1, 0]);
				const decoded = decodeOrder(answerOfCompareFraction(p), 3);
				expect(decoded).toEqual(order);
				expect(isCorrectCompareFraction(p, answerOfCompareFraction(p))).toBe(true);
			}
		}
	});
});
