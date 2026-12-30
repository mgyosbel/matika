import { describe, expect, it } from 'vitest';
import {
	answerOfCompareDecimal,
	compareSign,
	compareSignIndex,
	COMPARE_DECIMAL_MISTAKES,
	diagnoseCompareDecimal,
	isCorrectCompareDecimal,
	roundToTenth100,
	roundToUnit100,
	type CompareDecimalProblem
} from './compare-decimals';

describe('compare-decimals math', () => {
	it('compares decimals by hundredths value', () => {
		expect(compareSign(30, 25)).toBe('>');
		expect(compareSign(4, 40)).toBe('<');
		expect(compareSign(150, 150)).toBe('=');
		expect(compareSignIndex(30, 25)).toBe(2);
		expect(compareSignIndex(4, 40)).toBe(0);
		expect(compareSignIndex(150, 150)).toBe(1);
	});

	it('rounds to nearest unit (half up)', () => {
		expect(roundToUnit100(230)).toBe(200);
		expect(roundToUnit100(250)).toBe(300);
		expect(roundToUnit100(274)).toBe(300);
		expect(roundToUnit100(49)).toBe(0);
		expect(roundToUnit100(50)).toBe(100);
		expect(roundToUnit100(300)).toBe(300);
	});

	it('rounds to nearest tenth (half up)', () => {
		expect(roundToTenth100(124)).toBe(120);
		expect(roundToTenth100(125)).toBe(130);
		expect(roundToTenth100(128)).toBe(130);
		expect(roundToTenth100(95)).toBe(100);
		expect(roundToTenth100(199)).toBe(200);
	});

	it('prefixes every mistake id with compare-decimals:', () => {
		for (const id of COMPARE_DECIMAL_MISTAKES) {
			expect(id.startsWith('compare-decimals:')).toBe(true);
		}
	});

	it('grades and diagnoses compare problems', () => {
		const p: CompareDecimalProblem = { type: 'compare', a100: 40, b100: 25 };
		expect(answerOfCompareDecimal(p)).toBe(2);
		expect(isCorrectCompareDecimal(p, 2)).toBe(true);
		expect(isCorrectCompareDecimal(p, 0)).toBe(false);
		expect(isCorrectCompareDecimal(p, null)).toBe(false);
		// 0,4 vs 0,25: picking < is the classic longer-is-bigger mistake
		expect(diagnoseCompareDecimal(p, 0)).toBe('compare-decimals:longer-is-bigger');
		expect(diagnoseCompareDecimal(p, 1)).toBe('compare-decimals:reversed-sign');
		expect(diagnoseCompareDecimal(p, null)).toBe('compare-decimals:unknown');

		const pSameLen: CompareDecimalProblem = { type: 'compare', a100: 140, b100: 160 };
		expect(diagnoseCompareDecimal(pSameLen, 2)).toBe('compare-decimals:reversed-sign');
	});

	it('grades and diagnoses order problems', () => {
		const p: CompareDecimalProblem = {
			type: 'order',
			values100: [40, 25, 9],
			direction: 'asc',
			choices: [
				[9, 25, 40],
				[25, 9, 40],
				[40, 25, 9]
			],
			correct: 0
		};
		expect(answerOfCompareDecimal(p)).toBe(0);
		expect(isCorrectCompareDecimal(p, 0)).toBe(true);
		expect(isCorrectCompareDecimal(p, 1)).toBe(false);
		expect(diagnoseCompareDecimal(p, 1)).toBe('compare-decimals:wrong-order');
		expect(diagnoseCompareDecimal(p, 2)).toBe('compare-decimals:wrong-order');
	});

	it('grades and diagnoses round problems', () => {
		const pUnit: CompareDecimalProblem = {
			type: 'round',
			value100: 270,
			target: 'unit',
			choices: [200, 300, 270],
			correct: 1
		};
		expect(answerOfCompareDecimal(pUnit)).toBe(1);
		expect(isCorrectCompareDecimal(pUnit, 1)).toBe(true);
		expect(diagnoseCompareDecimal(pUnit, 0)).toBe('compare-decimals:wrong-round-direction');

		const pTenth: CompareDecimalProblem = {
			type: 'round',
			value100: 146,
			target: 'tenth',
			choices: [140, 150, 100],
			correct: 1
		};
		expect(isCorrectCompareDecimal(pTenth, 1)).toBe(true);
		expect(diagnoseCompareDecimal(pTenth, 0)).toBe('compare-decimals:wrong-round-direction');
		expect(diagnoseCompareDecimal(pTenth, 99)).toBe('compare-decimals:unknown');
	});
});
