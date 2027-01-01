import { carries, type ColumnOp } from './column';

/** Cells of ColumnSum's answer: 0 the tens, 1 the units, 2 the small carry cell above the tens (S5). */
export const CARRY_CELL = 2;

/** Units first; the carry cell only when the sheet has a carry row and the sum carries; then tens. */
export const typingOrder = (op: ColumnOp, a: number, b: number, carryRow: boolean) => (carryRow && carries(op, a, b) ? [1, CARRY_CELL, 0] : [1, 0]);

export type Sheet = { typed: string[]; cursor: number };

export const sheetOf = (order: number[]): Sheet => ({ typed: ['', '', ''], cursor: order[0] });

/** A Keypad key: a digit fills the cursor's cell and moves on; ⌫ clears it, stepping back first if it was empty. */
export function pressKey({ typed, cursor }: Sheet, k: string, order: number[]): Sheet {
	const t = [...typed];
	const at = order.indexOf(cursor);
	if (k === '⌫') {
		const c = t[cursor] === '' && at > 0 ? order[at - 1] : cursor;
		t[c] = '';
		return { typed: t, cursor: c };
	}
	t[cursor] = k;
	return { typed: t, cursor: at < order.length - 1 ? order[at + 1] : cursor };
}

/** The answer on the sheet: tens and units only, never the carry. Null while the units are missing. */
export function sheetAnswer(typed: string[]): number | null {
	const [tens, units] = typed;
	return units === '' ? null : Number(tens + units);
}
