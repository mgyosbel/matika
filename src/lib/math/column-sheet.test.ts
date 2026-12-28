import { describe, expect, it } from 'vitest';
import { CARRY_CELL, pressKey, sheetAnswer, sheetOf, typingOrder } from './column-sheet';

const type = (op: '+' | '-', a: number, b: number, carryRow: boolean, keys: string[]) => {
	const order = typingOrder(op, a, b, carryRow);
	let s = sheetOf(order);
	for (const k of keys) s = pressKey(s, k, order);
	return s;
};

describe('the column sheet', () => {
	it('reads 25 + 38 typed in order (3, the carried 1, 6) as 63: the carry cell is never graded', () => {
		const s = type('+', 25, 38, true, ['3', '1', '6']);
		expect(s.typed[CARRY_CELL]).toBe('1');
		expect(sheetAnswer(s.typed)).toBe(63);
	});

	it('skips the carry cell when the sum does not carry: 34 + 25 typed 9, 5 is 59', () => {
		expect(typingOrder('+', 34, 25, true)).toEqual([1, 0]);
		expect(sheetAnswer(type('+', 34, 25, true, ['9', '5']).typed)).toBe(59);
	});

	it('works as before without a carry row', () => {
		expect(typingOrder('+', 25, 38, false)).toEqual([1, 0]);
		expect(sheetAnswer(type('-', 48, 23, false, ['5', '2']).typed)).toBe(25);
	});

	it('has no answer while the units are empty, and steps back with ⌫', () => {
		expect(sheetAnswer(type('+', 25, 38, true, []).typed)).toBeNull();
		expect(sheetAnswer(['6', '', '1'])).toBeNull();
		const s = type('+', 25, 38, true, ['3', '1', '6', '⌫', '⌫', '⌫', '2']);
		expect(s.typed).toEqual(['', '2', '']);
	});
});
