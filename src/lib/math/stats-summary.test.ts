import { describe, expect, it } from 'vitest';
import { rng } from './random';
import {
	answerOf,
	diagnoseStat,
	frequenciesOf,
	hasExactMean,
	isCorrectStat,
	isValidDataset,
	makeDataset,
	meanOf,
	modeOf,
	rangeOf,
	STATS_SUMMARY_MISTAKES,
	sumOf,
	type StatsSummaryProblem
} from './stats-summary';

describe('stats-summary math', () => {
	it('computes sum, mean, mode, range and frequencies', () => {
		const values = [2, 4, 4, 6, 9];
		expect(sumOf(values)).toBe(25);
		expect(hasExactMean(values)).toBe(true);
		expect(meanOf(values)).toBe(5);
		expect(modeOf(values)).toBe(4);
		expect(rangeOf(values)).toBe(7);
		expect(frequenciesOf(values)).toEqual([
			{ value: 2, count: 1 },
			{ value: 4, count: 2 },
			{ value: 6, count: 1 },
			{ value: 9, count: 1 }
		]);
	});

	it('detects non-exact mean and mode ties', () => {
		expect(hasExactMean([1, 2, 2, 4])).toBe(false);
		expect(modeOf([2, 2, 4, 4])).toBeNull();
		expect(isValidDataset([1, 2, 2, 4])).toBe(false);
		expect(isValidDataset([2, 2, 4, 4])).toBe(false);
		expect(isValidDataset([3, 3, 3])).toBe(false); // too short (< 4)
		expect(isValidDataset([2, 2, 2, 2])).toBe(false); // range 0
		expect(isValidDataset([2, 4, 4, 6])).toBe(true);
	});

	it('generates valid datasets with exact whole-number mean and unique mode', () => {
		const r = rng(42);
		for (let i = 0; i < 60; i++) {
			const count = 4 + (i % 4); // 4, 5, 6, 7
			const ds = makeDataset(r, { count, min: 1, max: 12 });
			expect(ds).toHaveLength(count);
			expect(isValidDataset(ds)).toBe(true);
			expect(Number.isInteger(meanOf(ds))).toBe(true);
			expect(modeOf(ds)).not.toBeNull();
			expect(rangeOf(ds)).toBeGreaterThan(0);
		}
	});

	it('grades answers accurately', () => {
		const base = { title: 'Goles', unit: 'goles', values: [2, 4, 4, 6, 9] };
		const pMean: StatsSummaryProblem = { ...base, kind: 'mean' };
		const pMode: StatsSummaryProblem = { ...base, kind: 'mode' };
		const pRange: StatsSummaryProblem = { ...base, kind: 'range' };

		expect(answerOf(pMean)).toBe(5);
		expect(isCorrectStat(pMean, 5)).toBe(true);
		expect(isCorrectStat(pMean, 4)).toBe(false);

		expect(answerOf(pMode)).toBe(4);
		expect(isCorrectStat(pMode, 4)).toBe(true);
		expect(isCorrectStat(pMode, 2)).toBe(false);

		expect(answerOf(pRange)).toBe(7);
		expect(isCorrectStat(pRange, 7)).toBe(true);
		expect(isCorrectStat(pRange, 9)).toBe(false);
	});

	it('diagnoses common mistakes with unique prefixed ids', () => {
		for (const m of STATS_SUMMARY_MISTAKES) {
			expect(m.startsWith('stats-summary:')).toBe(true);
		}
		expect(new Set(STATS_SUMMARY_MISTAKES).size).toBe(STATS_SUMMARY_MISTAKES.length);

		const pMean: StatsSummaryProblem = { kind: 'mean', title: 'Goles', unit: 'goles', values: [2, 4, 4, 6, 9] };
		expect(diagnoseStat(pMean, 25)).toBe('stats-summary:forgot-divide');
		expect(diagnoseStat(pMean, 4)).toBe('stats-summary:wrong-statistic');
		expect(diagnoseStat(pMean, 7)).toBe('stats-summary:wrong-statistic');

		const pMode: StatsSummaryProblem = { kind: 'mode', title: 'Goles', unit: 'goles', values: [2, 4, 4, 6, 9] };
		expect(diagnoseStat(pMode, 9)).toBe('stats-summary:picked-max');
		expect(diagnoseStat(pMode, 2)).toBe('stats-summary:picked-frequency');

		const pRange: StatsSummaryProblem = { kind: 'range', title: 'Goles', unit: 'goles', values: [2, 4, 4, 6, 9] };
		expect(diagnoseStat(pRange, 11)).toBe('stats-summary:added-min-max');
		expect(diagnoseStat(pRange, 9)).toBe('stats-summary:picked-max');
		expect(diagnoseStat(pRange, 8)).toBe('stats-summary:range-off-by-one');
		expect(diagnoseStat(pRange, 6)).toBe('stats-summary:range-off-by-one');
	});
});
