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

export type ShareProblem =
	| { type: 'share'; total: number; divisor: number; item: ShareItem; ask: ThingsAsk }
	| { type: 'group'; total: number; divisor: number; item: ShareItem; ask: ThingsAsk }
	| { type: 'bare'; total: number; divisor: number; ask: BareAsk }
	| { type: 'meaning'; meaning: Meaning; total: number; divisor: number; item: ShareItem };

export const SHARE_MISTAKES = [
	'share:divisor',
	'share:total',
	'share:multiplied',
	'share:off-by-one',
	'share:meaning-swapped',
	'share:other'
] as const;
export type ShareMistake = (typeof SHARE_MISTAKES)[number];

/** «12 : 3». */
export const divText = (total: number, divisor: number) => `${total} : ${divisor}`;

export const nounText = (n: number, w: Noun) => `${n} ${n === 1 ? w.one : w.many}`;
/** «1 galleta», «3 galletas». */
export const countText = (n: number, item: ShareItem) => nounText(n, SHARE_ITEMS[item]);

export const quotientOf = (p: ShareProblem) => p.total / p.divisor;

export function answerOf(p: ShareProblem): number {
	if (p.type === 'meaning') return p.meaning === 'share' ? REPARTO : AGRUPAMIENTO;
	return quotientOf(p);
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
	const q = quotientOf(p);
	if (answer === p.divisor) return 'share:divisor';
	if (answer === p.total) return 'share:total';
	if (answer === p.total * p.divisor) return 'share:multiplied';
	if (Math.abs(answer - q) === 1) return 'share:off-by-one';
	return 'share:other';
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
