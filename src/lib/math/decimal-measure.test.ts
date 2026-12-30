import { describe, expect, it } from 'vitest';
import {
	DECIMAL_MEASURE_MISTAKES,
	diagnoseDecimalMeasure,
	formatEuros,
	formatScaled,
	generateComplexToDecimal,
	generateDecimalToComplex,
	generateMoneyProblem,
	generateToDecimal,
	generateToSimple,
	generateWordProblem,
	isCorrectDecimalMeasure,
	spokenEuros,
	spokenScaled
} from './decimal-measure';

describe('formatScaled', () => {
	it('formats hundredths with Spain decimal comma and trims trailing zeros', () => {
		expect(formatScaled(135, 100)).toBe('1,35');
		expect(formatScaled(250, 100)).toBe('2,5');
		expect(formatScaled(105, 100)).toBe('1,05');
		expect(formatScaled(300, 100)).toBe('3');
		expect(formatScaled(50, 100)).toBe('0,5');
		expect(formatScaled(5, 100)).toBe('0,05');
	});

	it('keeps trailing zeros when forceAll is true', () => {
		expect(formatScaled(250, 100, true)).toBe('2,50');
		expect(formatScaled(300, 100, true)).toBe('3,00');
		expect(formatScaled(5, 100, true)).toBe('0,05');
	});

	it('formats thousandths with Spain decimal comma', () => {
		expect(formatScaled(1250, 1000)).toBe('1,25');
		expect(formatScaled(1500, 1000)).toBe('1,5');
		expect(formatScaled(1050, 1000)).toBe('1,05');
		expect(formatScaled(1005, 1000)).toBe('1,005');
		expect(formatScaled(4000, 1000)).toBe('4');
	});
});

describe('formatEuros and spokenEuros', () => {
	it('uses Spain decimal comma and no-break space before €', () => {
		expect(formatEuros(1250)).toBe('12,50\u00a0€');
		expect(formatEuros(305)).toBe('3,05\u00a0€');
		expect(formatEuros(100)).toBe('1,00\u00a0€');
		expect(formatEuros(50)).toBe('0,50\u00a0€');
	});

	it('speaks euros and céntimos with singular/plural agreement', () => {
		expect(spokenEuros(1250)).toBe('12 euros y 50 céntimos');
		expect(spokenEuros(100)).toBe('1 euro');
		expect(spokenEuros(101)).toBe('1 euro y 1 céntimo');
		expect(spokenEuros(50)).toBe('50 céntimos');
		expect(spokenEuros(1)).toBe('1 céntimo');
	});
});

describe('spokenScaled', () => {
	it('uses coma and full unit words without raw symbols', () => {
		expect(spokenScaled(135, 100, 'm')).toBe('1 coma 35 metros');
		expect(spokenScaled(250, 100, 'm')).toBe('2 coma 5 metros');
		expect(spokenScaled(100, 100, 'm')).toBe('1 metro');
		expect(spokenScaled(1500, 1000, 'kg')).toBe('1 coma 5 kilogramos');
	});
});

describe('generators and diagnosis', () => {
	const generators = [
		generateToDecimal(1, 'cm', 'm'),
		generateToDecimal(2, 'g', 'kg'),
		generateToDecimal(3, 'ml', 'l'),
		generateToDecimal(4, 'm', 'km'),
		generateToSimple(5, 'm', 'cm'),
		generateToSimple(6, 'kg', 'g'),
		generateToSimple(7, 'l', 'ml'),
		generateComplexToDecimal(8, 'm', 'cm', false),
		generateComplexToDecimal(9, 'm', 'cm', true),
		generateComplexToDecimal(10, 'kg', 'g', true),
		generateDecimalToComplex(11, 'm', 'cm'),
		generateDecimalToComplex(12, 'l', 'ml'),
		generateMoneyProblem(13, 'to-euros'),
		generateMoneyProblem(14, 'to-cents'),
		generateWordProblem(15, 'metric'),
		generateWordProblem(16, 'money')
	];

	it('always produce 4 distinct options with exactly one correct answer', () => {
		for (const p of generators) {
			expect(p.options).toHaveLength(4);
			const labels = new Set(p.options.map((o) => o.label));
			expect(labels.size).toBe(4);
			expect(isCorrectDecimalMeasure(p, p.correct)).toBe(true);
			for (let i = 0; i < p.options.length; i++) {
				if (i === p.correct) continue;
				expect(isCorrectDecimalMeasure(p, i)).toBe(false);
				const mistake = diagnoseDecimalMeasure(p, i);
				expect(DECIMAL_MEASURE_MISTAKES).toContain(mistake);
			}
		}
	});

	it('never leaks raw decimal point in option labels', () => {
		for (const p of generators) {
			for (const o of p.options) {
				expect(o.label).not.toMatch(/\d\.\d/);
			}
		}
	});
});
