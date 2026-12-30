/**
 * Pure math logic for Unit F15 (Fracciones, decimales y porcentajes).
 * Exact conversions, comparisons, and diagnosis across the three representations.
 * Spain notation: decimal comma `,`, non-breaking space `\u00a0` before `%`.
 */

export const FDP_MISTAKES = [
	'fdp:decimal-comma-shift',
	'fdp:fraction-confusion',
	'fdp:complement-error',
	'fdp:wrong-order',
	'fdp:wrong-conversion',
	'fdp:unknown'
] as const;

export type FdpMistake = (typeof FDP_MISTAKES)[number];

export type FdpKind = 'fraction' | 'decimal' | 'percent';

export type FdpValue =
	{ kind: 'fraction'; num: number; den: number } | { kind: 'decimal'; value: number; digits?: number } | { kind: 'percent'; value: number };

export type FdpProblem =
	| {
			type: 'convert';
			given: FdpValue;
			to: FdpKind;
			percent: number;
			visual?: 'grid' | 'bar' | 'none';
			choices: FdpValue[];
			correct: number;
	  }
	| {
			type: 'compare';
			goal: 'max' | 'min';
			choices: FdpValue[];
			correct: number;
	  }
	| {
			type: 'word';
			story: string;
			given?: FdpValue;
			percent: number;
			visual?: 'grid' | 'bar' | 'none';
			choices: FdpValue[];
			correct: number;
	  };

/** JSON-safe answer: index of the chosen option. */
export type FdpAnswer = number;

/** Format decimal with Spanish comma `,`. */
export function formatDecimal(value: number, digits?: number): string {
	const raw = digits != null ? value.toFixed(digits) : String(Number(value.toFixed(4)));
	return raw.replace('.', ',');
}

export function formatPercent(value: number): string {
	return `${Math.round(value)}\u00a0%`;
}

export function fdpNumericValue(v: FdpValue): number {
	switch (v.kind) {
		case 'fraction':
			return v.num / v.den;
		case 'decimal':
			return v.value;
		case 'percent':
			return v.value / 100;
	}
}

export function fdpLabel(v: FdpValue): string {
	switch (v.kind) {
		case 'fraction':
			return `${v.num}/${v.den}`;
		case 'decimal':
			return formatDecimal(v.value, v.digits);
		case 'percent':
			return formatPercent(v.value);
	}
}

export function answerOfFdp(p: FdpProblem): FdpAnswer {
	return p.correct;
}

export function isCorrectFdp(p: FdpProblem, answer: FdpAnswer | null | undefined): boolean {
	if (answer == null || typeof answer !== 'number') return false;
	return answer === answerOfFdp(p);
}

export function diagnoseFdp(p: FdpProblem, answer: FdpAnswer | null | undefined): FdpMistake {
	if (answer == null || typeof answer !== 'number') return 'fdp:unknown';
	const picked = p.choices[answer];
	if (picked == null) return 'fdp:unknown';

	if (p.type === 'compare') {
		return 'fdp:wrong-order';
	}

	const expectedVal = fdpNumericValue(p.choices[p.correct]);
	const pickedVal = fdpNumericValue(picked);

	if (Math.abs(pickedVal - (1 - expectedVal)) < 0.001 && expectedVal > 0 && expectedVal < 1) {
		return 'fdp:complement-error';
	}

	if (pickedVal > 0 && expectedVal > 0) {
		const ratio = pickedVal / expectedVal;
		if (Math.abs(ratio - 0.1) < 0.001 || Math.abs(ratio - 10) < 0.001) {
			return 'fdp:decimal-comma-shift';
		}
	}

	if (p.type === 'convert' && p.to === 'fraction') {
		return 'fdp:fraction-confusion';
	}

	return 'fdp:wrong-conversion';
}
