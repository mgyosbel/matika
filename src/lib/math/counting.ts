import { between, rng } from './random';

/** Counting to 100 (N1): counting objects, the hundred chart, skip counting and even/odd. */

export type Thing = 'canica' | 'cromo';
export type SkipStep = 2 | 5 | 10;

export type CountProblem =
	/** How many objects? Drawn in groups of ten. */
	| { type: 'objects'; count: number; thing: Thing }
	/** Which number is hidden in the hundred chart? */
	| { type: 'chart'; target: number }
	/** Which number goes just before or after n? */
	| { type: 'neighbour'; n: number; dir: 'before' | 'after' }
	/** A skip-count series with one hidden term (`hole` indexes the series). */
	| { type: 'skip'; start: number; step: SkipStep; length: number; hole: number }
	/** Even or odd? Answered with EVEN or ODD. */
	| { type: 'parity'; n: number };

/** Multiple-choice answers for parity problems, mapped to numbers. */
export const EVEN = 0;
export const ODD = 1;

export const COUNT_MISTAKES = [
	'count:off-by-one',
	'count:off-by-ten',
	'count:ten-crossing',
	'count:wrong-direction',
	'count:skip-step',
	'count:parity-swap',
	'count:unknown'
] as const;

export type CountMistake = (typeof COUNT_MISTAKES)[number];


export function answerOf(p: CountProblem): number {
	switch (p.type) {
		case 'objects':
			return p.count;
		case 'chart':
			return p.target;
		case 'neighbour':
			return p.dir === 'after' ? p.n + 1 : p.n - 1;
		case 'skip':
			return p.start + p.step * p.hole;
		case 'parity':
			return p.n % 2 === 0 ? EVEN : ODD;
	}
}

/** The terms of a skip-count series, with null in the hole. */
export const sequence = (p: Extract<CountProblem, { type: 'skip' }>): (number | null)[] =>
	Array.from({ length: p.length }, (_, i) => (i === p.hole ? null : p.start + p.step * i));

/** True when the answer starts a new ten (39 → 40), or ends one going back (40 → 39). */
export function crossesTen(p: CountProblem): boolean {
	if (p.type === 'parity') return false;
	if (p.type === 'neighbour' && p.dir === 'before') return p.n % 10 === 0;
	return answerOf(p) % 10 === 0;
}

/** Writing a new ten as the old tens followed by 10: after 39, "310" instead of 40. */
const concatenatedTen = (c: number, answer: number) => answer === Number(`${c / 10 - 1}10`);

/** A slip when crossing a ten: 39 → 30, 50 or "310"; 40 ← 30 or 49. In the chart and series, ±10 is a row slip (off-by-ten). */
function tenSlip(p: CountProblem, answer: number): boolean {
	if (!crossesTen(p)) return false;
	const c = answerOf(p);
	if (p.type === 'neighbour' && p.dir === 'before') return answer === c - 9 || answer === c + 10 || answer === c - 10;
	if (p.type === 'neighbour') return answer === c - 10 || answer === c + 10 || concatenatedTen(c, answer);
	return concatenatedTen(c, answer);
}

export function diagnoseCount(p: CountProblem, answer: number): CountMistake {
	const c = answerOf(p);
	if (answer === c) return 'count:unknown';
	if (p.type === 'parity') return answer === EVEN || answer === ODD ? 'count:parity-swap' : 'count:unknown';
	if (p.type === 'skip') {
		const prev = c - p.step;
		const next = c + p.step;
		if (Math.abs(answer - c) === p.step) return 'count:off-by-one';
		if (answer === prev + 1 || answer === next - 1) return 'count:skip-step';
		return tenSlip(p, answer) ? 'count:ten-crossing' : 'count:unknown';
	}
	if (p.type === 'neighbour' && answer === (p.dir === 'after' ? p.n - 1 : p.n + 1)) return 'count:wrong-direction';
	if (tenSlip(p, answer)) return 'count:ten-crossing';
	if (Math.abs(answer - c) === 1) return 'count:off-by-one';
	if (Math.abs(answer - c) === 10) return 'count:off-by-ten';
	return 'count:unknown';
}

export function generateObjects(seed: number, min: number, max: number): Extract<CountProblem, { type: 'objects' }> {
	const r = rng(seed);
	return { type: 'objects', count: between(r, min, max), thing: r() < 0.5 ? 'canica' : 'cromo' };
}

/** A hidden number in the hundred chart; `crossing` hides the first of a ten (40, 70…). */
export function generateChart(seed: number, crossing = false): Extract<CountProblem, { type: 'chart' }> {
	const r = rng(seed);
	return { type: 'chart', target: crossing ? between(r, 2, 9) * 10 : between(r, 11, 99) };
}

/** Before or after; `crossing` makes it cross a ten (39 → 40, 40 → 39). */
export function generateNeighbour(seed: number, crossing = false): Extract<CountProblem, { type: 'neighbour' }> {
	const r = rng(seed);
	const dir = r() < 0.6 ? 'after' : 'before';
	if (crossing) {
		const tens = between(r, 2, 9);
		return { type: 'neighbour', dir, n: dir === 'after' ? tens * 10 - 1 : tens * 10 };
	}
	let n = between(r, 12, 97);
	if (n % 10 === 9 || n % 10 === 0) n += 2;
	return { type: 'neighbour', dir, n };
}

/** A series of 5 terms by `step`, up to 100; `odd` starts a count by 2 on an odd number (1, 3, 5…). */
export function generateSkip(seed: number, step: SkipStep, odd = false): Extract<CountProblem, { type: 'skip' }> {
	const r = rng(seed);
	const length = 5;
	const start = odd && step === 2 ? 2 * between(r, 0, 45) + 1 : step * between(r, 1, Math.floor(100 / step) - length + 1);
	return { type: 'skip', start, step, length, hole: between(r, 1, length - 1) };
}

export function generateParity(seed: number, max: number): Extract<CountProblem, { type: 'parity' }> {
	return { type: 'parity', n: between(rng(seed), 1, max) };
}
