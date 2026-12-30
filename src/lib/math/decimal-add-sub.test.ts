import { describe, expect, it } from 'vitest';
import {
	answerOfDecimalAddSub,
	diagnoseDecimalAddSub,
	formatDecimalExpression,
	formatDecimalWithUnit,
	isCorrectDecimalAddSub,
	needsPaddingZero,
	resultOfDecimalAddSub,
	toColumnDigits,
	type DecimalAddSubProblem
} from './decimal-add-sub';

describe('decimal-add-sub math', () => {
	it('computes exact integer hundredths results for + and −', () => {
		expect(resultOfDecimalAddSub({ op: '+', a100: 140, b100: 25 })).toBe(165);
		expect(resultOfDecimalAddSub({ op: '+', a100: 175, b100: 65 })).toBe(240);
		expect(resultOfDecimalAddSub({ op: '−', a100: 300, b100: 145 })).toBe(155);
		expect(resultOfDecimalAddSub({ op: '−', a100: 240, b100: 85 })).toBe(155);
	});

	it('detects when padding a trailing zero helps align the comma', () => {
		expect(needsPaddingZero(140, 25)).toBe(true);
		expect(needsPaddingZero(25, 140)).toBe(true);
		expect(needsPaddingZero(140, 230)).toBe(false);
		expect(needsPaddingZero(145, 235)).toBe(false);
	});

	it('formats expressions and units with Spain notation', () => {
		expect(formatDecimalExpression({ op: '+', a100: 140, b100: 25 })).toBe('1,4 + 0,25');
		expect(formatDecimalExpression({ op: '−', a100: 300, b100: 145 })).toBe('3 − 1,45');
		expect(formatDecimalWithUnit(165, '€', true)).toBe('1,65\u00a0€');
		expect(formatDecimalWithUnit(240, 'm')).toBe('2,4\u00a0m');
	});

	it('splits values into aligned column digits', () => {
		expect(toColumnDigits(140, true)).toEqual({ intPart: '1', tenths: '4', hundredths: '0' });
		expect(toColumnDigits(25, true)).toEqual({ intPart: '0', tenths: '2', hundredths: '5' });
		expect(toColumnDigits(140, false)).toEqual({ intPart: '1', tenths: '4', hundredths: '' });
	});

	it('checks correctness and diagnoses common mistakes', () => {
		const addAligned: DecimalAddSubProblem = {
			op: '+',
			a100: 140,
			b100: 25,
			choices: [165, 39, 155, 115],
			correct: 0
		};
		expect(answerOfDecimalAddSub(addAligned)).toBe(0);
		expect(isCorrectDecimalAddSub(addAligned, 0)).toBe(true);
		expect(isCorrectDecimalAddSub(addAligned, 1)).toBe(false);
		expect(diagnoseDecimalAddSub(addAligned, 0)).toBeNull();
		expect(diagnoseDecimalAddSub(addAligned, 1)).toBe('decimal-add-sub:misaligned-comma');
		expect(diagnoseDecimalAddSub(addAligned, 2)).toBe('decimal-add-sub:wrong-carry');
		expect(diagnoseDecimalAddSub(addAligned, 3)).toBe('decimal-add-sub:wrong-op');

		const subCarry: DecimalAddSubProblem = {
			op: '−',
			a100: 300,
			b100: 145,
			choices: [155, 255, 445],
			correct: 0
		};
		expect(diagnoseDecimalAddSub(subCarry, 1)).toBe('decimal-add-sub:wrong-carry');
		expect(diagnoseDecimalAddSub(subCarry, 2)).toBe('decimal-add-sub:wrong-op');
	});
});
