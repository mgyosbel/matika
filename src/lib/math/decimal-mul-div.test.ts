import { describe, expect, it } from 'vitest';
import {
	answerOfDecimalMulDiv,
	DECIMAL_MUL_DIV_MISTAKES,
	diagnoseDecimalMulDiv,
	formatDecimalMulDivExpression,
	formatDecimalMulDivWithUnit,
	isCorrectDecimalMulDiv,
	resultOfDecimalMulDiv,
	type DecimalMulDivProblem
} from './decimal-mul-div';

describe('decimal-mul-div math', () => {
	it('computes exact integer value100 results for × 10, 100, 1000', () => {
		expect(resultOfDecimalMulDiv({ op: '×', a100: 245, b100: 1000 })).toBe(2450);
		expect(resultOfDecimalMulDiv({ op: '×', a100: 32, b100: 10000 })).toBe(3200);
		expect(resultOfDecimalMulDiv({ op: '×', a100: 4, b100: 100000 })).toBe(4000);
	});

	it('computes exact integer value100 results for : 10, 100, 1000', () => {
		expect(resultOfDecimalMulDiv({ op: ':', a100: 3500, b100: 1000 })).toBe(350);
		expect(resultOfDecimalMulDiv({ op: ':', a100: 4800, b100: 10000 })).toBe(48);
		expect(resultOfDecimalMulDiv({ op: ':', a100: 12000, b100: 100000 })).toBe(12);
	});

	it('computes exact integer value100 results for decimal × whole and decimal × decimal', () => {
		expect(resultOfDecimalMulDiv({ op: '×', a100: 240, b100: 300 })).toBe(720);
		expect(resultOfDecimalMulDiv({ op: '×', a100: 150, b100: 40 })).toBe(60);
		expect(resultOfDecimalMulDiv({ op: '×', a100: 250, b100: 60 })).toBe(150);
	});

	it('computes exact integer value100 results for decimal : whole and simple tenth/quarter divisor', () => {
		expect(resultOfDecimalMulDiv({ op: ':', a100: 720, b100: 300 })).toBe(240);
		expect(resultOfDecimalMulDiv({ op: ':', a100: 500, b100: 200 })).toBe(250);
		expect(resultOfDecimalMulDiv({ op: ':', a100: 600, b100: 50 })).toBe(1200);
		expect(resultOfDecimalMulDiv({ op: ':', a100: 400, b100: 25 })).toBe(1600);
		expect(resultOfDecimalMulDiv({ op: ':', a100: 300, b100: 20 })).toBe(1500);
	});

	it('formats expressions with Spain notation (colon :, decimal comma, no ÷)', () => {
		expect(formatDecimalMulDivExpression({ op: '×', a100: 240, b100: 300 })).toBe('2,4 × 3');
		expect(formatDecimalMulDivExpression({ op: ':', a100: 720, b100: 300 })).toBe('7,2 : 3');
		expect(formatDecimalMulDivExpression({ op: ':', a100: 600, b100: 50 })).toBe('6 : 0,5');
		expect(formatDecimalMulDivWithUnit(240, '€')).toBe('2,4\u00a0€');
		expect(formatDecimalMulDivWithUnit(240, '€', true)).toBe('2,40\u00a0€');
	});

	it('diagnoses common mistakes accurately', () => {
		const pShift: DecimalMulDivProblem = {
			kind: 'power10',
			op: '×',
			a100: 240,
			b100: 1000,
			choices: [2400, 24, 24000],
			correct: 0
		};
		expect(isCorrectDecimalMulDiv(pShift, answerOfDecimalMulDiv(pShift))).toBe(true);
		expect(diagnoseDecimalMulDiv(pShift, 0)).toBeNull();
		expect(diagnoseDecimalMulDiv(pShift, 1)).toBe('decimal-mul-div:wrong-op');
		expect(diagnoseDecimalMulDiv(pShift, 2)).toBe('decimal-mul-div:wrong-shift');

		const pComma: DecimalMulDivProblem = {
			kind: 'mul',
			op: '×',
			a100: 240,
			b100: 300,
			choices: [720, 7200, 72],
			correct: 0
		};
		expect(diagnoseDecimalMulDiv(pComma, 1)).toBe('decimal-mul-div:forgot-comma');
		expect(diagnoseDecimalMulDiv(pComma, 2)).toBe('decimal-mul-div:wrong-shift');

		const pScale: DecimalMulDivProblem = {
			kind: 'div-dec',
			op: ':',
			a100: 600,
			b100: 50,
			choices: [1200, 300, 120],
			correct: 0
		};
		expect(diagnoseDecimalMulDiv(pScale, 1)).toBe('decimal-mul-div:wrong-scale');
		expect(diagnoseDecimalMulDiv(pScale, 2)).toBe('decimal-mul-div:wrong-shift');

		for (const id of DECIMAL_MUL_DIV_MISTAKES) {
			expect(id.startsWith('decimal-mul-div:')).toBe(true);
		}
	});
});
