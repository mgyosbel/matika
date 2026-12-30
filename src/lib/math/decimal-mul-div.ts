/**
 * Pure math logic for Unit F11 (Multiplicar y dividir decimales).
 * All decimal values are stored as integer `value100` (number of hundredths),
 * so 2,4 = 240, 0,25 = 25, 10 = 1000. Zero floating-point bugs.
 * Formatted strictly with Spain's decimal comma `,` and colon `:` (ADR 0001).
 */

import { formatDecimal } from './decimals';

export const DECIMAL_MUL_DIV_MISTAKES = [
	'decimal-mul-div:wrong-shift',
	'decimal-mul-div:forgot-comma',
	'decimal-mul-div:wrong-op',
	'decimal-mul-div:wrong-scale',
	'decimal-mul-div:unknown'
] as const;

export type DecimalMulDivMistake = (typeof DECIMAL_MUL_DIV_MISTAKES)[number];

export type DecimalMulDivOp = '×' | ':';

export type DecimalMulDivKind = 'power10' | 'mul' | 'div-whole' | 'div-dec';

export type DecimalMulDivProblem = {
	kind: DecimalMulDivKind;
	op: DecimalMulDivOp;
	a100: number;
	b100: number;
	/** Optional word-problem context (Spain notation, no emoji). */
	context?: string;
	/** Optional unit symbol for word problems (e.g. '€', 'm', 'L', 'kg'). */
	unit?: string;
	/** Show visual helper (comma-shift card or scale hint) in Practice. */
	showHelper?: boolean;
	/** Answer choices as integer value100. */
	choices: number[];
	/** Index of the correct option in `choices`. */
	correct: number;
};

/** JSON-safe answer: index of the chosen option. */
export type DecimalMulDivAnswer = number;

/**
 * Compute exact integer `value100` result.
 * Throws if operands do not produce an exact hundredths value.
 */
export function resultOfDecimalMulDiv(p: Pick<DecimalMulDivProblem, 'op' | 'a100' | 'b100'>): number {
	if (p.op === '×') {
		const num = p.a100 * p.b100;
		if (num % 100 !== 0) {
			throw new Error(`Non-exact decimal product: ${p.a100} × ${p.b100}`);
		}
		return num / 100;
	}
	const num = p.a100 * 100;
	if (p.b100 === 0 || num % p.b100 !== 0) {
		throw new Error(`Non-exact decimal quotient: ${p.a100} : ${p.b100}`);
	}
	return num / p.b100;
}

/** Format a value100 with optional unit suffix using Spain non-breaking space `\u00a0`. */
export function formatDecimalMulDivWithUnit(value100: number, unit?: string, forceTwoDecimals = false): string {
	const num = formatDecimal(value100, forceTwoDecimals);
	return unit ? `${num}\u00a0${unit}` : num;
}

/** Format the inline expression with Spain's colon `:` and decimal comma `,`. */
export function formatDecimalMulDivExpression(p: Pick<DecimalMulDivProblem, 'op' | 'a100' | 'b100'>): string {
	return `${formatDecimal(p.a100)} ${p.op} ${formatDecimal(p.b100)}`;
}

/** Scale factor (10 or 100) to turn a simple decimal divisor into a whole number. */
export function scaleFactorForDivisor(b100: number): 10 | 100 | 1 {
	if (b100 % 100 === 0) return 1;
	if (b100 % 10 === 0) return 10;
	return 100;
}

/** Number of decimal places to shift for `10`, `100`, `1000` (encoded as `1000`, `10000`, `100000`). */
export function shiftPlacesForPower10(b100: number): number {
	if (b100 === 1000) return 1;
	if (b100 === 10000) return 2;
	if (b100 === 100000) return 3;
	return 0;
}

export function answerOfDecimalMulDiv(p: DecimalMulDivProblem): DecimalMulDivAnswer {
	return p.correct;
}

export function isCorrectDecimalMulDiv(p: DecimalMulDivProblem, answer: DecimalMulDivAnswer): boolean {
	return answer === p.correct;
}

/**
 * Diagnose a chosen option index against common decimal multiplication/division mistakes.
 */
export function diagnoseDecimalMulDiv(p: DecimalMulDivProblem, chosenIndex: DecimalMulDivAnswer): DecimalMulDivMistake | null {
	if (chosenIndex === p.correct) return null;
	const chosen = p.choices[chosenIndex];
	if (chosen === undefined) return 'decimal-mul-div:unknown';

	const expected = resultOfDecimalMulDiv(p);

	if (p.kind === 'power10') {
		const opposite = p.op === '×' ? (p.a100 * 100) / p.b100 : (p.a100 * p.b100) / 100;
		if (chosen === opposite) return 'decimal-mul-div:wrong-op';
		if (chosen === expected * 10 || chosen * 10 === expected || chosen === expected * 100 || chosen * 100 === expected) {
			return 'decimal-mul-div:wrong-shift';
		}
		return 'decimal-mul-div:unknown';
	}

	if (p.kind === 'div-dec') {
		// e.g. 6 : 0,5 -> 3 (multiplied instead of dividing)
		const mulInstead = (p.a100 * p.b100) / 100;
		if (chosen === mulInstead) return 'decimal-mul-div:wrong-scale';
		if (chosen === expected * 10 || chosen * 10 === expected || chosen === expected * 100 || chosen * 100 === expected) {
			return 'decimal-mul-div:wrong-shift';
		}
		return 'decimal-mul-div:unknown';
	}

	if (p.kind === 'mul') {
		if (chosen === expected * 10 || chosen === expected * 100) return 'decimal-mul-div:forgot-comma';
		if (chosen * 10 === expected || chosen * 100 === expected) return 'decimal-mul-div:wrong-shift';
		return 'decimal-mul-div:unknown';
	}

	if (p.kind === 'div-whole') {
		const mulInstead = (p.a100 * p.b100) / 100;
		if (chosen === mulInstead) return 'decimal-mul-div:wrong-op';
		if (chosen === expected * 10 || chosen * 10 === expected || chosen === expected * 100 || chosen * 100 === expected) {
			return 'decimal-mul-div:wrong-shift';
		}
		return 'decimal-mul-div:unknown';
	}

	return 'decimal-mul-div:unknown';
}
