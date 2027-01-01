import { describe, expect, it } from 'vitest';
import {
	checkMarks,
	diagnoseSubtraction,
	expectedReduced,
	forgotToReduce,
	formatNumber,
	generateRegroupingSubtraction,
	generateZeroSubtraction,
	lendingZeros,
	skippedHundred,
	tenInsteadOfNine,
	generateSubtraction,
	regroupingColumns,
	smallerFromLarger
} from './subtraction';

describe('checkMarks', () => {
	// 52 - 27: the tens (place 1) lend; the reduced tens digit is 4
	it('accepts the right cross-out and reduced digit', () => {
		expect(checkMarks(52, 27, { crossed: [1], reduced: { 1: 4 } })).toBe('ok');
	});

	it('asks for the cross-out first', () => {
		expect(checkMarks(52, 27, { crossed: [], reduced: {} })).toBe('missing-cross');
	});

	it('flags crossing a column that should not lend', () => {
		expect(checkMarks(452, 127, { crossed: [1, 2], reduced: { 1: 4, 2: 3 } })).toBe('wrong-cross');
	});

	it('wants the reduced digit after crossing', () => {
		expect(checkMarks(52, 27, { crossed: [1], reduced: {} })).toBe('missing-reduced');
		expect(checkMarks(52, 27, { crossed: [1], reduced: { 1: 5 } })).toBe('wrong-reduced');
	});

	it('expects 9 when regrouping across a zero', () => {
		// 403 - 158: hundreds lend (4 → 3), tens receive and lend (0 → 9)
		expect(checkMarks(403, 158, { crossed: [1, 2], reduced: { 1: 9, 2: 3 } })).toBe('ok');
		expect(checkMarks(403, 158, { crossed: [1, 2], reduced: { 1: 10, 2: 3 } })).toBe('wrong-reduced');
	});
});

describe('generateRegroupingSubtraction', () => {
	it('always needs regrouping in the units and gives a positive 2-digit result', () => {
		for (let seed = 0; seed < 200; seed++) {
			const { minuend, subtrahend } = generateRegroupingSubtraction(seed);
			expect(minuend).toBeGreaterThanOrEqual(20);
			expect(minuend).toBeLessThan(100);
			expect(minuend % 10).toBeLessThan(subtrahend % 10);
			expect(minuend - subtrahend).toBeGreaterThanOrEqual(10);
		}
	});

	it('avoids a units gap of 5, where the two common mistakes give the same answer', () => {
		for (let seed = 0; seed < 200; seed++) {
			const { minuend, subtrahend } = generateRegroupingSubtraction(seed);
			expect((subtrahend % 10) - (minuend % 10)).not.toBe(5);
		}
	});

	it('is deterministic per seed', () => {
		expect(generateRegroupingSubtraction(7)).toEqual(generateRegroupingSubtraction(7));
	});
});

describe('regroupingColumns', () => {
	it('lists the columns that need regrouping, units first', () => {
		expect(regroupingColumns(52, 27)).toEqual([0]);
		expect(regroupingColumns(58, 27)).toEqual([]);
		expect(regroupingColumns(403, 158)).toEqual([0, 1]);
	});
});

describe('diagnoseSubtraction', () => {
	it('accepts the correct answer', () => {
		expect(diagnoseSubtraction(52, 27, 25)).toBe('correct');
	});

	it('spots smaller-from-larger in each column', () => {
		// 52 - 27: units |2-7| = 5, tens 5-2 = 3 → 35
		expect(diagnoseSubtraction(52, 27, 35)).toBe('smaller-from-larger');
	});

	it('spots regrouped without reducing the tens', () => {
		// 62 - 28: correct 34; forgot to reduce → units 12-8=4, tens 6-2=4 → 44
		expect(diagnoseSubtraction(62, 28, 44)).toBe('forgot-to-reduce');
	});

	it('falls back to unknown', () => {
		expect(diagnoseSubtraction(62, 28, 99)).toBe('unknown');
	});
});

const noZeros = (n: number) => !String(n).includes('0');

describe('generateSubtraction (S7a templates)', () => {
	const seeds = Array.from({ length: 300 }, (_, i) => i);

	it('one-regrouping: 3 digits, exactly one Regrouping, in units or tens', () => {
		const places = new Set<number>();
		for (const seed of seeds) {
			const { minuend, subtrahend } = generateSubtraction('one-regrouping', seed);
			expect(minuend).toBeGreaterThanOrEqual(100);
			expect(minuend).toBeLessThan(1000);
			expect(subtrahend).toBeGreaterThanOrEqual(100);
			expect(minuend - subtrahend).toBeGreaterThanOrEqual(100);
			const cols = regroupingColumns(minuend, subtrahend);
			expect(cols).toHaveLength(1);
			places.add(cols[0]);
		}
		expect([...places].sort()).toEqual([0, 1]);
	});

	it('one-regrouping can be pinned to a place', () => {
		for (const seed of seeds.slice(0, 50)) {
			const p = generateSubtraction('one-regrouping', seed, 1);
			expect(regroupingColumns(p.minuend, p.subtrahend)).toEqual([1]);
		}
	});

	it('two-regroupings: 3 digits, Regrouping in units and tens, no zeros to cross', () => {
		for (const seed of seeds) {
			const { minuend, subtrahend } = generateSubtraction('two-regroupings', seed);
			expect(minuend).toBeGreaterThanOrEqual(100);
			expect(minuend).toBeLessThan(1000);
			expect(regroupingColumns(minuend, subtrahend)).toEqual([0, 1]);
			expect(noZeros(minuend)).toBe(true);
			expect(minuend - subtrahend).toBeGreaterThanOrEqual(100);
		}
	});

	it('four-digits: 4 digits, at least two Regroupings, no zeros to cross', () => {
		for (const seed of seeds) {
			const { minuend, subtrahend } = generateSubtraction('four-digits', seed);
			expect(minuend).toBeGreaterThanOrEqual(1000);
			expect(minuend).toBeLessThan(10000);
			expect(subtrahend).toBeGreaterThanOrEqual(1000);
			expect(minuend - subtrahend).toBeGreaterThanOrEqual(1000);
			expect(regroupingColumns(minuend, subtrahend).length).toBeGreaterThanOrEqual(2);
			expect(noZeros(minuend)).toBe(true);
		}
	});

	it('keeps the common mistakes recognisable (distinct from each other and the answer)', () => {
		for (const t of ['one-regrouping', 'two-regroupings', 'four-digits'] as const) {
			for (const seed of seeds) {
				const { minuend: m, subtrahend: s } = generateSubtraction(t, seed);
				expect(diagnoseSubtraction(m, s, smallerFromLarger(m, s))).toBe('smaller-from-larger');
				expect(diagnoseSubtraction(m, s, forgotToReduce(m, s))).toBe('forgot-to-reduce');
			}
		}
	});

	it('is deterministic per seed', () => {
		expect(generateSubtraction('four-digits', 3)).toEqual(generateSubtraction('four-digits', 3));
	});
});

describe('diagnoseSubtraction with 3–4 digits', () => {
	it('spots smaller-from-larger in every column', () => {
		// 452 - 127: |2-7|=5, 5-2=3, 4-1=3 → 335
		expect(diagnoseSubtraction(452, 127, 335)).toBe('smaller-from-larger');
	});

	it('spots smaller-from-larger in just one of the columns', () => {
		// 432 - 178 = 254. Units regrouped right (12-8=4, tens 3→2), tens flipped |2-7|=5, hundreds 4-1=3 → 354
		expect(diagnoseSubtraction(432, 178, 354)).toBe('smaller-from-larger');
	});

	it('spots forgot-to-reduce', () => {
		// 463 - 127 = 336: 13-7=6, 6-2=4, 4-1=3 → 346
		expect(diagnoseSubtraction(463, 127, 346)).toBe('forgot-to-reduce');
		// 432 - 178: 12-8=4, 13-7=6, 4-1=3 → 364
		expect(diagnoseSubtraction(432, 178, 364)).toBe('forgot-to-reduce');
	});

	it('spots reducing the wrong column', () => {
		// 463 - 127 = 336. Units regrouped, but the hundreds reduced instead of the tens: 6, 6-2=4, 3-1=2 → 246
		expect(diagnoseSubtraction(463, 127, 246)).toBe('wrong-column');
		// 5342 - 1126 = 4216: the tens should lend; reduced the hundreds instead → 4126
		expect(diagnoseSubtraction(5342, 1126, 4126)).toBe('wrong-column');
	});

	it('works with 4 digits', () => {
		// 5324 - 1186 = 4138
		expect(diagnoseSubtraction(5324, 1186, 4138)).toBe('correct');
		expect(diagnoseSubtraction(5324, 1186, 4262)).toBe('smaller-from-larger');
		expect(diagnoseSubtraction(5324, 1186, 4248)).toBe('forgot-to-reduce');
	});
});

describe('expectedReduced with two Regroupings', () => {
	it('a column that lends and receives expects only its single reduced digit', () => {
		// 432 - 178: tens 3 → 2 (the received ten is implied); hundreds 4 → 3
		expect(expectedReduced(432, 178)).toEqual(
			new Map([
				[1, 2],
				[2, 3]
			])
		);
	});

	it('accepts single reduced digits and rejects writing 12', () => {
		expect(checkMarks(432, 178, { crossed: [1, 2], reduced: { 1: 2, 2: 3 } })).toBe('ok');
		expect(checkMarks(432, 178, { crossed: [1, 2], reduced: { 1: 12, 2: 3 } })).toBe('wrong-reduced');
		expect(checkMarks(432, 178, { crossed: [1, 2], reduced: { 1: 3, 2: 3 } })).toBe('wrong-reduced');
	});
});

describe('formatNumber', () => {
	it('uses no separator up to 4 digits and a narrow no-break space from 5', () => {
		expect(formatNumber(5024)).toBe('5024');
		expect(formatNumber(1000)).toBe('1000');
		expect(formatNumber(432)).toBe('432');
		expect(formatNumber(12345)).toBe('12\u202f345');
		expect(formatNumber(1234567)).toBe('1\u202f234\u202f567');
	});
});

describe('Chained regrouping across zeros', () => {
	it('a 0 that lends becomes 9 and the digit past it is reduced', () => {
		expect(expectedReduced(403, 158)).toEqual(
			new Map([
				[1, 9],
				[2, 3]
			])
		);
		expect(expectedReduced(1000, 267)).toEqual(
			new Map([
				[1, 9],
				[2, 9],
				[3, 0]
			])
		);
		expect(expectedReduced(5004, 1386)).toEqual(
			new Map([
				[1, 9],
				[2, 9],
				[3, 4]
			])
		);
		expect(checkMarks(403, 158, { crossed: [1, 2], reduced: { 1: 9, 2: 3 } })).toBe('ok');
		expect(checkMarks(403, 158, { crossed: [1], reduced: { 1: 9 } })).toBe('missing-cross');
	});

	it('skipping the hundred: the zeros become 9 but the digit past them is not reduced', () => {
		expect(skippedHundred(403, 158)).toBe(345);
		expect(skippedHundred(5004, 1386)).toBe(4618);
		expect(skippedHundred(1000, 267)).toBe(1733);
	});

	it('writing 10 instead of 9: a 0 that lends is still taken as 10', () => {
		expect(tenInsteadOfNine(403, 158)).toBe(255);
		expect(tenInsteadOfNine(5004, 1386)).toBe(3728);
		expect(tenInsteadOfNine(1000, 267)).toBe(843);
	});

	it('diagnoses both mistakes', () => {
		expect(diagnoseSubtraction(403, 158, 245)).toBe('correct');
		expect(diagnoseSubtraction(403, 158, 345)).toBe('subtraction:skipped-hundred');
		expect(diagnoseSubtraction(403, 158, 255)).toBe('subtraction:ten-not-nine');
		expect(diagnoseSubtraction(5004, 1386, 4618)).toBe('subtraction:skipped-hundred');
		expect(diagnoseSubtraction(5004, 1386, 3728)).toBe('subtraction:ten-not-nine');
		expect(diagnoseSubtraction(1000, 267, 843)).toBe('subtraction:ten-not-nine');
	});

	it('finds the lending zeros', () => {
		expect(lendingZeros(403, 158)).toEqual(new Set([1]));
		expect(lendingZeros(5004, 1386)).toEqual(new Set([1, 2]));
		expect(lendingZeros(1000, 267)).toEqual(new Set([1, 2]));
		expect(lendingZeros(432, 178)).toEqual(new Set());
		expect(lendingZeros(302, 150)).toEqual(new Set());
	});

	it('leaves problems without a lending zero alone', () => {
		expect(skippedHundred(432, 178)).toBe(432 - 178);
		expect(tenInsteadOfNine(432, 178)).toBe(432 - 178);
		expect(diagnoseSubtraction(432, 178, 364)).toBe('forgot-to-reduce');
	});

	it('generates chains across one zero (3 digits) and two zeros (4 digits) with distinct mistakes', () => {
		for (let seed = 0; seed < 200; seed++) {
			const one = generateZeroSubtraction('one-zero', seed);
			expect(one.minuend).toBeGreaterThanOrEqual(100);
			expect(one.minuend).toBeLessThan(1000);
			expect(Math.floor(one.minuend / 10) % 10).toBe(0);
			const two = generateZeroSubtraction('two-zeros', seed);
			expect(two.minuend).toBeGreaterThanOrEqual(1000);
			expect(Math.floor(two.minuend / 10) % 100).toBe(0);
			for (const { minuend: m, subtrahend: s } of [one, two]) {
				expect(regroupingColumns(m, s).slice(0, 2)).toEqual([0, 1]);
				expect(m - s).toBeGreaterThanOrEqual(m >= 1000 ? 100 : 10);
				expect(diagnoseSubtraction(m, s, skippedHundred(m, s))).toBe('subtraction:skipped-hundred');
				expect(diagnoseSubtraction(m, s, tenInsteadOfNine(m, s))).toBe('subtraction:ten-not-nine');
			}
		}
	});
});
