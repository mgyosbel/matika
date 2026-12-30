import { formatNumber } from './format';
import { between, pick, rng } from './random';

/** Surface area units taught in M12 (whole-number conversions only). */
export type SurfaceUnit = 'km2' | 'ha' | 'm2' | 'cm2';
export type SurfaceOp = 'mul' | 'div';
export type SurfaceFactor = 100 | 10_000 | 1_000_000;
export type SurfaceWordContext = 'patio' | 'huerto' | 'parque' | 'finca' | 'cartulina' | 'campo';

type UnitMeta = {
	/** Size in cm² (smallest taught unit). 1 km² = 10 000 000 000 cm². */
	base: number;
	symbol: string;
	singular: string;
	plural: string;
};

export const SURFACE_META: Record<SurfaceUnit, UnitMeta> = {
	km2: { base: 10_000_000_000, symbol: 'km²', singular: 'kilómetro cuadrado', plural: 'kilómetros cuadrados' },
	ha: { base: 100_000_000, symbol: 'ha', singular: 'hectárea', plural: 'hectáreas' },
	m2: { base: 10_000, symbol: 'm²', singular: 'metro cuadrado', plural: 'metros cuadrados' },
	cm2: { base: 1, symbol: 'cm²', singular: 'centímetro cuadrado', plural: 'centímetros cuadrados' }
};

/** Ordered from largest to smallest on the unit ladder. */
export const SURFACE_UNITS: readonly SurfaceUnit[] = ['km2', 'ha', 'm2', 'cm2'];

export const unitSymbol = (unit: SurfaceUnit): string => SURFACE_META[unit].symbol;
export const unitPlural = (unit: SurfaceUnit): string => SURFACE_META[unit].plural;
export const unitSingular = (unit: SurfaceUnit): string => SURFACE_META[unit].singular;

/** Display quantity in Spain notation: no-break space before unit, real superscript ², narrow space from 5 digits. */
export const qty = (n: number, unit: SurfaceUnit): string => `${formatNumber(n)}\u00a0${SURFACE_META[unit].symbol}`;

/** Full Spanish words with singular/plural agreement and RAE number formatting. */
export const qtyWords = (n: number, unit: SurfaceUnit): string => `${formatNumber(n)} ${n === 1 ? SURFACE_META[unit].singular : SURFACE_META[unit].plural}`;

/** Full Spanish words without narrow no-break space, for TTS and aria-label. */
export const qtySpoken = (n: number, unit: SurfaceUnit): string => `${n} ${n === 1 ? SURFACE_META[unit].singular : SURFACE_META[unit].plural}`;

/** Exact power-of-100 factor between two surface units. */
export function factorBetween(from: SurfaceUnit, to: SurfaceUnit): SurfaceFactor {
	if (from === to) throw new Error(`Invalid conversion pair: ${from} -> ${to}`);
	const a = SURFACE_META[from].base;
	const b = SURFACE_META[to].base;
	const ratio = a > b ? a / b : b / a;
	if (ratio !== 100 && ratio !== 10_000 && ratio !== 1_000_000) {
		throw new Error(`Unsupported factor ${ratio} for ${from} -> ${to}`);
	}
	return ratio;
}

/** 'mul' when going down the ladder (larger unit to smaller), 'div' when going up. */
export const directionOf = (from: SurfaceUnit, to: SurfaceUnit): SurfaceOp => (SURFACE_META[from].base > SURFACE_META[to].base ? 'mul' : 'div');

export type SurfaceFactorChoice = { op: SurfaceOp; factor: number };

export const formatFactor = (c: SurfaceFactorChoice): string => `${c.op === 'mul' ? '×' : ':'}\u00a0${formatNumber(c.factor)}`;

export const factorSpoken = (c: SurfaceFactorChoice): string => `${c.op === 'mul' ? 'multiplicar por' : 'dividir entre'} ${c.factor}`;

export type SurfaceProblem =
	| { type: 'convert'; value: number; from: SurfaceUnit; to: SurfaceUnit }
	| { type: 'factor'; from: SurfaceUnit; to: SurfaceUnit; options: SurfaceFactorChoice[] }
	| { type: 'word'; value: number; from: SurfaceUnit; to: SurfaceUnit; context: SurfaceWordContext };

export const SURFACE_MISTAKES = ['surface:linear-factor', 'surface:wrong-direction', 'surface:wrong-factor', 'surface:unknown'] as const;
export type SurfaceMistake = (typeof SURFACE_MISTAKES)[number];

export function answerOfSurface(p: SurfaceProblem): number {
	if (p.type === 'factor') {
		const op = directionOf(p.from, p.to);
		const factor = factorBetween(p.from, p.to);
		return p.options.findIndex((o) => o.op === op && o.factor === factor);
	}
	const f = factorBetween(p.from, p.to);
	return directionOf(p.from, p.to) === 'mul' ? p.value * f : p.value / f;
}

export const isCorrectSurface = (p: SurfaceProblem, answer: number): boolean => answer === answerOfSurface(p);

/** The linear (1D) counterpart factor a student might mistakenly use instead of the squared factor. */
function linearFactorOf(factor: SurfaceFactor): number {
	if (factor === 100) return 10;
	if (factor === 10_000) return 100;
	return 1_000;
}

export function diagnoseSurface(p: SurfaceProblem, answer: number): SurfaceMistake {
	if (p.type === 'factor') {
		const chosen = p.options[answer];
		if (!chosen) return 'surface:unknown';
		const op = directionOf(p.from, p.to);
		const factor = factorBetween(p.from, p.to);
		if (chosen.op === op && chosen.factor === linearFactorOf(factor)) return 'surface:linear-factor';
		if (chosen.op !== op) return 'surface:wrong-direction';
		if (chosen.factor !== factor) return 'surface:wrong-factor';
		return 'surface:unknown';
	}

	const op = directionOf(p.from, p.to);
	const factor = factorBetween(p.from, p.to);
	const lin = linearFactorOf(factor);
	const linAns = op === 'mul' ? p.value * lin : p.value / lin;
	if (answer === linAns) return 'surface:linear-factor';

	const revAns = op === 'mul' ? p.value / factor : p.value * factor;
	if (answer === revAns) return 'surface:wrong-direction';

	const wrongFactors = [10, 100, 1_000, 10_000, 100_000, 1_000_000].filter((f) => f !== factor && f !== lin);
	for (const wf of wrongFactors) {
		const wfAns = op === 'mul' ? p.value * wf : p.value / wf;
		if (answer === wfAns) return 'surface:wrong-factor';
	}

	return 'surface:unknown';
}

const CONTEXTS: readonly SurfaceWordContext[] = ['patio', 'huerto', 'parque', 'finca', 'cartulina', 'campo'];

export function generateSurfaceConvert(seed: number, from: SurfaceUnit, to: SurfaceUnit): Extract<SurfaceProblem, { type: 'convert' }> {
	const r = rng(seed);
	const op = directionOf(from, to);
	const factor = factorBetween(from, to);
	if (op === 'mul') {
		const value = between(r, 1, factor === 1_000_000 ? 5 : 9);
		return { type: 'convert', value, from, to };
	}
	const quotient = between(r, 1, 9);
	return { type: 'convert', value: quotient * factor, from, to };
}

export function generateSurfaceWord(seed: number, from: SurfaceUnit, to: SurfaceUnit): Extract<SurfaceProblem, { type: 'word' }> {
	const r = rng(seed);
	const base = generateSurfaceConvert(seed, from, to);
	return { type: 'word', value: base.value, from, to, context: pick(r, CONTEXTS) };
}

export function generateSurfaceFactor(seed: number, from: SurfaceUnit, to: SurfaceUnit): Extract<SurfaceProblem, { type: 'factor' }> {
	const r = rng(seed);
	const op = directionOf(from, to);
	const factor = factorBetween(from, to);
	const opp: SurfaceOp = op === 'mul' ? 'div' : 'mul';
	const lin = linearFactorOf(factor);
	const raw: SurfaceFactorChoice[] = [
		{ op, factor },
		{ op, factor: lin },
		{ op: opp, factor },
		{ op: opp, factor: lin }
	];
	// Fisher-Yates deterministic shuffle
	for (let i = raw.length - 1; i > 0; i--) {
		const j = between(r, 0, i);
		[raw[i], raw[j]] = [raw[j], raw[i]];
	}
	return { type: 'factor', from, to, options: raw };
}
