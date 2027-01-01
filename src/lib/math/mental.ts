import { calc, type Op } from './format';
import { between, rng } from './random';

/** Mental calculation within 100 (S8): each problem names the strategy it practises. */

export type { Op };

export type MentalProblem =
	/** a ± a whole number of tens (47 + 30): only the tens change. */
	| { type: 'tens'; a: number; b: number; op: Op }
	/** a ± a one-digit b that crosses a ten, done through that ten (38 + 5 = 38 + 2 + 3). */
	| { type: 'bridge'; a: number; b: number; op: Op }
	/** a ± 9, 19 or 29, done with the next ten and then 1 back (47 + 9 = 47 + 10 − 1). */
	| { type: 'compensate'; a: number; b: number; op: Op }
	/** The double of n. */
	| { type: 'double'; n: number }
	/** Half of an even n. */
	| { type: 'half'; n: number }
	/** a ± a two-digit b, tens first and then units, with no Carry or Regrouping (34 + 25). */
	| { type: 'split'; a: number; b: number; op: Op }
	/** a − b for two close numbers either side of a ten, by counting on from b (52 − 48). */
	| { type: 'difference'; a: number; b: number };

export type MentalType = MentalProblem['type'];

export const MENTAL_KINDS = [
	'tens+',
	'tens-',
	'bridge+',
	'bridge-',
	'compensate+',
	'compensate-',
	'double:small',
	'double:tens',
	'half:small',
	'half:tens',
	'split+',
	'split-',
	'difference'
] as const;

export type MentalKind = (typeof MENTAL_KINDS)[number];

export const MENTAL_MISTAKES = [
	'mental:compensate-wrong-way',
	'mental:forgot-compensate',
	'mental:off-by-one',
	'mental:lost-ten',
	'mental:tens-as-units',
	'mental:double-half-mixup',
	'mental:unknown'
] as const;

export type MentalMistake = (typeof MENTAL_MISTAKES)[number];

/** One jump on an empty number line. */
export type Jump = { from: number; to: number };

const MAX_TRIES = 10_000;

/** The ten just above a (a not a ten). */
export const tenAbove = (a: number) => Math.ceil(a / 10) * 10;
/** The ten just below a (a not a ten). */
export const tenBelow = (a: number) => Math.floor(a / 10) * 10;
/** First jump of a bridge problem: the distance from a to the ten it crosses. */
export const bridgeFirst = (a: number, op: Op) => (op === '+' ? tenAbove(a) - a : a - tenBelow(a));
/** The ten that compensation goes to: 10 for 9, 20 for 19, 30 for 29. */
export const nextTen = (b: number) => b + 1;

export function answerOf(p: MentalProblem): number {
	switch (p.type) {
		case 'double':
			return 2 * p.n;
		case 'half':
			return p.n / 2;
		case 'difference':
			return p.a - p.b;
		default:
			return calc(p.a, p.b, p.op);
	}
}

/** The strategy as jumps on an empty number line. Each jump starts where the last one landed. */
export function jumpsOf(p: MentalProblem): Jump[] {
	const chain = (start: number, steps: number[]): Jump[] => {
		const out: Jump[] = [];
		let at = start;
		for (const s of steps) {
			out.push({ from: at, to: at + s });
			at += s;
		}
		return out;
	};
	switch (p.type) {
		case 'tens': {
			const sign = p.op === '+' ? 1 : -1;
			return chain(
				p.a,
				Array.from({ length: p.b / 10 }, () => sign * 10)
			);
		}
		case 'bridge': {
			const first = bridgeFirst(p.a, p.op);
			const sign = p.op === '+' ? 1 : -1;
			return chain(p.a, [sign * first, sign * (p.b - first)]);
		}
		case 'compensate':
			return p.op === '+' ? chain(p.a, [nextTen(p.b), -1]) : chain(p.a, [-nextTen(p.b), 1]);
		case 'double':
			return chain(0, [p.n, p.n]);
		case 'half':
			return chain(0, [p.n / 2, p.n / 2]);
		case 'split': {
			const tens = tenBelow(p.b);
			const sign = p.op === '+' ? 1 : -1;
			return chain(p.a, [sign * tens, sign * (p.b - tens)]);
		}
		case 'difference':
			return chain(p.b, [tenAbove(p.b) - p.b, p.a - tenAbove(p.b)]);
	}
}

export function diagnoseMental(p: MentalProblem, answer: number): MentalMistake {
	const right = answerOf(p);
	if (p.type === 'double' || p.type === 'half') {
		const other = p.type === 'double' ? p.n / 2 : 2 * p.n;
		return answer === other ? 'mental:double-half-mixup' : 'mental:unknown';
	}
	if (p.type === 'difference') return Math.abs(answer - right) === 1 ? 'mental:off-by-one' : 'mental:unknown';
	const sign = p.op === '+' ? 1 : -1;
	if (p.type === 'compensate') {
		if (answer === p.a + sign * (nextTen(p.b) + 1)) return 'mental:compensate-wrong-way';
		if (answer === p.a + sign * nextTen(p.b)) return 'mental:forgot-compensate';
	}
	if (answer === right - sign * 10) return 'mental:lost-ten';
	if (p.type === 'tens' && answer === p.a + (sign * p.b) / 10) return 'mental:tens-as-units';
	if (p.type === 'bridge' && Math.abs(answer - right) === 1) return 'mental:off-by-one';
	return 'mental:unknown';
}

function draw(r: () => number, kind: MentalKind): MentalProblem | null {
	const op: Op = kind.endsWith('-') ? '-' : '+';
	switch (kind) {
		case 'tens+':
		case 'tens-': {
			const a = between(r, 12, 89);
			const b = 10 * between(r, 1, 6);
			if (a % 10 === 0) return null;
			const ans = calc(a, b, op);
			return ans >= 10 && ans <= 99 ? { type: 'tens', a, b, op } : null;
		}
		case 'bridge+':
		case 'bridge-': {
			const a = between(r, 12, 89);
			const b = between(r, 3, 9);
			const u = a % 10;
			if (u === 0) return null;
			const ans = calc(a, b, op);
			// Crosses a ten without landing on it, so both jumps are real.
			const crosses = op === '+' ? u + b > 10 : b > u;
			return crosses && ans > 10 && ans < 100 ? { type: 'bridge', a, b, op } : null;
		}
		case 'compensate+':
		case 'compensate-': {
			const a = between(r, 12, 89);
			const b = [9, 9, 19, 29][between(r, 0, op === '+' ? 3 : 2)];
			const ans = calc(a, b, op);
			return a % 10 !== 0 && ans >= 10 && ans <= 99 ? { type: 'compensate', a, b, op } : null;
		}
		case 'double:small':
			return { type: 'double', n: between(r, 3, 10) };
		case 'double:tens':
			return { type: 'double', n: 10 * between(r, 1, 5) };
		case 'half:small':
			return { type: 'half', n: 2 * between(r, 2, 10) };
		case 'half:tens':
			return { type: 'half', n: 20 * between(r, 1, 5) };
		case 'split+':
		case 'split-': {
			const a = between(r, 21, 89);
			const b = between(r, 11, 68);
			if (a % 10 === 0 || b % 10 === 0) return null;
			if (op === '+') return (a % 10) + (b % 10) < 10 && a + b <= 99 ? { type: 'split', a, b, op } : null;
			return a % 10 >= b % 10 && a - b >= 10 ? { type: 'split', a, b, op } : null;
		}
		case 'difference': {
			const ten = 10 * between(r, 2, 9);
			const a = ten + between(r, 1, 5);
			const b = ten - between(r, 1, 5);
			return { type: 'difference', a, b };
		}
	}
}

/** A fresh problem of one kind (a strategy and, where it matters, + or −). */
export function generateMental(seed: number, kind: MentalKind): MentalProblem {
	const r = rng(seed);
	for (let tries = 0; tries < MAX_TRIES; tries++) {
		const p = draw(r, kind);
		if (p) return p;
	}
	throw new Error(`No ${kind} problem from seed ${seed}`);
}
