import { describe, expect, it } from 'vitest';
import { answerOfFdp, diagnoseFdp, FDP_MISTAKES, fdpNumericValue, formatDecimal, formatPercent, isCorrectFdp, type FdpProblem } from './fdp';

describe('fdp formatting', () => {
	it('formats decimals with Spanish comma', () => {
		expect(formatDecimal(0.25)).toBe('0,25');
		expect(formatDecimal(0.5)).toBe('0,5');
		expect(formatDecimal(0.5, 2)).toBe('0,50');
		expect(formatDecimal(1)).toBe('1');
		expect(formatDecimal(0.05)).toBe('0,05');
	});

	it('formats percentages with non-breaking space before %', () => {
		expect(formatPercent(25)).toBe('25\u00a0%');
		expect(formatPercent(100)).toBe('100\u00a0%');
	});

	it('computes numeric value for all three representations', () => {
		expect(fdpNumericValue({ kind: 'fraction', num: 1, den: 4 })).toBe(0.25);
		expect(fdpNumericValue({ kind: 'decimal', value: 0.25 })).toBe(0.25);
		expect(fdpNumericValue({ kind: 'percent', value: 25 })).toBe(0.25);
	});
});

describe('fdp problems', () => {
	const convertProb: FdpProblem = {
		type: 'convert',
		given: { kind: 'fraction', num: 1, den: 4 },
		to: 'percent',
		percent: 25,
		visual: 'grid',
		choices: [
			{ kind: 'percent', value: 25 },
			{ kind: 'percent', value: 75 },
			{ kind: 'percent', value: 40 }
		],
		correct: 0
	};

	const decimalShiftProb: FdpProblem = {
		type: 'convert',
		given: { kind: 'decimal', value: 0.5 },
		to: 'percent',
		percent: 50,
		visual: 'bar',
		choices: [
			{ kind: 'percent', value: 5 },
			{ kind: 'percent', value: 50 },
			{ kind: 'percent', value: 25 }
		],
		correct: 1
	};

	const compareProb: FdpProblem = {
		type: 'compare',
		goal: 'max',
		choices: [
			{ kind: 'fraction', num: 1, den: 4 },
			{ kind: 'decimal', value: 0.6 },
			{ kind: 'percent', value: 45 }
		],
		correct: 1
	};

	it('checks correct and incorrect answers', () => {
		expect(answerOfFdp(convertProb)).toBe(0);
		expect(isCorrectFdp(convertProb, 0)).toBe(true);
		expect(isCorrectFdp(convertProb, 1)).toBe(false);
		expect(isCorrectFdp(convertProb, null)).toBe(false);
	});

	it('diagnoses complement error, decimal shift, wrong order, and unknown', () => {
		expect(diagnoseFdp(convertProb, 1)).toBe('fdp:complement-error');
		expect(diagnoseFdp(convertProb, 2)).toBe('fdp:wrong-conversion');
		expect(diagnoseFdp(decimalShiftProb, 0)).toBe('fdp:decimal-comma-shift');
		expect(diagnoseFdp(compareProb, 0)).toBe('fdp:wrong-order');
		expect(diagnoseFdp(convertProb, null)).toBe('fdp:unknown');
		expect(diagnoseFdp(convertProb, 99)).toBe('fdp:unknown');
	});

	it('exports unique fdp:-prefixed mistake ids', () => {
		expect(new Set(FDP_MISTAKES).size).toBe(FDP_MISTAKES.length);
		for (const id of FDP_MISTAKES) {
			expect(id.startsWith('fdp:')).toBe(true);
		}
	});
});
