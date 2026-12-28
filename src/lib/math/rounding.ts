import { between, rng } from './random';

/** Rounding to the nearest ten or hundred (to 999) and estimating sums and differences (N6). */

export type Place = 10 | 100;

/** Generators give up (and throw) after this many draws instead of looping forever. */
const MAX_TRIES = 10_000;

export type RoundProblem =
	/** Round n to the nearest ten or hundred. */
	| { type: 'round'; n: number; to: Place }
	/** Estimate a + b or a − b by rounding both numbers to `to` first. */
	| { type: 'estimate'; a: number; b: number; op: '+' | '-'; to: Place };

export const ROUND_MISTAKES = [
	'round:half-down',
	'round:wrong-side',
	'round:wrong-place',
	'round:exact',
	'round:estimate-rounding',
	'round:unknown'
] as const;

export type RoundMistake = (typeof ROUND_MISTAKES)[number];

/** The ten or hundred below and above n. */
export const neighbours = (n: number, to: Place): [number, number] => {
	const lo = Math.floor(n / to) * to;
	return [lo, lo + to];
};

/** The digit that decides the rounding: the units for a ten, the tens for a hundred. */
export const decider = (n: number, to: Place) => Math.floor((n % to) / (to / 10));

/** The nearest ten or hundred; a 5 in the deciding digit rounds up, as taught in Spain. */
export const roundTo = (n: number, to: Place) => neighbours(n, to)[decider(n, to) >= 5 ? 1 : 0];

const calc = (a: number, b: number, op: '+' | '-') => (op === '+' ? a + b : a - b);

export function answerOf(p: RoundProblem): number {
	return p.type === 'round' ? roundTo(p.n, p.to) : calc(roundTo(p.a, p.to), roundTo(p.b, p.to), p.op);
}

/** Estimates made with one or both numbers rounded to the wrong neighbour; never the right estimate. */
export function estimateAlternatives(p: Extract<RoundProblem, { type: 'estimate' }>): number[] {
	const out = new Set<number>();
	for (const x of neighbours(p.a, p.to)) for (const y of neighbours(p.b, p.to)) out.add(calc(x, y, p.op));
	out.delete(answerOf(p));
	return [...out];
}

export function diagnoseRound(p: RoundProblem, answer: number): RoundMistake {
	if (p.type === 'round') {
		const [lo, hi] = neighbours(p.n, p.to);
		const other = roundTo(p.n, p.to) === lo ? hi : lo;
		if (answer === other) return decider(p.n, p.to) === 5 ? 'round:half-down' : 'round:wrong-side';
		if (answer === roundTo(p.n, p.to === 10 ? 100 : 10)) return 'round:wrong-place';
		return 'round:unknown';
	}
	if (answer === calc(p.a, p.b, p.op)) return 'round:exact';
	if (estimateAlternatives(p).includes(answer)) return 'round:estimate-rounding';
	return 'round:unknown';
}

/** The two neighbours to choose from on a Guided rounding Step. */
export const roundOptions = (p: Extract<RoundProblem, { type: 'round' }>) =>
	neighbours(p.n, p.to).map((v) => ({ label: String(v), value: v }));

/**
 * A number to round. `half`: the deciding digit is 5. `trap` (hundreds only): the units digit
 * points the other way from the tens digit, so only the tens decide.
 */
export function generateRound(seed: number, to: Place, kind: 'any' | 'half' | 'trap' = 'any'): { type: 'round'; n: number; to: Place } {
	const r = rng(seed);
	for (let tries = 0; tries < MAX_TRIES; tries++) {
		const n = to === 10 ? between(r, 11, 994) : between(r, 101, 949);
		if (n % to === 0) continue;
		const d = decider(n, to);
		if (kind === 'half' && d !== 5) continue;
		if (kind === 'any' && d === 5) continue;
		if (kind === 'trap' && (to === 10 || n % 10 >= 5 === d >= 5)) continue;
		return { type: 'round', n, to };
	}
	throw new Error(`No ${kind} number to round to ${to} from seed ${seed}`);
}

/** Two numbers (two digits for tens, three for hundreds) whose estimate differs from the exact result; both are at least two tens or hundreds, so a difference is never tiny. */
export function generateEstimate(seed: number, op: '+' | '-', to: Place): { type: 'estimate'; a: number; b: number; op: '+' | '-'; to: Place } {
	const r = rng(seed);
	for (let tries = 0; tries < MAX_TRIES; tries++) {
		const [lo, hi] = to === 10 ? [11, 99] : [101, 949];
		const a = between(r, lo, hi);
		const b = between(r, lo, hi);
		if (a % to === 0 || b % to === 0) continue;
		const p = { type: 'estimate' as const, a, b, op, to };
		const exact = calc(a, b, op);
		const est = answerOf(p);
		if (exact < 2 * to || exact > 999 || est < 2 * to || est > 999 || exact === est) continue;
		return p;
	}
	throw new Error(`No estimate ${op} to ${to} from seed ${seed}`);
}
