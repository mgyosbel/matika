import type { IconId } from '$lib/widgets/icons';
import { between, pick, rng } from './random';

/** Denominators taught in F4 (exact division, linking F2 and X5). */
export const FRACTION_OF_DENS = [2, 3, 4, 5, 6, 8, 10] as const;
export type FractionOfDen = (typeof FRACTION_OF_DENS)[number];

/** All Diagnosed mistake ids for the `fraction-of` Activity (unique across Activities). */
export const FRACTION_OF_MISTAKES = [
	'fraction-of:forgot-multiply',
	'fraction-of:used-numerator',
	'fraction-of:multiplied-denominator',
	'fraction-of:off-by-one',
	'fraction-of:unknown'
] as const;
export type FractionOfMistake = (typeof FRACTION_OF_MISTAKES)[number];

/** Familiar Spanish word-problem context for F4. */
export type ContextNoun = { icon: IconId; one: string; many: string; fem: boolean };

export const CONTEXTS = {
	cromo: { icon: 'cromo', one: 'cromo', many: 'cromos', fem: false },
	canica: { icon: 'canica', one: 'canica', many: 'canicas', fem: true },
	libro: { icon: 'libro', one: 'libro', many: 'libros', fem: false },
	galleta: { icon: 'galleta', one: 'galleta', many: 'galletas', fem: true },
	euro: { icon: 'moneda', one: 'euro', many: 'euros', fem: false }
} satisfies Record<string, ContextNoun>;
export type FractionContext = keyof typeof CONTEXTS;
export const CONTEXT_IDS = Object.keys(CONTEXTS) as FractionContext[];

const NAMES = ['Marta', 'Leo', 'Sara', 'Hugo', 'Inés', 'Nora'] as const;
export type StoryName = (typeof NAMES)[number];

/** Spain colon division notation (ADR 0001): never `÷`. */
export const divText = (a: number, b: number): string => `${a} : ${b}`;

export type UnitFractionOfProblem = {
	type: 'unit';
	num: 1;
	den: number;
	total: number;
};

export type NonUnitFractionOfProblem = {
	type: 'non-unit';
	num: number;
	den: number;
	total: number;
};

export type WordFractionOfProblem = {
	type: 'word';
	num: number;
	den: number;
	total: number;
	context: FractionContext;
	name: StoryName;
};

export type FractionOfProblem = UnitFractionOfProblem | NonUnitFractionOfProblem | WordFractionOfProblem;

/** Exact result of `num/den` of `total`. Always a whole number because `total % den === 0`. */
export function answerOfFractionOf(p: Pick<FractionOfProblem, 'num' | 'den' | 'total'>): number {
	return (p.total / p.den) * p.num;
}

export function isCorrectFractionOf(p: FractionOfProblem, answer: number): boolean {
	return answer === answerOfFractionOf(p);
}

/**
 * Diagnoses a wrong whole-number answer for a fraction-of-a-quantity problem.
 * Precedence: forgot-multiply → used-numerator → multiplied-denominator → off-by-one → unknown.
 */
export function diagnoseFractionOf(p: FractionOfProblem, answer: number): FractionOfMistake {
	const perGroup = p.total / p.den;
	const expected = perGroup * p.num;

	if (p.num > 1 && answer === perGroup) return 'fraction-of:forgot-multiply';
	if (p.total % p.num === 0 && answer === p.total / p.num) return 'fraction-of:used-numerator';
	if (answer === p.total * p.den) return 'fraction-of:multiplied-denominator';
	if (Math.abs(answer - expected) === 1) return 'fraction-of:off-by-one';
	return 'fraction-of:unknown';
}

export type GenerateOpts = {
	dens?: readonly FractionOfDen[];
	maxTotal?: number;
	minPerGroup?: number;
	maxPerGroup?: number;
};

function pickExact(r: () => number, dens: readonly FractionOfDen[], minPerGroup = 2, maxPerGroup = 10, maxTotal = 60): { den: FractionOfDen; total: number } {
	const valid = dens.filter((d) => d * minPerGroup <= maxTotal);
	const den = pick(r, valid.length > 0 ? valid : dens);
	const hi = Math.max(minPerGroup, Math.min(maxPerGroup, Math.floor(maxTotal / den)));
	const perGroup = between(r, minPerGroup, hi);
	return { den, total: den * perGroup };
}

export function generateUnit(seed: number, opts: GenerateOpts = {}): UnitFractionOfProblem {
	const r = rng(seed);
	const { den, total } = pickExact(r, opts.dens ?? FRACTION_OF_DENS, opts.minPerGroup ?? 2, opts.maxPerGroup ?? 10, opts.maxTotal ?? 60);
	return { type: 'unit', num: 1, den, total };
}

export function generateNonUnit(seed: number, opts: GenerateOpts = {}): NonUnitFractionOfProblem {
	const r = rng(seed);
	const nonUnitDens = (opts.dens ?? FRACTION_OF_DENS).filter((d) => d >= 3);
	const { den, total } = pickExact(r, nonUnitDens.length > 0 ? nonUnitDens : [3, 4, 5], opts.minPerGroup ?? 2, opts.maxPerGroup ?? 9, opts.maxTotal ?? 60);
	const num = between(r, 2, den - 1);
	return { type: 'non-unit', num, den, total };
}

export function generateWord(seed: number, opts: GenerateOpts & { context?: FractionContext; kind?: 'unit' | 'non-unit' } = {}): WordFractionOfProblem {
	const r = rng(seed);
	const kind = opts.kind ?? (r() < 0.35 ? 'unit' : 'non-unit');
	const rawDens = opts.dens ?? FRACTION_OF_DENS;
	const dens = kind === 'non-unit' ? rawDens.filter((d) => d >= 3) : rawDens;
	const { den, total } = pickExact(r, dens.length > 0 ? dens : [3, 4, 5], opts.minPerGroup ?? 2, opts.maxPerGroup ?? 9, opts.maxTotal ?? 60);
	const num = kind === 'unit' ? 1 : between(r, 2, den - 1);
	const context = opts.context ?? pick(r, CONTEXT_IDS);
	const name = pick(r, NAMES);
	return { type: 'word', num, den, total, context, name };
}
