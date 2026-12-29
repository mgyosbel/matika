/**
 * Pure math logic for Unit F9 (Comparar y redondear decimales).
 * All decimal values are stored as integer `value100` (number of hundredths),
 * so 0,3 = 30, 0,07 = 7, 1,25 = 125. Zero floating-point bugs.
 * Formatted strictly with Spain's decimal comma `,` (ADR 0001).
 */

import { decomposeDecimal, formatDecimal } from './decimals';

export const COMPARE_DECIMAL_MISTAKES = [
	'compare-decimals:longer-is-bigger',
	'compare-decimals:reversed-sign',
	'compare-decimals:wrong-order',
	'compare-decimals:wrong-round-direction',
	'compare-decimals:unknown'
] as const;

export type CompareDecimalMistake = (typeof COMPARE_DECIMAL_MISTAKES)[number];

export const COMPARE_SIGNS = ['<', '=', '>'] as const;
export type CompareSign = (typeof COMPARE_SIGNS)[number];

export type CompareDecimalProblem =
	| {
			type: 'compare';
			a100: number;
			b100: number;
			visual?: 'grid' | 'bar' | 'none';
	  }
	| {
			type: 'order';
			values100: number[];
			direction: 'asc' | 'desc';
			choices: number[][];
			correct: number;
	  }
	| {
			type: 'round';
			value100: number;
			target: 'unit' | 'tenth';
			choices: number[];
			correct: number;
			showLine?: boolean;
	  };

/** JSON-safe answer: index into COMPARE_SIGNS for compare, or chosen option index for order/round. */
export type CompareDecimalAnswer = number;

export function compareSign(a100: number, b100: number): CompareSign {
	if (a100 < b100) return '<';
	if (a100 > b100) return '>';
	return '=';
}

export function compareSignIndex(a100: number, b100: number): 0 | 1 | 2 {
	if (a100 < b100) return 0;
	if (a100 > b100) return 2;
	return 1;
}

/** Round `value100` to the nearest whole unit (multiple of 100), half up. */
export function roundToUnit100(value100: number): number {
	const sign = value100 < 0 ? -1 : 1;
	const abs = Math.abs(Math.round(value100));
	const units = Math.floor(abs / 100);
	const rem = abs % 100;
	return sign * (rem >= 50 ? units + 1 : units) * 100;
}

/** Round `value100` to the nearest tenth (multiple of 10), half up. */
export function roundToTenth100(value100: number): number {
	const sign = value100 < 0 ? -1 : 1;
	const abs = Math.abs(Math.round(value100));
	const tenths = Math.floor(abs / 10);
	const rem = abs % 10;
	return sign * (rem >= 5 ? tenths + 1 : tenths) * 10;
}

export function formatDecimalList(values100: number[]): string {
	return values100.map((v) => formatDecimal(v)).join(' , ');
}

export function answerOfCompareDecimal(p: CompareDecimalProblem): CompareDecimalAnswer {
	if (p.type === 'compare') return compareSignIndex(p.a100, p.b100);
	return p.correct;
}

export function isCorrectCompareDecimal(p: CompareDecimalProblem, answer: CompareDecimalAnswer | null | undefined): boolean {
	if (answer == null || typeof answer !== 'number') return false;
	return answer === answerOfCompareDecimal(p);
}

function hasDifferentDecimalLength(a100: number, b100: number): boolean {
	const a = decomposeDecimal(a100);
	const b = decomposeDecimal(b100);
	const aHasH = a.hundredths !== 0;
	const bHasH = b.hundredths !== 0;
	return aHasH !== bHasH && a.units === b.units;
}

export function diagnoseCompareDecimal(p: CompareDecimalProblem, answer: CompareDecimalAnswer | null | undefined): CompareDecimalMistake {
	if (answer == null || typeof answer !== 'number') return 'compare-decimals:unknown';
	if (p.type === 'compare') {
		if (answer !== 0 && answer !== 1 && answer !== 2) return 'compare-decimals:unknown';
		const right = compareSignIndex(p.a100, p.b100);
		if (hasDifferentDecimalLength(p.a100, p.b100) && ((right === 2 && answer === 0) || (right === 0 && answer === 2))) {
			return 'compare-decimals:longer-is-bigger';
		}
		return 'compare-decimals:reversed-sign';
	}
	if (p.type === 'order') {
		if (p.choices[answer] == null) return 'compare-decimals:unknown';
		return 'compare-decimals:wrong-order';
	}
	if (p.choices[answer] == null) return 'compare-decimals:unknown';
	return 'compare-decimals:wrong-round-direction';
}
