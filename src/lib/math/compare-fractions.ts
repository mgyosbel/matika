import { encodeOrder, EQ, GT, LT, signOf, type Dir } from './compare';
import { FRACTION_DENS, type FractionDen, type FractionValue } from './fractions';
import { pick, rng } from './random';

export type CompareRule = 'same-den' | 'same-num' | 'equal';
export type OrderRule = 'same-den' | 'same-num';
export type PickAsk = 'bigger' | 'smaller';

/** Pick the larger or smaller of two fractions (no signs, warm-up). Answer: 0 for `a`, 1 for `b`. */
export type PickFractionProblem = {
	type: 'pick';
	a: FractionValue;
	b: FractionValue;
	rule: OrderRule;
	ask: PickAsk;
};

/** Compare two fractions using `<`, `=` or `>`. Answer: GT (0), LT (1) or EQ (2) from `compare.ts`. */
export type CompareFractionPairProblem = {
	type: 'compare';
	a: FractionValue;
	b: FractionValue;
	rule: CompareRule;
};

/** Order 3 distinct fractions from smallest to largest (`up`) or back (`down`). Answer: `encodeOrder`. */
export type OrderFractionProblem = {
	type: 'order';
	items: FractionValue[];
	rule: OrderRule;
	dir: Dir;
};

export type CompareFractionProblem = PickFractionProblem | CompareFractionPairProblem | OrderFractionProblem;

/** All Diagnosed mistake ids for the `compare-fractions` Activity (unique across Activities). */
export const COMPARE_FRACTIONS_MISTAKES = [
	'compare-fractions:bigger-denominator-bigger',
	'compare-fractions:sign-reversed',
	'compare-fractions:order-reversed',
	'compare-fractions:unknown'
] as const;

export type CompareFractionMistake = (typeof COMPARE_FRACTIONS_MISTAKES)[number];

/** Exact comparison via cross-multiplication: returns GT (0), LT (1) or EQ (2). */
export function compareFractions(a: FractionValue, b: FractionValue): number {
	return signOf(a.num * b.den, b.num * a.den);
}

/** Positions of `items` ordered from smallest to largest (`up`) or largest to smallest (`down`). */
export function sortedFractions(items: FractionValue[], dir: Dir): number[] {
	const up = items.map((_, i) => i).sort((i, j) => items[i].num * items[j].den - items[j].num * items[i].den);
	return dir === 'up' ? up : up.reverse();
}

export function answerOfCompareFraction(p: CompareFractionProblem): number {
	switch (p.type) {
		case 'pick': {
			const cmp = compareFractions(p.a, p.b);
			if (p.ask === 'bigger') return cmp === GT ? 0 : 1;
			return cmp === LT ? 0 : 1;
		}
		case 'compare':
			return compareFractions(p.a, p.b);
		case 'order':
			return encodeOrder(sortedFractions(p.items, p.dir));
	}
}

export function isCorrectCompareFraction(p: CompareFractionProblem, answer: number): boolean {
	return answer === answerOfCompareFraction(p);
}

export function diagnoseCompareFraction(p: CompareFractionProblem, answer: number): CompareFractionMistake {
	const right = answerOfCompareFraction(p);
	if (answer === right) return 'compare-fractions:unknown';

	switch (p.type) {
		case 'pick': {
			if (p.rule === 'same-num' && (answer === 0 || answer === 1)) {
				return 'compare-fractions:bigger-denominator-bigger';
			}
			return 'compare-fractions:unknown';
		}
		case 'compare': {
			if (right === EQ || answer === EQ) return 'compare-fractions:unknown';
			if (p.rule === 'same-num' && answer === signOf(p.a.den, p.b.den)) {
				return 'compare-fractions:bigger-denominator-bigger';
			}
			if (answer === GT || answer === LT) return 'compare-fractions:sign-reversed';
			return 'compare-fractions:unknown';
		}
		case 'order': {
			const reversed = encodeOrder(sortedFractions(p.items, p.dir === 'up' ? 'down' : 'up'));
			if (answer === reversed) {
				return p.rule === 'same-num' ? 'compare-fractions:bigger-denominator-bigger' : 'compare-fractions:order-reversed';
			}
			return 'compare-fractions:unknown';
		}
	}
}

function shuffle<T>(r: () => number, items: readonly T[]): T[] {
	const arr = [...items];
	for (let i = arr.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[arr[i], arr[j]] = [arr[j], arr[i]];
	}
	return arr;
}

function distinctValues<T>(r: () => number, pool: readonly T[], count: number): T[] {
	return shuffle(r, pool).slice(0, count);
}

function pairSameDen(r: () => number, dens: readonly FractionDen[]): [FractionValue, FractionValue] {
	const valid = dens.filter((d) => d >= 3);
	const den = pick(r, valid.length > 0 ? valid : dens);
	const [n1, n2] = distinctValues(
		r,
		Array.from({ length: den }, (_, i) => i + 1),
		2
	);
	return [
		{ num: n1, den },
		{ num: n2, den }
	];
}

function pairSameNum(r: () => number, dens: readonly FractionDen[], maxNum = 4): [FractionValue, FractionValue] {
	const sortedDens = [...dens].sort((x, y) => x - y);
	const possibleNums: number[] = [];
	for (let n = 1; n <= maxNum; n++) {
		if (sortedDens.filter((d) => d >= n).length >= 2) possibleNums.push(n);
	}
	const num = pick(r, possibleNums.length > 0 ? possibleNums : [1]);
	const [d1, d2] = distinctValues(
		r,
		sortedDens.filter((d) => d >= num),
		2
	);
	return [
		{ num, den: d1 },
		{ num, den: d2 }
	];
}

export function generatePickFraction(
	seed: number,
	opts: { rule?: OrderRule; ask?: PickAsk; dens?: readonly FractionDen[]; maxNum?: number } = {}
): PickFractionProblem {
	const r = rng(seed);
	const rule: OrderRule = opts.rule ?? (r() < 0.5 ? 'same-den' : 'same-num');
	const ask: PickAsk = opts.ask ?? (r() < 0.5 ? 'bigger' : 'smaller');
	const dens = opts.dens ?? FRACTION_DENS;
	const [a, b] = rule === 'same-den' ? pairSameDen(r, dens) : pairSameNum(r, dens, opts.maxNum);
	return { type: 'pick', a, b, rule, ask };
}

export function generateCompareFraction(
	seed: number,
	opts: { rule?: CompareRule; dens?: readonly FractionDen[]; maxNum?: number; allowWholeEqual?: boolean } = {}
): CompareFractionPairProblem {
	const r = rng(seed);
	const dens = opts.dens ?? FRACTION_DENS;
	const rule: CompareRule = opts.rule ?? pick(r, ['same-den', 'same-num', 'equal'] as const);

	if (rule === 'same-den') {
		const [a, b] = pairSameDen(r, dens);
		return { type: 'compare', a, b, rule };
	}
	if (rule === 'same-num') {
		const [a, b] = pairSameNum(r, dens, opts.maxNum);
		return { type: 'compare', a, b, rule };
	}
	// equal: either two whole fractions (e.g. 3/3 = 5/5) or identical fraction (2/5 = 2/5)
	const allowWhole = opts.allowWholeEqual ?? true;
	if (allowWhole && r() < 0.5 && dens.length >= 2) {
		const [d1, d2] = distinctValues(r, dens, 2);
		return { type: 'compare', a: { num: d1, den: d1 }, b: { num: d2, den: d2 }, rule: 'equal' };
	}
	const den = pick(r, dens);
	const num = 1 + Math.floor(r() * den);
	return { type: 'compare', a: { num, den }, b: { num, den }, rule: 'equal' };
}

export function generateOrderFraction(
	seed: number,
	opts: { rule?: OrderRule; dir?: Dir; dens?: readonly FractionDen[]; maxNum?: number } = {}
): OrderFractionProblem {
	const r = rng(seed);
	const rule: OrderRule = opts.rule ?? (r() < 0.5 ? 'same-den' : 'same-num');
	const dir: Dir = opts.dir ?? (r() < 0.5 ? 'up' : 'down');
	const dens = opts.dens ?? FRACTION_DENS;

	for (;;) {
		let items: FractionValue[];
		if (rule === 'same-den') {
			const valid = dens.filter((d) => d >= 4);
			const den = pick(r, valid.length > 0 ? valid : dens.filter((d) => d >= 3));
			const nums = distinctValues(
				r,
				Array.from({ length: den }, (_, i) => i + 1),
				3
			);
			items = nums.map((num) => ({ num, den }));
		} else {
			const maxNum = opts.maxNum ?? 4;
			const possibleNums: number[] = [];
			for (let n = 1; n <= maxNum; n++) {
				if (dens.filter((d) => d >= n).length >= 3) possibleNums.push(n);
			}
			const num = pick(r, possibleNums.length > 0 ? possibleNums : [1]);
			const ds = distinctValues(
				r,
				dens.filter((d) => d >= num),
				3
			);
			items = ds.map((den) => ({ num, den }));
		}

		const order = sortedFractions(items, dir);
		const alreadySorted = order.every((i, k) => i === k) || order.every((i, k) => i === 2 - k);
		if (!alreadySorted) return { type: 'order', items, rule, dir };
	}
}
