/**
 * Pure math logic for Unit F8 (Décimas y centésimas).
 * All decimal values are stored as integer `value100` (number of hundredths),
 * so 0,3 = 30, 0,07 = 7, 1,25 = 125. Zero floating-point bugs.
 * Formatted strictly with Spain's decimal comma `,` (ADR 0001).
 */

export const DECIMAL_MISTAKES = ['decimals:tenths-as-hundredths', 'decimals:ignored-comma', 'decimals:wrong-place', 'decimals:unknown'] as const;

export type DecimalMistake = (typeof DECIMAL_MISTAKES)[number];

export type DecimalParts = {
	units: number;
	tenths: number;
	hundredths: number;
};

export type DecimalChoiceOption = {
	value100: number;
	label: string;
	num?: number;
	den?: number;
	mistake?: DecimalMistake;
};

export type DecimalProblem =
	| {
			type: 'read';
			direction: 'to-words' | 'from-words';
			value100: number;
			forceTwoDecimals?: boolean;
			choices: DecimalChoiceOption[];
			correct: number;
	  }
	| {
			type: 'write';
			repr: 'bar' | 'grid';
			value100: number;
			forceTwoDecimals?: boolean;
			choices: number[];
			correct: number;
	  }
	| {
			type: 'fraction';
			direction: 'frac-to-dec' | 'dec-to-frac';
			num: number;
			den: 10 | 100;
			choices: DecimalChoiceOption[];
			correct: number;
	  }
	| {
			type: 'place';
			value100: number;
			ask: 'units' | 'tenths' | 'hundredths';
			choices: number[];
			correct: number;
	  }
	| {
			type: 'line';
			start: number;
			value100: number;
	  };

/** JSON-safe answer: option index for choice problems, or chosen `value100` for `line`. */
export type DecimalAnswer = number;

export function decomposeDecimal(value100: number): DecimalParts {
	const v = Math.round(Math.abs(value100));
	const units = Math.floor(v / 100);
	const rem = v % 100;
	const tenths = Math.floor(rem / 10);
	const hundredths = rem % 10;
	return { units, tenths, hundredths };
}

/** Spain decimal comma formatting (ADR 0001). Never uses a decimal point `.`. */
export function formatDecimal(value100: number, forceTwoDecimals = false): string {
	const sign = value100 < 0 ? '−' : '';
	const { units, tenths, hundredths } = decomposeDecimal(value100);
	if (forceTwoDecimals) {
		return `${sign}${units},${tenths}${hundredths}`;
	}
	if (tenths === 0 && hundredths === 0) return `${sign}${units}`;
	if (hundredths === 0) return `${sign}${units},${tenths}`;
	return `${sign}${units},${tenths}${hundredths}`;
}

export const unitsText = (n: number): string => (n === 1 ? '1 unidad' : `${n} unidades`);
export const tenthsText = (n: number): string => (n === 1 ? '1 décima' : `${n} décimas`);
export const hundredthsText = (n: number): string => (n === 1 ? '1 centésima' : `${n} centésimas`);

const ONES_MASC = [
	'cero',
	'uno',
	'dos',
	'tres',
	'cuatro',
	'cinco',
	'seis',
	'siete',
	'ocho',
	'nueve',
	'diez',
	'once',
	'doce',
	'trece',
	'catorce',
	'quince',
	'dieciséis',
	'diecisiete',
	'dieciocho',
	'diecinueve',
	'veinte',
	'veintiuno',
	'veintidós',
	'veintitrés',
	'veinticuatro',
	'veinticinco',
	'veintiséis',
	'veintisiete',
	'veintiocho',
	'veintinueve'
];

const ONES_FEM = [
	'cero',
	'una',
	'dos',
	'tres',
	'cuatro',
	'cinco',
	'seis',
	'siete',
	'ocho',
	'nueve',
	'diez',
	'once',
	'doce',
	'trece',
	'catorce',
	'quince',
	'dieciséis',
	'diecisiete',
	'dieciocho',
	'diecinueve',
	'veinte',
	'veintiuna',
	'veintidós',
	'veintitrés',
	'veinticuatro',
	'veinticinco',
	'veintiséis',
	'veintisiete',
	'veintiocho',
	'veintinueve'
];

const TENS = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];

function numberWords(n: number, fem: boolean): string {
	if (n < 30) return fem ? ONES_FEM[n] : ONES_MASC[n];
	const t = Math.floor(n / 10);
	const o = n % 10;
	if (o === 0) return TENS[t];
	return `${TENS[t]} y ${fem ? ONES_FEM[o] : ONES_MASC[o]}`;
}

/** Place-value reading in Spanish words: «tres décimas», «una unidad y veinticinco centésimas». */
export function decimalPlaceWords(value100: number): string {
	const { units, tenths, hundredths } = decomposeDecimal(value100);
	const rem = tenths * 10 + hundredths;
	const parts: string[] = [];

	if (units > 0) {
		parts.push(units === 1 ? 'una unidad' : `${numberWords(units, true)} unidades`);
	}
	if (rem > 0) {
		if (hundredths === 0) {
			parts.push(tenths === 1 ? 'una décima' : `${numberWords(tenths, true)} décimas`);
		} else {
			parts.push(rem === 1 ? 'una centésima' : `${numberWords(rem, true)} centésimas`);
		}
	}
	if (parts.length === 0) return 'cero';
	return parts.join(' y ');
}

/** Comma reading in Spanish words: «cero coma tres», «uno coma veinticinco». */
export function decimalCommaWords(value100: number, forceTwoDecimals = false): string {
	const { units, tenths, hundredths } = decomposeDecimal(value100);
	const rem = tenths * 10 + hundredths;
	const intPart = numberWords(units, false);
	if (!forceTwoDecimals && rem === 0) return intPart;
	if (!forceTwoDecimals && hundredths === 0) return `${intPart} coma ${numberWords(tenths, false)}`;
	if (tenths === 0) return `${intPart} coma cero ${numberWords(hundredths, false)}`;
	return `${intPart} coma ${numberWords(rem, false)}`;
}

export function answerOfDecimal(p: DecimalProblem): DecimalAnswer {
	return p.type === 'line' ? p.value100 : p.correct;
}

export function isCorrectDecimal(p: DecimalProblem, answer: DecimalAnswer | null | undefined): boolean {
	if (answer == null || typeof answer !== 'number') return false;
	return answer === answerOfDecimal(p);
}

function classifyPair(expected100: number, picked100: number): DecimalMistake {
	const exp = decomposeDecimal(expected100);
	const pick = decomposeDecimal(picked100);

	// 0,3 (30) vs 0,03 (3) or 1,4 (140) vs 1,04 (104)
	if (
		(exp.units === pick.units && exp.hundredths === 0 && pick.tenths === 0 && exp.tenths === pick.hundredths && exp.tenths > 0) ||
		(exp.units === pick.units && exp.tenths === 0 && pick.hundredths === 0 && exp.hundredths === pick.tenths && exp.hundredths > 0)
	) {
		return 'decimals:tenths-as-hundredths';
	}

	// Ignored comma: 0,3 (30) vs 3 (300), 1,25 (125) vs 125 (12500), or 0,25 (25) vs 25 (2500)
	if (
		picked100 === expected100 * 100 ||
		(exp.hundredths === 0 && picked100 === expected100 * 10) ||
		expected100 === picked100 * 100 ||
		(pick.hundredths === 0 && expected100 === picked100 * 10)
	) {
		return 'decimals:ignored-comma';
	}

	return 'decimals:wrong-place';
}

export function diagnoseDecimal(p: DecimalProblem, answer: DecimalAnswer | null | undefined): DecimalMistake {
	if (answer == null || typeof answer !== 'number') return 'decimals:unknown';
	if (p.type === 'line') {
		return classifyPair(p.value100, answer);
	}
	if (p.type === 'place') {
		return 'decimals:wrong-place';
	}
	if (p.type === 'write') {
		const picked = p.choices[answer];
		if (picked == null) return 'decimals:unknown';
		return classifyPair(p.value100, picked);
	}
	const opt = p.choices[answer];
	if (!opt) return 'decimals:unknown';
	if (opt.mistake) return opt.mistake;
	const expected100 = p.type === 'fraction' ? Math.round((p.num * 100) / p.den) : p.value100;
	return classifyPair(expected100, opt.value100);
}
