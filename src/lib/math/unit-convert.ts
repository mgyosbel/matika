import { formatNumber } from './format';
import { between, pick, rng } from './random';

/** Metric families and units taught in M9 (whole-number conversions only; no decimals). */
export type MetricFamily = 'length' | 'mass' | 'capacity';
export type LengthUnit = 'km' | 'm' | 'cm' | 'mm';
export type MassConvertUnit = 'kg' | 'g';
export type CapacityUnit = 'l' | 'ml';
export type MetricUnit = LengthUnit | MassConvertUnit | CapacityUnit;
export type ConvertFactor = 10 | 100 | 1000;
export type ConvertOp = 'mul' | 'div';

type UnitMeta = {
	family: MetricFamily;
	/** Size in the smallest unit of its family (mm, g or ml). */
	base: number;
	singular: string;
	plural: string;
};

export const UNIT_META: Record<MetricUnit, UnitMeta> = {
	km: { family: 'length', base: 1_000_000, singular: 'kilómetro', plural: 'kilómetros' },
	m: { family: 'length', base: 1_000, singular: 'metro', plural: 'metros' },
	cm: { family: 'length', base: 10, singular: 'centímetro', plural: 'centímetros' },
	mm: { family: 'length', base: 1, singular: 'milímetro', plural: 'milímetros' },
	kg: { family: 'mass', base: 1_000, singular: 'kilogramo', plural: 'kilogramos' },
	g: { family: 'mass', base: 1, singular: 'gramo', plural: 'gramos' },
	l: { family: 'capacity', base: 1_000, singular: 'litro', plural: 'litros' },
	ml: { family: 'capacity', base: 1, singular: 'mililitro', plural: 'mililitros' }
};

export const LADDER_UNITS: Record<MetricFamily, readonly MetricUnit[]> = {
	length: ['km', 'm', 'cm', 'mm'],
	mass: ['kg', 'g'],
	capacity: ['l', 'ml']
};

export const familyOf = (unit: MetricUnit): MetricFamily => UNIT_META[unit].family;

/** Display quantity in Spain notation (ADR 0001): no-break space before symbol, lowercase l, narrow space from 5 digits on. */
export const qty = (n: number, unit: MetricUnit) => `${formatNumber(n)}\u00a0${unit}`;

/** Full Spanish words with singular/plural agreement and RAE number formatting. */
export const qtyWords = (n: number, unit: MetricUnit) => `${formatNumber(n)} ${n === 1 ? UNIT_META[unit].singular : UNIT_META[unit].plural}`;

/** Full Spanish words without narrow no-break space, for TTS and aria-label. */
export const qtySpoken = (n: number, unit: MetricUnit) => `${n} ${n === 1 ? UNIT_META[unit].singular : UNIT_META[unit].plural}`;

export const unitPlural = (unit: MetricUnit) => UNIT_META[unit].plural;

/** Exact power-of-ten factor between two units in the same family. */
export function factorBetween(from: MetricUnit, to: MetricUnit): ConvertFactor {
	const a = UNIT_META[from];
	const b = UNIT_META[to];
	if (a.family !== b.family || from === to) throw new Error(`Invalid conversion pair: ${from} -> ${to}`);
	const ratio = a.base > b.base ? a.base / b.base : b.base / a.base;
	if (ratio !== 10 && ratio !== 100 && ratio !== 1000) throw new Error(`Unsupported factor ${ratio} for ${from} -> ${to}`);
	return ratio;
}

/** 'mul' when going down the ladder (larger unit to smaller), 'div' when going up. */
export const directionOf = (from: MetricUnit, to: MetricUnit): ConvertOp => (UNIT_META[from].base > UNIT_META[to].base ? 'mul' : 'div');

export type FactorChoice = { op: ConvertOp; factor: ConvertFactor };

export type UnitConvertProblem =
	/** Direct conversion: e.g. 3 km -> ? m (down) or 500 cm -> ? m (up). */
	| { type: 'convert'; value: number; from: MetricUnit; to: MetricUnit }
	/** Mixed/complex -> simple: e.g. 2 m y 35 cm -> ? cm (235). Always 0 < remainder < factor(from, to). */
	| { type: 'mixed'; major: number; from: MetricUnit; remainder: number; to: MetricUnit }
	/** Choose the operation and factor on the ladder (answered by index into `options`). */
	| { type: 'factor'; from: MetricUnit; to: MetricUnit; options: FactorChoice[] };

/** Ids, checked in this order when more than one fits (see diagnoseConvert). */
export const UNIT_CONVERT_MISTAKES = [
	'unit-convert:wrong-direction',
	'unit-convert:forgot-remainder',
	'unit-convert:missing-zero',
	'unit-convert:wrong-factor',
	'unit-convert:unknown'
] as const;
export type UnitConvertMistake = (typeof UNIT_CONVERT_MISTAKES)[number];

const FACTORS: readonly ConvertFactor[] = [10, 100, 1000];

export function answerOfConvert(p: UnitConvertProblem): number {
	switch (p.type) {
		case 'convert': {
			const f = factorBetween(p.from, p.to);
			return directionOf(p.from, p.to) === 'mul' ? p.value * f : p.value / f;
		}
		case 'mixed':
			return p.major * factorBetween(p.from, p.to) + p.remainder;
		case 'factor': {
			const op = directionOf(p.from, p.to);
			const factor = factorBetween(p.from, p.to);
			return p.options.findIndex((o) => o.op === op && o.factor === factor);
		}
	}
}

export const isCorrectConvert = (p: UnitConvertProblem, answer: number): boolean => answer === answerOfConvert(p);

/** True when `answer` drops placeholder zero(s) between `major` and `remainder` or drops a trailing zero. */
function isMissingZeroOnMixed(p: Extract<UnitConvertProblem, { type: 'mixed' }>, answer: number, correct: number): boolean {
	if (answer <= 0 || answer >= correct) return false;
	const factor = factorBetween(p.from, p.to);
	const expectedDigits = String(factor).length - 1;
	const remDigits = String(p.remainder).length;
	if (remDigits < expectedDigits) {
		if (answer === Number(`${p.major}${p.remainder}`)) return true;
		if (factor === 1000 && remDigits === 1 && answer === p.major * 100 + p.remainder) return true;
	}
	return correct % 10 === 0 && answer === correct / 10;
}

export function diagnoseConvert(p: UnitConvertProblem, answer: number): UnitConvertMistake {
	const correct = answerOfConvert(p);
	if (p.type === 'factor') {
		const chosen = p.options[answer];
		if (!chosen) return 'unit-convert:unknown';
		return chosen.op !== directionOf(p.from, p.to) ? 'unit-convert:wrong-direction' : 'unit-convert:wrong-factor';
	}
	const f = factorBetween(p.from, p.to);
	if (p.type === 'mixed') {
		if (answer === p.major * f) return 'unit-convert:forgot-remainder';
		if (isMissingZeroOnMixed(p, answer, correct)) return 'unit-convert:missing-zero';
		for (const other of FACTORS) {
			if (other !== f && answer === p.major * other + p.remainder) return 'unit-convert:wrong-factor';
		}
		return 'unit-convert:unknown';
	}
	const op = directionOf(p.from, p.to);
	if (answer > 0) {
		if (op === 'div') {
			if (FACTORS.some((other) => answer === p.value * other)) return 'unit-convert:wrong-direction';
			if (FACTORS.some((other) => other !== f && p.value % other === 0 && answer === p.value / other)) return 'unit-convert:wrong-factor';
		} else {
			if (FACTORS.some((other) => p.value >= other && p.value % other === 0 && answer === p.value / other)) return 'unit-convert:wrong-direction';
			if (FACTORS.some((other) => other !== f && answer === p.value * other)) return 'unit-convert:wrong-factor';
		}
	}
	return 'unit-convert:unknown';
}

/** Formats a factor choice with true multiplication / colon division signs (ADR 0001). */
export const formatFactor = (c: FactorChoice) => `${c.op === 'mul' ? '×' : ':'}${c.factor}`;

/** Spoken label for a factor choice, safe for aria-label and TTS. */
export const factorSpoken = (c: FactorChoice) => `${c.op === 'mul' ? 'multiplicar por' : 'dividir entre'} ${c.factor}`;

/** Deterministic shuffle using `r`. */
function shuffle<T>(r: () => number, xs: readonly T[]): T[] {
	const out = [...xs];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

/**
 * Generates a direct whole-number conversion problem.
 * When `big` is true and multiplying by 1000, uses 10..15 so the result exercises 5-digit RAE formatting.
 */
export function generateConvert(seed: number, from: MetricUnit, to: MetricUnit, big = false): Extract<UnitConvertProblem, { type: 'convert' }> {
	const r = rng(seed);
	const f = factorBetween(from, to);
	const op = directionOf(from, to);
	let value: number;
	if (op === 'mul') {
		if (f === 1000) value = big ? between(r, 10, 15) : between(r, 1, 9);
		else if (f === 100) value = big ? between(r, 11, 19) : between(r, 2, 9);
		else value = big ? between(r, 12, 35) : between(r, 2, 12);
	} else {
		const base = f === 1000 ? (big ? between(r, 10, 15) : between(r, 1, 9)) : f === 100 ? (big ? between(r, 10, 15) : between(r, 2, 9)) : between(r, 2, 20);
		value = base * f;
	}
	return { type: 'convert', value, from, to };
}

/**
 * Generates a mixed/complex -> simple conversion problem with 0 < remainder < factor.
 * When `smallRemainder` is true and factor >= 100, picks a remainder needing a placeholder zero.
 */
export function generateMixed(seed: number, from: MetricUnit, to: MetricUnit, smallRemainder = false): Extract<UnitConvertProblem, { type: 'mixed' }> {
	const r = rng(seed);
	const f = factorBetween(from, to);
	if (directionOf(from, to) !== 'mul') throw new Error(`Mixed conversion must go from larger to smaller: ${from} -> ${to}`);
	const major = f === 1000 ? between(r, 1, 9) : f === 100 ? between(r, 1, 9) : between(r, 1, 15);
	let remainder: number;
	if (f === 10) {
		remainder = between(r, 1, 9);
	} else if (f === 100) {
		remainder = smallRemainder ? between(r, 1, 9) : pick(r, [15, 20, 25, 30, 35, 40, 45, 50, 60, 65, 75, 80, 85]);
	} else {
		remainder = smallRemainder ? pick(r, [5, 8, 20, 25, 50, 75, 80, 90]) : pick(r, [100, 150, 200, 250, 300, 350, 400, 450, 500, 600, 650, 750, 800]);
	}
	return { type: 'mixed', major, from, remainder, to };
}

/** Generates a 4-option factor/direction question with exactly one right choice and at least one wrong-direction choice. */
export function generateFactor(seed: number, from: MetricUnit, to: MetricUnit): Extract<UnitConvertProblem, { type: 'factor' }> {
	const r = rng(seed);
	const op = directionOf(from, to);
	const otherOp: ConvertOp = op === 'mul' ? 'div' : 'mul';
	const factor = factorBetween(from, to);
	const wrongFactors = FACTORS.filter((x) => x !== factor);
	const choices: FactorChoice[] = [
		{ op, factor },
		{ op: otherOp, factor },
		{ op, factor: wrongFactors[0] },
		{ op, factor: wrongFactors[1] }
	];
	return { type: 'factor', from, to, options: shuffle(r, choices) };
}
