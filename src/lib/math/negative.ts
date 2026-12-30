import { decodeOrder, encodeOrder, EQ, GT, LT, signOf, SIGN_WORDS, SIGNS, sorted, type Dir } from './compare';
import { between, rng } from './random';

/**
 * Signed integers (negative, zero, positive) for N9 (Números negativos):
 * formatting in Spain notation (real minus U+2212, no-break space before °C and m),
 * thermometer, sea level, elevator floors, and horizontal number line problems.
 */

export type NegativeContext = 'temp' | 'sea' | 'line' | 'floor';

export type NegativeProblem =
	/** Read a signed integer from a thermometer, sea-level scene, elevator, or number line. */
	| { type: 'read'; context: NegativeContext; n: number; min: number; max: number; step: number }
	/** Compare two signed integers: pick > < = ('sign'), the smaller/colder/deeper ('less'), or larger/warmer/higher ('more'). */
	| { type: 'compare'; context: NegativeContext; a: number; b: number; ask: 'sign' | 'less' | 'more' }
	/** Put 4 distinct signed integers in order from least to greatest ('up') or back ('down'). */
	| { type: 'order'; context: NegativeContext; items: number[]; dir: Dir }
	/** Start at `from`, change by signed `delta` (non-zero); answer is `from + delta`. */
	| { type: 'change'; context: NegativeContext; from: number; delta: number };

const normalizeZero = (n: number) => (Object.is(n, -0) ? 0 : n);

/** Canonical numeric answer for any NegativeProblem. */
export function answerOf(p: NegativeProblem): number {
	switch (p.type) {
		case 'read':
			return normalizeZero(p.n);
		case 'compare':
			if (p.ask === 'sign') return signOf(p.a, p.b);
			return normalizeZero(p.ask === 'less' ? Math.min(p.a, p.b) : Math.max(p.a, p.b));
		case 'order':
			return encodeOrder(sorted(p.items, p.dir));
		case 'change':
			return normalizeZero(p.from + p.delta);
	}
}

/** True when `answer` matches the canonical answer (−0 counts as 0). */
export const isCorrectNegative = (p: NegativeProblem, answer: number): boolean => normalizeZero(answer) === answerOf(p);

/** Options for a compare problem: the three signs (>, <, =) or the two formatted numbers. */
export function compareOptions(p: Extract<NegativeProblem, { type: 'compare' }>, words = false): { label: string; value: number }[] {
	if (p.ask === 'sign') {
		return [GT, LT, EQ].map((v) => ({ label: words ? `${SIGNS[v]} ${SIGN_WORDS[v]}` : SIGNS[v], value: v }));
	}
	return [
		{ label: formatValue(p.a, p.context), value: p.a },
		{ label: formatValue(p.b, p.context), value: p.b }
	];
}

export const NEGATIVE_MISTAKES = [
	'negative:wrong-sign',
	'negative:bigger-magnitude',
	'negative:sign-reversed',
	'negative:order-reversed',
	'negative:stopped-at-zero',
	'negative:wrong-direction',
	'negative:off-by-one',
	'negative:unknown'
] as const;

export type NegativeMistake = (typeof NEGATIVE_MISTAKES)[number];

function isBiggerMagnitudeCompare(a: number, b: number): boolean {
	if (a === b) return false;
	if (a < 0 && b < 0) return true;
	const smaller = Math.min(a, b);
	const larger = Math.max(a, b);
	return smaller < 0 && Math.abs(smaller) > Math.abs(larger);
}

function diagnoseOrder(p: Extract<NegativeProblem, { type: 'order' }>, answer: number): NegativeMistake {
	const positions = decodeOrder(answer, p.items.length);
	if (!positions) return 'negative:unknown';
	const chosen = positions.map((i) => p.items[i]);
	const byAbs = sorted(p.items.map(Math.abs), p.dir);
	const negCount = p.items.filter((x) => x < 0).length;
	const reversed = encodeOrder(sorted(p.items, p.dir === 'up' ? 'down' : 'up'));

	// Exact magnitude sort (e.g. |x| ascending/descending) is the classic negative-number Diagnosed mistake.
	if (negCount >= 1 && answer === encodeOrder(byAbs)) return 'negative:bigger-magnitude';
	if (answer === reversed) return 'negative:order-reversed';

	// Check if negatives alone were placed in the reversed (magnitude) order relative to each other.
	const negsChosen = chosen.filter((x) => x < 0);
	const negsExpected = sorted(p.items, p.dir)
		.map((i) => p.items[i])
		.filter((x) => x < 0);
	if (negsChosen.length >= 2 && negsChosen.every((v, i) => v === negsExpected[negsExpected.length - 1 - i])) {
		return 'negative:bigger-magnitude';
	}
	return 'negative:unknown';
}

/** Classifies a wrong numeric answer into one of NEGATIVE_MISTAKES. */
export function diagnoseNegative(p: NegativeProblem, rawAnswer: number): NegativeMistake {
	const answer = normalizeZero(rawAnswer);
	const target = answerOf(p);
	if (answer === target) return 'negative:unknown';

	switch (p.type) {
		case 'read':
			if (p.n !== 0 && answer === -p.n) return 'negative:wrong-sign';
			if (Math.abs(answer - p.n) === p.step || Math.abs(answer - p.n) === 1) return 'negative:off-by-one';
			return 'negative:unknown';

		case 'compare': {
			if (p.ask === 'sign') {
				if (target === EQ || answer === EQ) return 'negative:unknown';
				if (isBiggerMagnitudeCompare(p.a, p.b)) return 'negative:bigger-magnitude';
				return 'negative:sign-reversed';
			}
			const wrong = p.ask === 'less' ? Math.max(p.a, p.b) : Math.min(p.a, p.b);
			if (answer === wrong) {
				return isBiggerMagnitudeCompare(p.a, p.b) ? 'negative:bigger-magnitude' : 'negative:wrong-direction';
			}
			return 'negative:unknown';
		}

		case 'order':
			return diagnoseOrder(p, answer);

		case 'change': {
			if (answer === 0 && p.from * target < 0) return 'negative:stopped-at-zero';
			if (target !== 0 && answer === -target) return 'negative:wrong-sign';
			if (answer === p.from - p.delta) return 'negative:wrong-direction';
			if (Math.abs(answer - target) === 1) return 'negative:off-by-one';
			return 'negative:unknown';
		}
	}
}

const NBSP = '\u00a0';
const MINUS = '−';

/** Signed integer string using real minus U+2212. Zero never carries a sign. */
export function signedInt(n: number, explicitPlus = true): string {
	const v = Object.is(n, -0) ? 0 : n;
	if (v < 0) return `${MINUS}${Math.abs(v)}`;
	if (v > 0) return explicitPlus ? `+${v}` : String(v);
	return '0';
}

/** Value formatted for the UI with ADR 0001 no-break space before °C and m. */
export function formatValue(n: number, context: NegativeContext, explicitPlus = true): string {
	const s = signedInt(n, explicitPlus);
	if (context === 'temp') return `${s}${NBSP}°C`;
	if (context === 'sea') return `${s}${NBSP}m`;
	return s;
}

/** Magnitude with Spanish singular/plural noun matching the context. */
export function unitWord(n: number, context: NegativeContext): string {
	const a = Math.abs(n);
	switch (context) {
		case 'temp':
			return `${a} ${a === 1 ? 'grado' : 'grados'}`;
		case 'sea':
			return `${a} ${a === 1 ? 'metro' : 'metros'}`;
		case 'line':
			return `${a} ${a === 1 ? 'paso' : 'pasos'}`;
		case 'floor':
			return `${a} ${a === 1 ? 'planta' : 'plantas'}`;
	}
}

/** Short unit suffix shown in SignedEntry or compact badges. */
export function unitSuffix(context: NegativeContext): string | undefined {
	if (context === 'temp') return '°C';
	if (context === 'sea') return 'm';
	return undefined;
}

/** Natural Spanish description of a signed integer in its context. */
export function describeValue(n: number, context: NegativeContext): string {
	const v = Object.is(n, -0) ? 0 : n;
	switch (context) {
		case 'temp':
			if (v === 0) return `0${NBSP}°C`;
			return v < 0 ? `${unitWord(v, 'temp')} bajo cero` : `${unitWord(v, 'temp')} sobre cero`;
		case 'sea':
			if (v === 0) return `el nivel del mar (0${NBSP}m)`;
			return v < 0 ? `${unitWord(v, 'sea')} bajo el nivel del mar` : `${unitWord(v, 'sea')} sobre el nivel del mar`;
		case 'floor':
			if (v === 0) return 'la planta 0';
			return v < 0 ? `el sótano ${signedInt(v)}` : `la planta ${signedInt(v)}`;
		case 'line':
			return signedInt(v);
	}
}

/** Spanish motion verb matching a positive or negative change in context. */
export function changeVerb(delta: number, context: NegativeContext): string {
	if (context === 'line') return delta >= 0 ? 'avanza' : 'retrocede';
	return delta >= 0 ? 'sube' : 'baja';
}

/** Clean visual axis bounds that always include 0 and every value in `values`. */
export function scaleBounds(values: number[], context: NegativeContext): { min: number; max: number; step: number } {
	const lo = Math.min(0, ...values);
	const hi = Math.max(0, ...values);

	if (context === 'sea') {
		const step = 5;
		const min = Math.floor((lo - step) / step) * step;
		const max = Math.ceil((hi + step) / step) * step;
		return { min, max, step };
	}
	if (context === 'temp') {
		const span = Math.max(Math.abs(lo), Math.abs(hi));
		const step = span > 10 ? 2 : 1;
		const round = 5;
		const min = Math.min(-5, Math.floor(lo / round) * round);
		const max = Math.max(5, Math.ceil(hi / round) * round);
		return { min, max, step };
	}
	// line or floor: 1-unit ticks with 1 tick of breathing room on each side
	return { min: lo - 1, max: hi + 1, step: 1 };
}

/** Generates a read problem on an exact tick within clean bounds for the context. */
export function generateRead(seed: number, context: NegativeContext): Extract<NegativeProblem, { type: 'read' }> {
	const r = rng(seed);
	if (context === 'sea') {
		const min = -25;
		const max = 25;
		const step = 5;
		const count = (max - min) / step;
		let n = min + between(r, 1, count - 1) * step;
		// Bias slightly toward negative values (the skill under study).
		if (n > 0 && r() < 0.5) n = -n;
		return { type: 'read', context, n, min, max, step };
	}
	if (context === 'floor') {
		const min = -3;
		const max = 4;
		const n = r() < 0.65 ? between(r, -3, -1) : between(r, 0, 3);
		return { type: 'read', context, n, min, max, step: 1 };
	}
	if (context === 'temp') {
		const min = -10;
		const max = 10;
		const n = r() < 0.65 ? between(r, -9, -1) : between(r, 0, 9);
		return { type: 'read', context, n, min, max, step: 1 };
	}
	const min = -8;
	const max = 6;
	const n = r() < 0.65 ? between(r, -7, -1) : between(r, 0, 5);
	return { type: 'read', context, n, min, max, step: 1 };
}

/**
 * Generates a compare problem:
 * - 'both-neg': two distinct negative integers (targets bigger-magnitude misconception)
 * - 'mixed': one negative integer and one non-negative integer
 */
export function generateCompare(
	seed: number,
	context: NegativeContext,
	kind: 'both-neg' | 'mixed',
	ask: 'sign' | 'less' | 'more'
): Extract<NegativeProblem, { type: 'compare' }> {
	const r = rng(seed);
	const step = context === 'sea' ? 5 : 1;
	const hi = context === 'floor' ? 3 : context === 'sea' ? 5 : 10;
	let a = 0;
	let b = 0;
	if (kind === 'both-neg') {
		a = -between(r, 1, hi) * step;
		do {
			b = -between(r, 1, hi) * step;
		} while (b === a);
	} else {
		const neg = -between(r, 1, hi) * step;
		const pos = between(r, 0, Math.max(2, hi - 1)) * step;
		[a, b] = r() < 0.5 ? [neg, pos] : [pos, neg];
	}
	return { type: 'compare', context, a, b, ask };
}

/** Generates 4 distinct signed integers (always including at least one negative), not already sorted either way. */
export function generateOrder(seed: number, context: NegativeContext, dir: Dir): Extract<NegativeProblem, { type: 'order' }> {
	const r = rng(seed);
	const step = context === 'sea' ? 5 : 1;
	const lo = context === 'floor' ? -3 : context === 'sea' ? -5 : -9;
	const hi = context === 'floor' ? 3 : context === 'sea' ? 4 : 6;
	for (;;) {
		const set = new Set<number>();
		// Ensure at least two negatives when range allows, so negative ordering is exercised.
		while (set.size < 2) set.add(-between(r, 1, Math.abs(lo)) * step);
		while (set.size < 4) set.add(between(r, lo, hi) * step);
		const items = [...set];
		for (let i = items.length - 1; i > 0; i--) {
			const j = Math.floor(r() * (i + 1));
			[items[i], items[j]] = [items[j], items[i]];
		}
		const up = [...items].sort((x, y) => x - y);
		const down = [...up].reverse();
		const same = (xs: number[], ys: number[]) => xs.every((v, i) => v === ys[i]);
		if (!same(items, up) && !same(items, down)) return { type: 'order', context, items, dir };
	}
}

/** Generates a change problem (`from + delta`). When `crossZero` is true, `from` and `from + delta` have opposite signs. */
export function generateChange(seed: number, context: NegativeContext, crossZero = true): Extract<NegativeProblem, { type: 'change' }> {
	const r = rng(seed);
	const step = context === 'sea' ? 5 : 1;
	const maxMag = context === 'floor' ? 3 : context === 'sea' ? 4 : 6;
	const rise = r() < 0.5;
	if (crossZero) {
		const fromMag = between(r, 1, Math.max(2, maxMag - 1));
		const overMag = between(r, 1, Math.max(2, maxMag - 1));
		const from = (rise ? -fromMag : fromMag) * step;
		const delta = (rise ? 1 : -1) * (fromMag + overMag) * step;
		return { type: 'change', context, from, delta };
	}
	const from = -between(r, 1, Math.max(2, maxMag - 1)) * step;
	const delta = (rise ? 1 : -1) * between(r, 1, 2) * step;
	return { type: 'change', context, from, delta };
}
