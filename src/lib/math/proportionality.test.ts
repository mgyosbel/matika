import { describe, expect, it } from 'vitest';
import {
	answerOfProportionality,
	diagnoseProportionality,
	formatSpDecimal,
	isCorrectProportionality,
	PROPORTIONALITY_MISTAKES,
	scaleValue,
	unitRateOf,
	type ProportionalityProblem
} from './proportionality';

describe('formatSpDecimal', () => {
	it('formats integers and decimals with Spanish comma', () => {
		expect(formatSpDecimal(12)).toBe('12');
		expect(formatSpDecimal(2.5)).toBe('2,5');
		expect(formatSpDecimal(-3.5)).toBe('−3,5');
	});

	it('groups thousands with thin space from 5 digits', () => {
		expect(formatSpDecimal(1200)).toBe('1200');
		expect(formatSpDecimal(12000)).toBe('12\u202f000');
	});
});

describe('unitRateOf & scaleValue', () => {
	it('computes exact unit rate', () => {
		expect(unitRateOf(4, 12)).toBe(3);
		expect(unitRateOf(2, 5)).toBe(2.5);
	});

	it('scales value proportionally', () => {
		expect(scaleValue(3, 12, 5)).toBe(20);
		expect(scaleValue(4, 10, 6)).toBe(15);
	});
});

describe('isCorrectProportionality & diagnoseProportionality', () => {
	const tableProb: ProportionalityProblem = {
		type: 'table',
		labelA: 'Cajas',
		labelB: 'Lápices',
		rowA: [1, 2, 4],
		rowB: [3, 6, 12],
		missingIndex: 2,
		choices: [12, 8, 9],
		correct: 0
	};

	const unitRateProb: ProportionalityProblem = {
		type: 'unit-rate',
		item: 'cuadernos',
		unit: '€',
		givenQty: 4,
		givenTotal: 12,
		targetQty: 7,
		choices: [3, 15, 21],
		correct: 2
	};

	const ruleProb: ProportionalityProblem = {
		type: 'rule-of-three',
		context: 'Si 3 entradas cuestan 15\u00a0€, ¿cuánto cuestan 5 entradas?',
		labelA: 'Entradas',
		labelB: 'Euros',
		givenQty: 3,
		givenTotal: 15,
		targetQty: 5,
		unit: '€',
		choices: [25, 17, 5],
		correct: 0
	};

	it('exposes unique proportionality-prefixed mistakes', () => {
		expect(PROPORTIONALITY_MISTAKES.every((m) => m.startsWith('proportionality:'))).toBe(true);
		expect(new Set(PROPORTIONALITY_MISTAKES).size).toBe(PROPORTIONALITY_MISTAKES.length);
	});

	it('checks correctness', () => {
		expect(answerOfProportionality(tableProb)).toBe(0);
		expect(isCorrectProportionality(tableProb, 0)).toBe(true);
		expect(isCorrectProportionality(tableProb, 1)).toBe(false);
		expect(isCorrectProportionality(tableProb, null)).toBe(false);
	});

	it('diagnoses additive thinking in table problem', () => {
		// From col 1 (2→6) to col 2 (4): +2 additive gives 6+2 = 8
		expect(diagnoseProportionality(tableProb, 1)).toBe('proportionality:additive-thinking');
	});

	it('diagnoses forgot-scale when picking unit rate', () => {
		expect(diagnoseProportionality(unitRateProb, 0)).toBe('proportionality:forgot-scale');
		expect(diagnoseProportionality(ruleProb, 2)).toBe('proportionality:forgot-scale');
	});

	it('diagnoses additive thinking in unit-rate / rule-of-three', () => {
		// 12 + (7 - 4) = 15
		expect(diagnoseProportionality(unitRateProb, 1)).toBe('proportionality:additive-thinking');
		// 15 + (5 - 3) = 17
		expect(diagnoseProportionality(ruleProb, 1)).toBe('proportionality:additive-thinking');
	});

	it('returns unknown for invalid or missing answer', () => {
		expect(diagnoseProportionality(tableProb, null)).toBe('proportionality:unknown');
		expect(diagnoseProportionality(tableProb, 99)).toBe('proportionality:unknown');
	});
});
