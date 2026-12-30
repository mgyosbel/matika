/**
 * Pure math logic for Unit F10 (Sumar y restar decimales).
 * All decimal values are stored as integer `value100` (number of hundredths),
 * so 1,4 = 140, 0,25 = 25, 3,08 = 308. Zero floating-point bugs.
 * Formatted strictly with Spain's decimal comma `,` and real minus `−` (ADR 0001).
 */

import { formatDecimal } from './decimals';

export const DECIMAL_ADD_SUB_MISTAKES = [
	'decimal-add-sub:misaligned-comma',
	'decimal-add-sub:wrong-carry',
	'decimal-add-sub:wrong-op',
	'decimal-add-sub:unknown'
] as const;

export type DecimalAddSubMistake = (typeof DECIMAL_ADD_SUB_MISTAKES)[number];

export type DecimalAddSubOp = '+' | '−';

export type DecimalAddSubProblem = {
	op: DecimalAddSubOp;
	a100: number;
	b100: number;
	/** Optional word-problem context (Spain notation, no emoji). */
	context?: string;
	/** Optional unit symbol for word problems (e.g. '€', 'm', 'L', 'kg'). */
	unit?: string;
	/** Show aligned U, d c column helper in Practice. */
	showGrid?: boolean;
	/** Answer choices as integer value100. */
	choices: number[];
	/** Index of the correct option in `choices`. */
	correct: number;
};

/** JSON-safe answer: index of the chosen option. */
export type DecimalAddSubAnswer = number;

export function resultOfDecimalAddSub(p: Pick<DecimalAddSubProblem, 'op' | 'a100' | 'b100'>): number {
	return p.op === '+' ? p.a100 + p.b100 : p.a100 - p.b100;
}

/** True when one operand has tenths only and the other has hundredths, so padding a trailing 0 helps align. */
export function needsPaddingZero(a100: number, b100: number): boolean {
	const aHasH = a100 % 10 !== 0;
	const bHasH = b100 % 10 !== 0;
	return aHasH !== bHasH;
}

/** Format a value100 with optional unit suffix using Spain non-breaking space `\u00a0`. */
export function formatDecimalWithUnit(value100: number, unit?: string, forceTwoDecimals = false): string {
	const num = formatDecimal(value100, forceTwoDecimals);
	return unit ? `${num}\u00a0${unit}` : num;
}

/** Format the inline expression with real minus `−` and Spain decimal comma. */
export function formatDecimalExpression(p: Pick<DecimalAddSubProblem, 'op' | 'a100' | 'b100'>): string {
	return `${formatDecimal(p.a100)} ${p.op} ${formatDecimal(p.b100)}`;
}

/** Split integer value100 into padded digit strings for the aligned U, d c column grid. */
export function toColumnDigits(value100: number, twoDecimals: boolean): { intPart: string; tenths: string; hundredths: string } {
	const v = Math.round(Math.abs(value100));
	const intPart = String(Math.floor(v / 100));
	const rem = v % 100;
	const tenths = String(Math.floor(rem / 10));
	const hundredths = twoDecimals ? String(rem % 10) : '';
	return { intPart, tenths, hundredths };
}

export function answerOfDecimalAddSub(p: DecimalAddSubProblem): DecimalAddSubAnswer {
	return p.correct;
}

export function isCorrectDecimalAddSub(p: DecimalAddSubProblem, answer: DecimalAddSubAnswer): boolean {
	return answer === p.correct;
}

/**
 * Diagnose a chosen option index against common decimal addition/subtraction mistakes:
 * - wrong-op: added instead of subtracting or subtracted instead of adding
 * - misaligned-comma: treated tenths as hundredths or vice versa (e.g. 1,4 + 0,25 -> 0,39 or 1,65 vs 1,29)
 * - wrong-carry: off by ±10 (tenths carry/borrow) or ±100 (units carry/borrow)
 */
export function diagnoseDecimalAddSub(p: DecimalAddSubProblem, chosenIndex: DecimalAddSubAnswer): DecimalAddSubMistake | null {
	if (chosenIndex === p.correct) return null;
	const chosen = p.choices[chosenIndex];
	if (chosen === undefined) return 'decimal-add-sub:unknown';

	const expected = resultOfDecimalAddSub(p);
	const opposite = p.op === '+' ? p.a100 - p.b100 : p.a100 + p.b100;
	if (chosen === opposite) return 'decimal-add-sub:wrong-op';

	const diff = Math.abs(chosen - expected);
	if (diff === 10 || diff === 100 || diff === 110) return 'decimal-add-sub:wrong-carry';

	if (needsPaddingZero(p.a100, p.b100)) {
		const aShift = p.a100 % 10 === 0 ? Math.round(p.a100 / 10) : p.a100;
		const bShift = p.b100 % 10 === 0 ? Math.round(p.b100 / 10) : p.b100;
		const misaligned = p.op === '+' ? aShift + bShift : aShift - bShift;
		if (chosen === misaligned || chosen === Math.abs(misaligned)) return 'decimal-add-sub:misaligned-comma';
	}

	return 'decimal-add-sub:unknown';
}
