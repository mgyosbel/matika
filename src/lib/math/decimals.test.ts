import { describe, expect, it } from 'vitest';
import {
	answerOfDecimal,
	DECIMAL_MISTAKES,
	decimalCommaWords,
	decimalPlaceWords,
	decomposeDecimal,
	diagnoseDecimal,
	formatDecimal,
	hundredthsText,
	isCorrectDecimal,
	tenthsText,
	unitsText,
	type DecimalProblem
} from './decimals';

describe('formatDecimal', () => {
	it('formats tenths and hundredths with Spain decimal comma', () => {
		expect(formatDecimal(0)).toBe('0');
		expect(formatDecimal(10)).toBe('0,1');
		expect(formatDecimal(30)).toBe('0,3');
		expect(formatDecimal(30, true)).toBe('0,30');
		expect(formatDecimal(7)).toBe('0,07');
		expect(formatDecimal(25)).toBe('0,25');
		expect(formatDecimal(125)).toBe('1,25');
		expect(formatDecimal(200)).toBe('2');
		expect(formatDecimal(200, true)).toBe('2,00');
		expect(formatDecimal(204)).toBe('2,04');
	});

	it('never uses a decimal point', () => {
		for (let v = 0; v <= 300; v += 7) {
			expect(formatDecimal(v)).not.toContain('.');
			expect(formatDecimal(v, true)).not.toContain('.');
		}
	});
});

describe('decomposeDecimal', () => {
	it('splits integer value100 into units, tenths, hundredths', () => {
		expect(decomposeDecimal(30)).toEqual({ units: 0, tenths: 3, hundredths: 0 });
		expect(decomposeDecimal(7)).toEqual({ units: 0, tenths: 0, hundredths: 7 });
		expect(decomposeDecimal(125)).toEqual({ units: 1, tenths: 2, hundredths: 5 });
		expect(decomposeDecimal(204)).toEqual({ units: 2, tenths: 0, hundredths: 4 });
	});
});

describe('Spanish words and singular/plural agreement', () => {
	it('reads place-value words with proper gender and plural', () => {
		expect(decimalPlaceWords(10)).toBe('una décima');
		expect(decimalPlaceWords(30)).toBe('tres décimas');
		expect(decimalPlaceWords(1)).toBe('una centésima');
		expect(decimalPlaceWords(7)).toBe('siete centésimas');
		expect(decimalPlaceWords(25)).toBe('veinticinco centésimas');
		expect(decimalPlaceWords(125)).toBe('una unidad y veinticinco centésimas');
		expect(decimalPlaceWords(130)).toBe('una unidad y tres décimas');
		expect(decimalPlaceWords(205)).toBe('dos unidades y cinco centésimas');
		expect(decimalPlaceWords(200)).toBe('dos unidades');
	});

	it('reads comma words in Spain Spanish', () => {
		expect(decimalCommaWords(30)).toBe('cero coma tres');
		expect(decimalCommaWords(7)).toBe('cero coma cero siete');
		expect(decimalCommaWords(125)).toBe('uno coma veinticinco');
		expect(decimalCommaWords(200)).toBe('dos');
	});

	it('formats singular/plural count labels', () => {
		expect(unitsText(1)).toBe('1 unidad');
		expect(unitsText(3)).toBe('3 unidades');
		expect(tenthsText(1)).toBe('1 décima');
		expect(tenthsText(4)).toBe('4 décimas');
		expect(hundredthsText(1)).toBe('1 centésima');
		expect(hundredthsText(25)).toBe('25 centésimas');
	});
});

describe('DECIMAL_MISTAKES', () => {
	it('prefixes every mistake id with decimals:', () => {
		for (const id of DECIMAL_MISTAKES) {
			expect(id.startsWith('decimals:')).toBe(true);
		}
	});
});

describe('grading and diagnosis', () => {
	const writeProblem: DecimalProblem = {
		type: 'write',
		repr: 'bar',
		value100: 30,
		choices: [30, 3, 300],
		correct: 0
	};

	it('checks correctness for choice problems', () => {
		expect(answerOfDecimal(writeProblem)).toBe(0);
		expect(isCorrectDecimal(writeProblem, 0)).toBe(true);
		expect(isCorrectDecimal(writeProblem, 1)).toBe(false);
	});

	it('diagnoses tenths-as-hundredths and ignored-comma', () => {
		expect(diagnoseDecimal(writeProblem, 1)).toBe('decimals:tenths-as-hundredths');
		expect(diagnoseDecimal(writeProblem, 2)).toBe('decimals:ignored-comma');
	});

	const lineProblem: DecimalProblem = {
		type: 'line',
		start: 1,
		value100: 140
	};

	it('checks and diagnoses number line problems', () => {
		expect(answerOfDecimal(lineProblem)).toBe(140);
		expect(isCorrectDecimal(lineProblem, 140)).toBe(true);
		expect(isCorrectDecimal(lineProblem, 130)).toBe(false);
		expect(diagnoseDecimal(lineProblem, 104)).toBe('decimals:tenths-as-hundredths');
		expect(diagnoseDecimal(lineProblem, 130)).toBe('decimals:wrong-place');
	});

	const placeProblem: DecimalProblem = {
		type: 'place',
		value100: 125,
		ask: 'tenths',
		choices: [1, 2, 5],
		correct: 1
	};

	it('diagnoses wrong-place on place-value problems', () => {
		expect(isCorrectDecimal(placeProblem, 1)).toBe(true);
		expect(diagnoseDecimal(placeProblem, 0)).toBe('decimals:wrong-place');
		expect(diagnoseDecimal(placeProblem, 2)).toBe('decimals:wrong-place');
	});

	const fracProblem: DecimalProblem = {
		type: 'fraction',
		direction: 'frac-to-dec',
		num: 3,
		den: 10,
		choices: [
			{ value100: 30, label: '0,3' },
			{ value100: 3, label: '0,03' },
			{ value100: 300, label: '3' }
		],
		correct: 0
	};

	it('diagnoses fraction-to-decimal mistakes', () => {
		expect(isCorrectDecimal(fracProblem, 0)).toBe(true);
		expect(diagnoseDecimal(fracProblem, 1)).toBe('decimals:tenths-as-hundredths');
		expect(diagnoseDecimal(fracProblem, 2)).toBe('decimals:ignored-comma');
	});
});
