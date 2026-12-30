/**
 * Pure math logic for Unit F13 (Proporcionalidad).
 * Exact proportional tables, unit rate (reducción a la unidad), and simple rule of three.
 * Spain notation: decimal comma `,`, real minus `−`, `\u00a0` before units, `\u202f` from 5 digits.
 */

export const PROPORTIONALITY_MISTAKES = [
	'proportionality:additive-thinking',
	'proportionality:forgot-scale',
	'proportionality:wrong-operation',
	'proportionality:unknown'
] as const;

export type ProportionalityMistake = (typeof PROPORTIONALITY_MISTAKES)[number];

export type ProportionalityProblem =
	| {
			type: 'table';
			labelA: string;
			labelB: string;
			rowA: number[];
			rowB: number[];
			missingIndex: number;
			choices: number[];
			correct: number;
	  }
	| {
			type: 'unit-rate';
			item: string;
			unit: string;
			givenQty: number;
			givenTotal: number;
			targetQty: number;
			choices: number[];
			correct: number;
	  }
	| {
			type: 'rule-of-three';
			context: string;
			labelA: string;
			labelB: string;
			givenQty: number;
			givenTotal: number;
			targetQty: number;
			unit: string;
			choices: number[];
			correct: number;
	  };

/** JSON-safe answer: index of the chosen option. */
export type ProportionalityAnswer = number;

/** Format integer or simple decimal with Spain conventions. */
export function formatSpDecimal(n: number): string {
	const sign = n < 0 ? '−' : '';
	const abs = Math.abs(n);
	const rounded = Math.round(abs * 100) / 100;
	const [intPart, decPart] = String(rounded).split('.');
	const grouped = intPart.length < 5 ? intPart : intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
	return decPart ? `${sign}${grouped},${decPart}` : `${sign}${grouped}`;
}

export function formatValueWithUnit(value: number, unit: string): string {
	return unit ? `${formatSpDecimal(value)}\u00a0${unit}` : formatSpDecimal(value);
}

/** Exact unit rate: total per 1 item. */
export function unitRateOf(givenQty: number, givenTotal: number): number {
	return Math.round((givenTotal / givenQty + Number.EPSILON) * 100) / 100;
}

/** Proportional target value from givenQty → givenTotal. */
export function scaleValue(givenQty: number, givenTotal: number, targetQty: number): number {
	return Math.round(((givenTotal * targetQty) / givenQty + Number.EPSILON) * 100) / 100;
}

export function answerOfProportionality(p: ProportionalityProblem): ProportionalityAnswer {
	return p.correct;
}

export function isCorrectProportionality(p: ProportionalityProblem, answer: ProportionalityAnswer | null | undefined): boolean {
	if (answer == null || typeof answer !== 'number') return false;
	return answer === answerOfProportionality(p);
}

function approxEq(a: number, b: number): boolean {
	return Math.abs(a - b) < 1e-6;
}

export function diagnoseProportionality(p: ProportionalityProblem, answer: ProportionalityAnswer | null | undefined): ProportionalityMistake {
	if (answer == null || typeof answer !== 'number') return 'proportionality:unknown';
	const picked = p.choices[answer];
	if (picked == null) return 'proportionality:unknown';

	if (p.type === 'table') {
		const prevIdx = p.missingIndex > 0 ? p.missingIndex - 1 : p.missingIndex + 1;
		const aPrev = p.rowA[prevIdx];
		const bPrev = p.rowB[prevIdx];
		const aMissing = p.rowA[p.missingIndex];
		if (aPrev != null && bPrev != null && aMissing != null) {
			const additive = bPrev + (aMissing - aPrev);
			if (approxEq(picked, additive)) return 'proportionality:additive-thinking';
		}
		return 'proportionality:wrong-operation';
	}

	const rate = unitRateOf(p.givenQty, p.givenTotal);
	if (p.targetQty !== 1 && approxEq(picked, rate)) {
		return 'proportionality:forgot-scale';
	}
	const additive = p.givenTotal + (p.targetQty - p.givenQty);
	if (approxEq(picked, additive)) {
		return 'proportionality:additive-thinking';
	}
	return 'proportionality:wrong-operation';
}
