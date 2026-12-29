import type { FractionValue } from './fractions';
import { pick, rng } from './random';

/** All Diagnosed mistake ids for the `equivalent-fractions` Activity (unique across Activities). */
export const EQUIVALENT_FRACTIONS_MISTAKES = [
	'equivalent-fractions:added-instead',
	'equivalent-fractions:only-one-term',
	'equivalent-fractions:not-simplified',
	'equivalent-fractions:unknown'
] as const;
export type EquivalentFractionMistake = (typeof EQUIVALENT_FRACTIONS_MISTAKES)[number];

/** Stored JSON answer: an option index / missing term (`number`) or a fraction (`{ num, den }`). */
export type EquivalentFractionAnswer = number | FractionValue;

/** Pick which option fraction is equivalent to `target` (aligned Rough.js bars). */
export type VisualPickProblem = {
	type: 'visual-pick';
	target: FractionValue;
	options: FractionValue[];
	right: number;
};

/** Find the missing numerator or denominator of an equivalent fraction (`×k` or `:k`). */
export type MissingTermProblem = {
	type: 'missing-term';
	base: FractionValue;
	op: 'mul' | 'div';
	factor: number;
	missing: 'num' | 'den';
	target: FractionValue;
};

/** Simplify `fraction` to its irreducible form (fracción irreducible). */
export type SimplifyProblem = {
	type: 'simplify';
	fraction: FractionValue;
};

export type EquivalentFractionProblem = VisualPickProblem | MissingTermProblem | SimplifyProblem;

/** Greatest common divisor of two positive integers (Euclidean algorithm). */
export function gcd(a: number, b: number): number {
	let x = Math.abs(Math.trunc(a));
	let y = Math.abs(Math.trunc(b));
	while (y !== 0) {
		const t = x % y;
		x = y;
		y = t;
	}
	return x || 1;
}

/** Reduce a fraction to its irreducible form. */
export function simplify(f: FractionValue): FractionValue {
	const d = gcd(f.num, f.den);
	return { num: f.num / d, den: f.den / d };
}

/** True when numerator and denominator share no common divisor greater than 1. */
export const isSimplified = (f: FractionValue): boolean => gcd(f.num, f.den) === 1;

/** Cross-product equivalence check for positive denominators. */
export const areEquivalent = (a: FractionValue, b: FractionValue): boolean => a.den > 0 && b.den > 0 && a.num * b.den === b.num * a.den;

export const isFractionValue = (v: unknown): v is FractionValue =>
	typeof v === 'object' &&
	v !== null &&
	'num' in v &&
	'den' in v &&
	typeof (v as FractionValue).num === 'number' &&
	typeof (v as FractionValue).den === 'number';

export function answerOfEquivalent(p: EquivalentFractionProblem): EquivalentFractionAnswer {
	switch (p.type) {
		case 'visual-pick':
			return p.right;
		case 'missing-term':
			return p.missing === 'num' ? p.target.num : p.target.den;
		case 'simplify':
			return simplify(p.fraction);
	}
}

export function isCorrectEquivalent(p: EquivalentFractionProblem, answer: EquivalentFractionAnswer): boolean {
	switch (p.type) {
		case 'visual-pick':
			return typeof answer === 'number' && answer === p.right;
		case 'missing-term':
			return typeof answer === 'number' && answer === answerOfEquivalent(p);
		case 'simplify': {
			if (!isFractionValue(answer) || answer.den <= 0 || answer.num <= 0) return false;
			const irr = simplify(p.fraction);
			return answer.num === irr.num && answer.den === irr.den;
		}
	}
}

export function diagnoseEquivalent(p: EquivalentFractionProblem, answer: EquivalentFractionAnswer): EquivalentFractionMistake {
	switch (p.type) {
		case 'visual-pick': {
			if (typeof answer !== 'number' || answer < 0 || answer >= p.options.length) {
				return 'equivalent-fractions:unknown';
			}
			const picked = p.options[answer];
			if (picked.num === p.target.num || picked.den === p.target.den) {
				return 'equivalent-fractions:only-one-term';
			}
			if (picked.num - p.target.num === picked.den - p.target.den && picked.num !== p.target.num) {
				return 'equivalent-fractions:added-instead';
			}
			return 'equivalent-fractions:unknown';
		}
		case 'missing-term': {
			if (typeof answer !== 'number') return 'equivalent-fractions:unknown';
			const baseKnown = p.missing === 'num' ? p.base.den : p.base.num;
			const targetKnown = p.missing === 'num' ? p.target.den : p.target.num;
			const baseUnknown = p.missing === 'num' ? p.base.num : p.base.den;
			const diff = targetKnown - baseKnown;
			if (answer === baseUnknown + diff) return 'equivalent-fractions:added-instead';
			if (answer === baseUnknown) return 'equivalent-fractions:only-one-term';
			return 'equivalent-fractions:unknown';
		}
		case 'simplify': {
			if (!isFractionValue(answer) || answer.den <= 0 || answer.num <= 0) {
				return 'equivalent-fractions:unknown';
			}
			if (areEquivalent(answer, p.fraction) && !isSimplified(answer)) {
				return 'equivalent-fractions:not-simplified';
			}
			if ((answer.num === p.fraction.num && answer.den < p.fraction.den) || (answer.den === p.fraction.den && answer.num < p.fraction.num)) {
				return 'equivalent-fractions:only-one-term';
			}
			return 'equivalent-fractions:unknown';
		}
	}
}

const VISUAL_POOL: Array<{ target: FractionValue; equiv: FractionValue; added: FractionValue; oneTerm: FractionValue }> = [
	{ target: { num: 1, den: 2 }, equiv: { num: 2, den: 4 }, added: { num: 2, den: 3 }, oneTerm: { num: 2, den: 2 } },
	{ target: { num: 1, den: 2 }, equiv: { num: 3, den: 6 }, added: { num: 3, den: 4 }, oneTerm: { num: 3, den: 2 } },
	{ target: { num: 1, den: 2 }, equiv: { num: 4, den: 8 }, added: { num: 3, den: 4 }, oneTerm: { num: 1, den: 8 } },
	{ target: { num: 1, den: 3 }, equiv: { num: 2, den: 6 }, added: { num: 2, den: 4 }, oneTerm: { num: 2, den: 3 } },
	{ target: { num: 2, den: 3 }, equiv: { num: 4, den: 6 }, added: { num: 3, den: 4 }, oneTerm: { num: 2, den: 6 } },
	{ target: { num: 1, den: 4 }, equiv: { num: 2, den: 8 }, added: { num: 2, den: 5 }, oneTerm: { num: 2, den: 4 } },
	{ target: { num: 3, den: 4 }, equiv: { num: 6, den: 8 }, added: { num: 4, den: 5 }, oneTerm: { num: 3, den: 8 } },
	{ target: { num: 2, den: 5 }, equiv: { num: 4, den: 10 }, added: { num: 3, den: 6 }, oneTerm: { num: 2, den: 10 } }
];

export function visualPickProblem(seed: number): VisualPickProblem {
	const r = rng(seed);
	const item = pick(r, VISUAL_POOL);
	const raw = [item.equiv, item.added, item.oneTerm];
	const shift = Math.floor(r() * 3);
	const options = [raw[shift % 3], raw[(shift + 1) % 3], raw[(shift + 2) % 3]];
	const right = options.findIndex((o) => o.num === item.equiv.num && o.den === item.equiv.den);
	return { type: 'visual-pick', target: item.target, options, right };
}

const MISSING_POOL: Array<{ simple: FractionValue; factor: number }> = [
	{ simple: { num: 1, den: 2 }, factor: 2 },
	{ simple: { num: 1, den: 2 }, factor: 3 },
	{ simple: { num: 1, den: 2 }, factor: 4 },
	{ simple: { num: 1, den: 3 }, factor: 2 },
	{ simple: { num: 1, den: 3 }, factor: 3 },
	{ simple: { num: 2, den: 3 }, factor: 2 },
	{ simple: { num: 2, den: 3 }, factor: 3 },
	{ simple: { num: 1, den: 4 }, factor: 2 },
	{ simple: { num: 3, den: 4 }, factor: 2 },
	{ simple: { num: 2, den: 5 }, factor: 2 },
	{ simple: { num: 3, den: 5 }, factor: 2 }
];

export function missingTermProblem(seed: number, opts: { op?: 'mul' | 'div'; missing?: 'num' | 'den' } = {}): MissingTermProblem {
	const r = rng(seed);
	const item = pick(r, MISSING_POOL);
	const op = opts.op ?? (r() < 0.5 ? 'mul' : 'div');
	const missing = opts.missing ?? (r() < 0.5 ? 'num' : 'den');
	const scaled = { num: item.simple.num * item.factor, den: item.simple.den * item.factor };
	return op === 'mul'
		? { type: 'missing-term', base: item.simple, op, factor: item.factor, missing, target: scaled }
		: { type: 'missing-term', base: scaled, op, factor: item.factor, missing, target: item.simple };
}

const SIMPLIFY_POOL: FractionValue[] = [
	{ num: 2, den: 4 },
	{ num: 3, den: 6 },
	{ num: 4, den: 8 },
	{ num: 2, den: 6 },
	{ num: 4, den: 6 },
	{ num: 3, den: 9 },
	{ num: 6, den: 9 },
	{ num: 2, den: 8 },
	{ num: 6, den: 8 },
	{ num: 4, den: 10 },
	{ num: 6, den: 10 },
	{ num: 8, den: 10 }
];

export function simplifyProblem(seed: number): SimplifyProblem {
	const r = rng(seed);
	return { type: 'simplify', fraction: pick(r, SIMPLIFY_POOL) };
}
