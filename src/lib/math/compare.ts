import { between, rng } from './random';

/** Comparing and ordering numbers to 99 (N3). */

export type Dir = 'up' | 'down';

export type CompareProblem =
	/**
	 * a ? b. With `signs` the Learner picks > < =; without, they pick the larger number
	 * (a is GT, b is LT) and a and b are never equal.
	 */
	| { type: 'compare'; a: number; b: number; show: 'blocks' | 'digits'; signs: boolean }
	/** Tap the items from smallest to largest (up) or back (down); answered with encodeOrder. */
	| { type: 'order'; items: number[]; dir: Dir }
	/** A number line from `from` with 11 ticks `step` apart: which number is at tick `at`? */
	| { type: 'line'; from: number; step: 1 | 10; at: number }
	/** The number just before or after n. */
	| { type: 'neighbour'; n: number; dir: 'before' | 'after' }
	/** The number between a and a + 2. */
	| { type: 'between'; a: number };

const tensOf = (n: number) => Math.floor(n / 10);

/** Where a number line of 10 ones starts so it shows lo to hi (at most 10 apart): at a ten when it can. */
export const lineStart = (lo: number, hi: number) => (hi > tensOf(lo) * 10 + 10 ? hi - 10 : tensOf(lo) * 10);

/** Multiple-choice answers for compare problems, mapped to numbers. */
export const GT = 0;
export const LT = 1;
export const EQ = 2;

export const SIGNS = ['>', '<', '='];
export const SIGN_WORDS = ['mayor que', 'menor que', 'igual a'];

export const COMPARE_MISTAKES = [
	'compare:units-first',
	'compare:sign-reversed',
	'compare:order-reversed',
	'compare:one-tick-off',
	'compare:wrong-direction',
	'compare:unknown'
] as const;

export type CompareMistake = (typeof COMPARE_MISTAKES)[number];

export const signOf = (a: number, b: number) => (a > b ? GT : a < b ? LT : EQ);

/**
 * Item positions (0-based) tapped in order, as one number of 1-based digits: [2, 0, 1] → 312.
 * An order answer is these positions, not the numbers: decode it with decodeOrder before showing it.
 */
export const encodeOrder = (positions: number[]) => Number(positions.map((i) => i + 1).join(''));

/** The positions an order answer taps, or null when it is not a full order of `size` items. */
export function decodeOrder(answer: number, size: number): number[] | null {
	const digits = String(answer)
		.split('')
		.map((d) => Number(d) - 1);
	if (digits.length !== size || new Set(digits).size !== size || digits.some((i) => i < 0 || i >= size)) return null;
	return digits;
}

/** The positions of `items` from smallest to largest (up) or back (down). */
export function sorted(items: number[], dir: Dir): number[] {
	const up = items.map((_, i) => i).sort((i, j) => items[i] - items[j]);
	return dir === 'up' ? up : up.reverse();
}

export function answerOf(p: CompareProblem): number {
	switch (p.type) {
		case 'compare':
			return signOf(p.a, p.b);
		case 'order':
			return encodeOrder(sorted(p.items, p.dir));
		case 'line':
			return p.from + p.step * p.at;
		case 'neighbour':
			return p.dir === 'after' ? p.n + 1 : p.n - 1;
		case 'between':
			return p.a + 1;
	}
}

export function diagnoseCompare(p: CompareProblem, answer: number): CompareMistake {
	const c = answerOf(p);
	if (answer === c) return 'compare:unknown';
	switch (p.type) {
		case 'compare': {
			if (c === EQ || answer === EQ) return 'compare:unknown';
			if (tensOf(p.a) !== tensOf(p.b) && signOf(p.a % 10, p.b % 10) === answer) return 'compare:units-first';
			return p.signs ? 'compare:sign-reversed' : 'compare:unknown';
		}
		case 'order': {
			if (answer === encodeOrder(sorted(p.items, p.dir === 'up' ? 'down' : 'up'))) return 'compare:order-reversed';
			if (
				answer ===
				encodeOrder(
					sorted(
						p.items.map((x) => x % 10),
						p.dir
					)
				)
			)
				return 'compare:units-first';
			return 'compare:unknown';
		}
		case 'line':
			return Math.abs(answer - c) === p.step ? 'compare:one-tick-off' : 'compare:unknown';
		case 'neighbour':
			return answer === (p.dir === 'after' ? p.n - 1 : p.n + 1) ? 'compare:wrong-direction' : 'compare:unknown';
		case 'between':
			return 'compare:unknown';
	}
}

/** A two-digit number from lo to hi whose units digit is not 0. */
function twoDigit(r: () => number, lo: number, hi: number): number {
	for (;;) {
		const n = between(r, lo, hi);
		if (n % 10 !== 0) return n;
	}
}

/**
 * Two numbers to compare. `tens`: different tens; `units`: same tens, different units;
 * `trap`: different tens but the smaller has more units (29 vs 31); `equal`: the same number (signs only).
 */
export function generateCompare(
	seed: number,
	kind: 'tens' | 'units' | 'trap' | 'equal',
	show: 'blocks' | 'digits',
	signs: boolean
): Extract<CompareProblem, { type: 'compare' }> {
	const r = rng(seed);
	const swap = r() < 0.5;
	let [x, y] = [0, 0];
	if (kind === 'equal') x = y = twoDigit(r, 11, 99);
	else if (kind === 'units') {
		const t = between(r, 1, 9);
		const u = between(r, 1, 8);
		[x, y] = [t * 10 + u, t * 10 + between(r, u + 1, 9)];
	} else if (kind === 'trap') {
		const t = between(r, 1, 8);
		const u = between(r, 2, 9);
		[x, y] = [t * 10 + u, between(r, t + 1, Math.min(9, t + 2)) * 10 + between(r, 1, u - 1)];
	} else {
		const t = between(r, 1, 8);
		[x, y] = [t * 10 + between(r, 1, 9), between(r, t + 1, 9) * 10 + between(r, 1, 9)];
	}
	const [a, b] = swap ? [y, x] : [x, y];
	return { type: 'compare', a, b, show, signs: kind === 'equal' ? true : signs };
}

/**
 * `size` distinct numbers 11–99 with distinct units digits, not already in either order, where ordering by
 * the units gives yet another order (so that slip can be told apart).
 */
export function generateOrder(seed: number, size: number, dir: Dir): Extract<CompareProblem, { type: 'order' }> {
	const r = rng(seed);
	for (;;) {
		const items: number[] = [];
		while (items.length < size) {
			const n = twoDigit(r, 11, 99);
			if (!items.some((x) => x % 10 === n % 10)) items.push(n);
		}
		const order = sorted(items, dir);
		const inPlace = order.every((i, k) => i === k) || order.every((i, k) => i === size - 1 - k);
		const byUnits = encodeOrder(
			sorted(
				items.map((x) => x % 10),
				dir
			)
		);
		if (!inPlace && byUnits !== encodeOrder(order) && byUnits !== encodeOrder([...order].reverse())) return { type: 'order', items, dir };
	}
}

/** A number line: by ones within a ten (40…50) or by tens from 0 to 100; the hole is an inner tick. */
export function generateLine(seed: number, step: 1 | 10): Extract<CompareProblem, { type: 'line' }> {
	const r = rng(seed);
	return { type: 'line', from: step === 1 ? between(r, 1, 8) * 10 : 0, step, at: between(r, 1, 9) };
}

/** Just before or after; `crossing` makes it cross a ten (39 → 40, 40 → 39). */
export function generateNeighbour(seed: number, crossing = false): Extract<CompareProblem, { type: 'neighbour' }> {
	const r = rng(seed);
	const dir = r() < 0.5 ? 'after' : 'before';
	if (crossing) {
		const t = between(r, 2, 9);
		return { type: 'neighbour', dir, n: dir === 'after' ? t * 10 - 1 : t * 10 };
	}
	const n = between(r, 1, 8) * 10 + between(r, 2, 8);
	return { type: 'neighbour', dir, n };
}

export function generateBetween(seed: number): Extract<CompareProblem, { type: 'between' }> {
	return { type: 'between', a: between(rng(seed), 11, 97) };
}

/** The choices for a compare problem: the three signs, or the two numbers when picking the larger. */
export function compareOptions(p: Extract<CompareProblem, { type: 'compare' }>, words = false) {
	if (!p.signs)
		return [
			{ label: String(p.a), value: GT },
			{ label: String(p.b), value: LT }
		];
	return [GT, LT, EQ].map((v) => ({ label: words ? `${SIGNS[v]} ${SIGN_WORDS[v]}` : SIGNS[v], value: v }));
}
