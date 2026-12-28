import type { IconId } from '$lib/widgets/icons';
import { between, rng } from './random';

/**
 * Exact division (X5), written «12 : 3» and read «12 entre 3» (ADR 0001). It has two meanings, kept apart:
 * reparto (sharing: 12 among 3 children, how many each?) and agrupamiento (grouping: 12 in bags of 3,
 * how many bags?). Both give the same number. Only the tables of 2, 5 and 10 are known (X2), so the
 * divisor is 2, 5 or 10 and the quotient 2 to 10. The link to the tables follows GLOSSARY's n × t:
 * 12 : 3 = 4 because 4 × 3 = 12 (4 grupos de 3); a reparto among 3 is 3 × 4 (3 niños con 4 cada uno).
 */
export const DIVISORS = [2, 5, 10] as const;
export type Divisor = (typeof DIVISORS)[number];
export const MAX_DIVIDEND = 50;
export const MAX_QUOTIENT = 10;
/** Tapping to deal or to fill bags: at most this many to move. */
export const MAX_ACT = 20;

/** Answers to «¿Es un reparto o un agrupamiento?». */
export const REPARTO = 0;
export const AGRUPAMIENTO = 1;

export type Noun = { one: string; many: string; fem: boolean };
export type ShareInfo = Noun & { icon: IconId; container: Noun };

export const SHARE_ITEMS = {
	galleta: { one: 'galleta', many: 'galletas', fem: true, icon: 'galleta', container: { one: 'bolsa', many: 'bolsas', fem: true } },
	manzana: { one: 'manzana', many: 'manzanas', fem: true, icon: 'manzana', container: { one: 'cesta', many: 'cestas', fem: true } },
	lapiz: { one: 'lápiz', many: 'lápices', fem: false, icon: 'lapiz', container: { one: 'estuche', many: 'estuches', fem: false } },
	huevo: { one: 'huevo', many: 'huevos', fem: false, icon: 'huevo', container: { one: 'caja', many: 'cajas', fem: true } }
} as const satisfies Record<string, ShareInfo>;
export type ShareItem = keyof typeof SHARE_ITEMS;
const ITEM_IDS = Object.keys(SHARE_ITEMS) as ShareItem[];

/** Who a reparto is among. */
export const CHILD: Noun = { one: 'niño', many: 'niños', fem: false };

export type Meaning = 'share' | 'group';
/** A division with things: tapped out (deal one by one, or fill bags) or a word problem. */
export type ThingsAsk = 'act' | 'word';
/** A bare division: alone, or with the multiplication that gives it. */
export type BareAsk = 'div' | 'link';

/** Which part of a division with a remainder is asked: the cociente or the resto (X6). */
export type RemFind = 'quotient' | 'remainder';

export type ShareProblem =
	| { type: 'share'; total: number; divisor: number; item: ShareItem; ask: ThingsAsk }
	| { type: 'group'; total: number; divisor: number; item: ShareItem; ask: ThingsAsk }
	| { type: 'bare'; total: number; divisor: number; ask: BareAsk }
	| { type: 'meaning'; meaning: Meaning; total: number; divisor: number; item: ShareItem }
	// X6: division with a remainder.
	| { type: 'rem'; meaning: Meaning; total: number; divisor: number; item: ShareItem; ask: ThingsAsk; find: RemFind }
	| { type: 'rembare'; total: number; divisor: number; find: RemFind }
	/** How many containers are needed for everything: one more than the full ones. */
	| { type: 'needed'; total: number; divisor: number; item: ShareItem }
	/** The check dividendo = divisor × cociente + resto: the answer is the dividendo. */
	| { type: 'check'; total: number; divisor: number }
	/** The largest resto when dividing by `divisor`; `total` is unused (0). */
	| { type: 'largest'; total: number; divisor: number };

export const SHARE_MISTAKES = [
	'share:divisor',
	'share:total',
	'share:multiplied',
	'share:off-by-one',
	'share:meaning-swapped',
	'share:other'
] as const;
/** X6's mistakes, appended after X5's. */
export const SHARE_X6_MISTAKES = ['share:swapped', 'share:remainder-ignored', 'share:remainder-too-big', 'share:off-by-group'] as const;
export type ShareMistake = (typeof SHARE_MISTAKES)[number] | (typeof SHARE_X6_MISTAKES)[number];

/** «12 : 3». */
export const divText = (total: number, divisor: number) => `${total} : ${divisor}`;

export const nounText = (n: number, w: Noun) => `${n} ${n === 1 ? w.one : w.many}`;
/** «1 galleta», «3 galletas». */
export const countText = (n: number, item: ShareItem) => nounText(n, SHARE_ITEMS[item]);

/** The cociente: how many each gets, or how many full groups. Exact in X5. */
export const quotientOf = (p: ShareProblem) => Math.floor(p.total / p.divisor);
/** The resto: what is left over, always less than the divisor. */
export const remainderOf = (p: ShareProblem) => p.total % p.divisor;

/** «sobran 2», «sobra 1», «no sobra nada»; with a noun, «sobran 2 galletas». */
export function leftText(r: number, w?: Noun): string {
	if (r === 0) return 'no sobra nada';
	return `${r === 1 ? 'sobra' : 'sobran'} ${w ? nounText(r, w) : r}`;
}
/** A division with its remainder in words: «17 : 5 = 3 y sobran 2» (ADR 0001). */
export const remText = (total: number, divisor: number) => `${divText(total, divisor)} = ${Math.floor(total / divisor)} y ${leftText(total % divisor)}`;
/** The check of a division: «5 × 3 + 2». */
export const checkText = (total: number, divisor: number) => `${divisor} × ${Math.floor(total / divisor)} + ${total % divisor}`;

export function answerOf(p: ShareProblem): number {
	switch (p.type) {
		case 'meaning':
			return p.meaning === 'share' ? REPARTO : AGRUPAMIENTO;
		case 'rem':
		case 'rembare':
			return p.find === 'quotient' ? quotientOf(p) : remainderOf(p);
		case 'needed':
			return quotientOf(p) + (remainderOf(p) > 0 ? 1 : 0);
		case 'check':
			return p.total;
		case 'largest':
			return p.divisor - 1;
		default:
			return quotientOf(p);
	}
}

export const isCorrectShare = (p: ShareProblem, answer: number) => answer === answerOf(p);

/**
 * A wrong quotient's mistake. When two patterns give the same number, the first in this order wins, on purpose:
 * divisor (6 : 2 → 2 is also one off; its hint still leads to the answer), total, multiplied, off-by-one.
 * Sharing and grouping give the same number, so mixing them up can only be told apart on a meaning question:
 * a child who answers the number of children or the bag size gets `share:divisor`.
 */
export function diagnoseShare(p: ShareProblem, answer: number): ShareMistake {
	if (p.type === 'meaning') return 'share:meaning-swapped';
	if (p.type === 'rem' || p.type === 'rembare' || p.type === 'needed' || p.type === 'check' || p.type === 'largest') return diagnoseRemainder(p, answer);
	const q = quotientOf(p);
	if (answer === p.divisor) return 'share:divisor';
	if (answer === p.total) return 'share:total';
	if (answer === p.total * p.divisor) return 'share:multiplied';
	if (Math.abs(answer - q) === 1) return 'share:off-by-one';
	return 'share:other';
}

/**
 * A wrong answer with a remainder (X6). When two patterns give the same number, the first wins, on purpose:
 * swapped (the other part of the division) > remainder ignored > remainder too big > off by a group, then
 * X5's divisor and total. A swap is the clearest thing to point out, and its hint still leads to the answer.
 */
function diagnoseRemainder(p: ShareProblem, a: number): ShareMistake {
	const { total: T, divisor: d } = p;
	const q = quotientOf(p);
	const r = remainderOf(p);
	switch (p.type) {
		case 'largest':
			return a >= d ? 'share:remainder-too-big' : 'share:other';
		case 'check':
			if (a === d * q) return 'share:remainder-ignored';
			if (a === d * (q + 1) + r || a === d * (q - 1) + r) return 'share:off-by-group';
			return 'share:other';
		case 'needed':
			if (a === q) return 'share:remainder-ignored';
			if (a === r) return 'share:swapped';
			if (a === q + 2) return 'share:off-by-group';
			if (a === d) return 'share:divisor';
			return a === T ? 'share:total' : 'share:other';
	}
	const quotient = 'find' in p && p.find === 'quotient';
	if (a === (quotient ? r : q)) return 'share:swapped';
	if (!quotient) {
		if (a === 0) return 'share:remainder-ignored';
		return a >= d ? 'share:remainder-too-big' : 'share:other';
	}
	if (Math.abs(a - q) === 1) return 'share:off-by-group';
	if (a === d) return 'share:divisor';
	return a === T ? 'share:total' : 'share:other';
}

const pick = <T>(r: () => number, xs: readonly T[]) => xs[Math.floor(r() * xs.length)];

/** A divisor from `divisors` and a quotient from 2 so the dividend stays within `max`. */
function division(r: () => number, divisors: readonly number[], max: number): { total: number; divisor: number } {
	const divisor = pick(r, divisors);
	const q = between(r, 2, Math.min(MAX_QUOTIENT, Math.floor(max / divisor)));
	return { total: q * divisor, divisor };
}

/** A reparto or agrupamiento with things. Tapped out ones stay small: dealing is among 2 or 5 children. */
export function generateDivide(seed: number, meaning: Meaning, ask: ThingsAsk, divisor?: Divisor) {
	const r = rng(seed);
	const item = pick(r, ITEM_IDS);
	const act = ask === 'act';
	const ds = divisor ? [divisor] : act && meaning === 'share' ? [2, 5] : DIVISORS;
	const d = division(r, ds, act ? MAX_ACT : MAX_DIVIDEND);
	return { type: meaning, ...d, item, ask } satisfies ShareProblem;
}

export function generateBare(seed: number, ask: BareAsk, divisor?: Divisor): ShareProblem {
	const r = rng(seed);
	return { type: 'bare', ...division(r, divisor ? [divisor] : DIVISORS, MAX_DIVIDEND), ask };
}

export function generateMeaning(seed: number, meaning: Meaning): ShareProblem {
	const r = rng(seed);
	const item = pick(r, ITEM_IDS);
	return { type: 'meaning', meaning, ...division(r, DIVISORS, MAX_DIVIDEND), item };
}

/** X6 divides by any table the child knows (X2–X4): 2 to 9. */
export const REMAINDER_DIVISORS = [2, 3, 4, 5, 6, 7, 8, 9] as const;
export type RemDivisor = (typeof REMAINDER_DIVISORS)[number];
/** A cociente up to 9, so the dividend stays under 10 × divisor and one table finds it. */
export const MAX_REM_QUOTIENT = 9;

/** A division with a remainder from 1 to divisor − 1 and a cociente from `minQ` to 9, the dividend within `max`. */
function remDivision(r: () => number, divisors: readonly number[], minQ: number, max: number): { total: number; divisor: number } {
	const divisor = pick(r, divisors);
	const q = between(r, minQ, Math.min(MAX_REM_QUOTIENT, Math.floor((max - 1) / divisor)));
	const rest = between(r, 1, Math.min(divisor - 1, max - q * divisor));
	return { total: q * divisor + rest, divisor };
}

/** A reparto or agrupamiento with leftovers. Dealt out by tapping among 2 to 4 children, or in bags of 2 to 5, at most 20 things. */
export function generateRemainder(seed: number, meaning: Meaning, ask: ThingsAsk, find: RemFind, divisor?: RemDivisor) {
	const r = rng(seed);
	const item = pick(r, ITEM_IDS);
	const act = ask === 'act';
	const ds = divisor ? [divisor] : act ? (meaning === 'share' ? [2, 3, 4] : [2, 3, 4, 5]) : REMAINDER_DIVISORS;
	const d = remDivision(r, ds, 2, act ? MAX_ACT : 89);
	return { type: 'rem', meaning, ...d, item, ask, find } satisfies ShareProblem;
}

export function generateRemBare(seed: number, find: RemFind, divisor?: RemDivisor) {
	const r = rng(seed);
	return { type: 'rembare', ...remDivision(r, divisor ? [divisor] : REMAINDER_DIVISORS, 1, 89), find } satisfies ShareProblem;
}

export function generateNeeded(seed: number) {
	const r = rng(seed);
	const item = pick(r, ITEM_IDS);
	return { type: 'needed', ...remDivision(r, REMAINDER_DIVISORS, 1, 89), item } satisfies ShareProblem;
}

export function generateCheck(seed: number) {
	const r = rng(seed);
	return { type: 'check', ...remDivision(r, REMAINDER_DIVISORS, 2, 89) } satisfies ShareProblem;
}

export function generateLargest(seed: number) {
	const r = rng(seed);
	return { type: 'largest', divisor: pick(r, REMAINDER_DIVISORS), total: 0 } satisfies ShareProblem;
}
