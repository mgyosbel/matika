import { describe, expect, it } from 'vitest';
import { checkMarks, diagnoseSubtraction, generateRegroupingSubtraction, regroupingColumns } from './subtraction';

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
