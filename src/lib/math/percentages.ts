/**
 * Pure math logic for Unit F12 (Porcentajes).
 * Exact integer arithmetic for benchmarks and simple discount / increase problems.
 * Spain notation: `\u00a0` before `%` and `€`, `\u202f` from 5 digits.
 */

export const PERCENT_MISTAKES = [
	'percentages:off-by-grid',
	'percentages:as-decimal',
	'percentages:forgot-subtract',
	'percentages:forgot-add',
	'percentages:wrong-benchmark',
	'percentages:unknown'
] as const;

export type PercentMistake = (typeof PERCENT_MISTAKES)[number];

export type BenchmarkPercent = 10 | 20 | 25 | 50 | 75 | 100;

export type PercentageProblem =
	| {
			type: 'grid';
			percent: number;
			choices: number[];
			correct: number;
	  }
	| {
			type: 'benchmark';
			percent: BenchmarkPercent;
			total: number;
			choices: number[];
			correct: number;
	  }
	| {
			type: 'word';
			kind: 'discount' | 'increase';
			percent: 10 | 20 | 25 | 50;
			price: number;
			item: string;
			choices: number[];
			correct: number;
	  };

/** JSON-safe answer: index of the chosen option. */
export type PercentageAnswer = number;

/** Format integer with thin space `\u202f` grouping from 5 digits (Spain convention). */
export function formatSpNumber(n: number): string {
	const sign = n < 0 ? '−' : '';
	const abs = Math.abs(Math.round(n));
	const s = String(abs);
	if (s.length < 5) return `${sign}${s}`;
	return sign + s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
}

export function formatPercent(percent: number): string {
	return `${formatSpNumber(percent)}\u00a0%`;
}

export function formatEuros(amount: number): string {
	return `${formatSpNumber(amount)}\u00a0€`;
}

/** Exact integer percentage of a quantity. */
export function percentOf(percent: number, total: number): number {
	return Math.round((total * percent) / 100);
}

/** Friendly fraction explanation for common benchmark percentages. */
export function benchmarkFractionLabel(percent: BenchmarkPercent): string {
	switch (percent) {
		case 10:
			return 'la décima parte (dividir entre 10)';
		case 20:
			return 'la quinta parte (dividir entre 5)';
		case 25:
			return 'un cuarto (dividir entre 4)';
		case 50:
			return 'la mitad (dividir entre 2)';
		case 75:
			return 'tres cuartos (3 veces el 25\u00a0%)';
		case 100:
			return 'el total completo';
	}
}

export function answerOfPercentage(p: PercentageProblem): PercentageAnswer {
	return p.correct;
}

export function isCorrectPercentage(p: PercentageProblem, answer: PercentageAnswer | null | undefined): boolean {
	if (answer == null || typeof answer !== 'number') return false;
	return answer === answerOfPercentage(p);
}

export function diagnosePercentage(p: PercentageProblem, answer: PercentageAnswer | null | undefined): PercentMistake {
	if (answer == null || typeof answer !== 'number') return 'percentages:unknown';
	const picked = p.choices[answer];
	if (picked == null) return 'percentages:unknown';

	if (p.type === 'grid') {
		if (picked === 100 - p.percent) return 'percentages:off-by-grid';
		return 'percentages:wrong-benchmark';
	}

	if (p.type === 'benchmark') {
		if (picked === p.percent) return 'percentages:as-decimal';
		return 'percentages:wrong-benchmark';
	}

	// word problem (discount / increase)
	const delta = percentOf(p.percent, p.price);
	if (p.kind === 'discount' && picked === delta) return 'percentages:forgot-subtract';
	if (p.kind === 'increase' && picked === delta) return 'percentages:forgot-add';
	return 'percentages:wrong-benchmark';
}
