import { describe, expect, it } from 'vitest';
import {
	answerOfPercentage,
	diagnosePercentage,
	formatEuros,
	formatPercent,
	isCorrectPercentage,
	PERCENT_MISTAKES,
	percentOf,
	type PercentageProblem
} from './percentages';

describe('percentages math', () => {
	it('formats percentages and euros with Spain non-breaking space', () => {
		expect(formatPercent(25)).toBe('25\u00a0%');
		expect(formatPercent(100)).toBe('100\u00a0%');
		expect(formatEuros(40)).toBe('40\u00a0€');
		expect(formatEuros(12500)).toBe('12\u202f500\u00a0€');
	});

	it('computes exact percentage of a quantity', () => {
		expect(percentOf(10, 80)).toBe(8);
		expect(percentOf(20, 50)).toBe(10);
		expect(percentOf(25, 40)).toBe(10);
		expect(percentOf(50, 64)).toBe(32);
		expect(percentOf(75, 40)).toBe(30);
		expect(percentOf(100, 35)).toBe(35);
	});

	it('checks correctness via option index', () => {
		const p: PercentageProblem = {
			type: 'grid',
			percent: 25,
			choices: [25, 75, 50],
			correct: 0
		};
		expect(answerOfPercentage(p)).toBe(0);
		expect(isCorrectPercentage(p, 0)).toBe(true);
		expect(isCorrectPercentage(p, 1)).toBe(false);
		expect(isCorrectPercentage(p, null)).toBe(false);
	});

	it('diagnoses reading the unshaded part on the 10×10 grid', () => {
		const p: PercentageProblem = {
			type: 'grid',
			percent: 30,
			choices: [30, 70, 3],
			correct: 0
		};
		expect(diagnosePercentage(p, 1)).toBe('percentages:off-by-grid');
		expect(diagnosePercentage(p, 2)).toBe('percentages:wrong-benchmark');
	});

	it('diagnoses benchmark mistakes', () => {
		const p: PercentageProblem = {
			type: 'benchmark',
			percent: 25,
			total: 80,
			choices: [20, 25, 8],
			correct: 0
		};
		expect(diagnosePercentage(p, 1)).toBe('percentages:as-decimal');
		expect(diagnosePercentage(p, 2)).toBe('percentages:wrong-benchmark');
	});

	it('diagnoses discount and increase word problem mistakes', () => {
		const disc: PercentageProblem = {
			type: 'word',
			kind: 'discount',
			percent: 25,
			price: 40,
			item: 'camiseta',
			choices: [30, 10, 50],
			correct: 0
		};
		expect(diagnosePercentage(disc, 1)).toBe('percentages:forgot-subtract');
		expect(diagnosePercentage(disc, 2)).toBe('percentages:wrong-benchmark');

		const inc: PercentageProblem = {
			type: 'word',
			kind: 'increase',
			percent: 10,
			price: 50,
			item: 'libro',
			choices: [55, 5, 45],
			correct: 0
		};
		expect(diagnosePercentage(inc, 1)).toBe('percentages:forgot-add');
		expect(diagnosePercentage(inc, 2)).toBe('percentages:wrong-benchmark');
	});

	it('exports unique prefixed mistake ids', () => {
		expect(new Set(PERCENT_MISTAKES).size).toBe(PERCENT_MISTAKES.length);
		for (const id of PERCENT_MISTAKES) {
			expect(id.startsWith('percentages:')).toBe(true);
		}
	});
});
