import { between, rng } from './random';

/**
 * Addition within 10 (S1 Sumas hasta 10) and within 20 (S3 Hasta 20, pasando la decena: a `max` of 20,
 * making ten and doubles). S4/S5 (column addition, carrying) will most likely be a separate Activity.
 */

export type { Thing } from './counting';
import type { Thing } from './counting';

export type AddProblem =
	/** Two groups of objects in one ten-frame: how many in all? */
	| { type: 'join'; a: number; b: number; thing: Thing }
	/** a + b on a number track, counting on from the bigger number. */
	| { type: 'count-on'; a: number; b: number }
	/** a + b = ? written with the signs. */
	| { type: 'sum'; a: number; b: number }
	/** Knowing b + a, find a + b (the order of the addends does not change the sum). */
	| { type: 'turn'; a: number; b: number }
	/** A word problem: STORIES[story] with a and b. */
	| { type: 'story'; a: number; b: number; story: number }
	/** A number bond: part + ? = whole (amigos del 10). */
	| { type: 'bond'; part: number; whole: number }
	/** a + b with both one-digit, crossing the ten: complete the ten from the bigger one (8 + 5 = 8 + 2 + 3). */
	| { type: 'make-ten'; a: number; b: number }
	/** A double (6 + 6), or a near-double one apart (6 + 7) when `near`. */
	| { type: 'double'; a: number; b: number; near: boolean };

export const ADD_MISTAKES = [
	'add:off-by-one',
	'add:recount-first',
	'add:subtracted',
	'add:bond-mix',
	'add:unknown',
	'add:ignored-ten',
	'add:wrong-split',
	'add:double-mix'
] as const;

export type AddMistake = (typeof ADD_MISTAKES)[number];

export function answerOf(p: AddProblem): number {
	return p.type === 'bond' ? p.whole - p.part : p.a + p.b;
}

/** The two addends, the bigger first for counting on (a bond gives its part, then the missing part). */
export function addends(p: AddProblem): [number, number] {
	if (p.type === 'bond') return [p.part, p.whole - p.part];
	return p.a >= p.b ? [p.a, p.b] : [p.b, p.a];
}

/** Making ten: the bigger addend takes `need` from the smaller to reach 10, and `rest` is left over. */
export function makeTen(p: { a: number; b: number }): { big: number; small: number; need: number; rest: number } {
	const big = Math.max(p.a, p.b);
	const small = Math.min(p.a, p.b);
	return { big, small, need: 10 - big, rest: small - (10 - big) };
}

export function diagnoseAdd(p: AddProblem, answer: number): AddMistake {
	const c = answerOf(p);
	if (answer === c) return 'add:unknown';
	if (p.type === 'make-ten') {
		const { big, small } = makeTen(p);
		if (answer === c - 10) return 'add:ignored-ten';
		if (answer === 10 + small || answer === 10 + big) return 'add:wrong-split';
	}
	if (p.type === 'double') {
		const s = Math.min(p.a, p.b);
		if (p.near ? answer === 2 * s || answer === 2 * s + 2 : answer === p.a) return 'add:double-mix';
	}
	if (p.type === 'bond')
		return answer === p.part || Math.abs(answer - c) === 1 ? 'add:bond-mix' : 'add:unknown';
	if (p.type === 'count-on' && answer === c - 1) return 'add:recount-first';
	if (Math.abs(answer - c) === 1) return 'add:off-by-one';
	if (p.a !== p.b && answer === Math.abs(p.a - p.b)) return 'add:subtracted';
	return 'add:unknown';
}

/** a + b with both at least 1 and the sum at most `max`. */
function pair(r: () => number, max: number): { a: number; b: number } {
	const a = between(r, 1, max - 1);
	return { a, b: between(r, 1, max - a) };
}

export function generateJoin(seed: number, max = 10): Extract<AddProblem, { type: 'join' }> {
	const r = rng(seed);
	return { type: 'join', ...pair(r, max), thing: r() < 0.5 ? 'canica' : 'cromo' };
}

export function generateSum(seed: number, max = 10): Extract<AddProblem, { type: 'sum' }> {
	return { type: 'sum', ...pair(rng(seed), max) };
}

export function generateTurn(seed: number, max = 10): Extract<AddProblem, { type: 'turn' }> {
	const r = rng(seed);
	let { a, b } = pair(r, max);
	if (a === b) b = a > 1 ? a - 1 : a + 1;
	return { type: 'turn', a, b };
}

/** A bigger number (`min` or more, 4 by default) plus 1, 2 or 3, written either way round unless `order` is given. */
export function generateCountOn(
	seed: number,
	order?: 'big-first' | 'small-first',
	max = 10,
	min = 4
): Extract<AddProblem, { type: 'count-on' }> {
	const r = rng(seed);
	const small = between(r, 1, 3);
	const big = between(r, min, max - small);
	const bigFirst = order ? order === 'big-first' : r() < 0.6;
	return { type: 'count-on', a: bigFirst ? big : small, b: bigFirst ? small : big };
}

/** A teen number (10 to 18) plus a one-digit number, without crossing the next ten; sometimes written smaller first. */
export function generateTeenSum(seed: number): Extract<AddProblem, { type: 'sum' }> {
	const r = rng(seed);
	const big = between(r, 10, 18);
	const small = between(r, 1, 19 - big);
	return r() < 0.7 ? { type: 'sum', a: big, b: small } : { type: 'sum', a: small, b: big };
}

/** Two different one-digit numbers whose sum crosses the ten (11 to 18), written either way round. */
export function generateMakeTen(seed: number): Extract<AddProblem, { type: 'make-ten' }> {
	const r = rng(seed);
	const big = between(r, 6, 9);
	const small = between(r, 11 - big, big - 1);
	return r() < 0.5 ? { type: 'make-ten', a: big, b: small } : { type: 'make-ten', a: small, b: big };
}

/** A double from 2 + 2 to 9 + 9, or a near-double one apart, written either way round. */
export function generateDouble(seed: number, near: boolean): Extract<AddProblem, { type: 'double' }> {
	const r = rng(seed);
	const s = between(r, 2, 9);
	if (!near) return { type: 'double', a: s, b: s, near };
	return r() < 0.5 ? { type: 'double', a: s, b: s + 1, near } : { type: 'double', a: s + 1, b: s, near };
}

export function generateBond(seed: number, whole = 10): Extract<AddProblem, { type: 'bond' }> {
	return { type: 'bond', part: between(rng(seed), 1, whole - 1), whole };
}

const n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;

/** Word problems set in Spain, joining or adding to a group. No money. */
export const STORIES: ((a: number, b: number) => string)[] = [
	(a, b) => `En el recreo, Lucía tiene ${n(a, 'cromo', 'cromos')}. Hugo le da ${n(b, 'cromo', 'cromos')} más. ¿Cuántos cromos tiene ahora?`,
	(a, b) =>
		`En la plaza hay ${n(a, 'paloma', 'palomas')} comiendo migas. ${b === 1 ? 'Llega' : 'Llegan'} ${n(b, 'paloma', 'palomas')} más. ¿Cuántas palomas hay ahora?`,
	(a, b) => `En el estuche hay ${n(a, 'lápiz', 'lápices')} y ${n(b, 'rotulador', 'rotuladores')}. ¿Cuántas cosas hay en total?`,
	(a, b) =>
		`En el autobús del cole ${a === 1 ? 'va' : 'van'} ${n(a, 'niño', 'niños')}. En la parada ${b === 1 ? 'sube' : 'suben'} ${n(b, 'niño', 'niños')} más. ¿Cuántos niños van ahora?`,
	(a, b) => `Pablo marca ${n(a, 'gol', 'goles')} en el primer partido y ${n(b, 'gol', 'goles')} en el segundo. ¿Cuántos goles marca en total?`,
	(a, b) =>
		`En la merienda, Martina se come ${n(a, 'churro', 'churros')} y su abuelo ${n(b, 'churro', 'churros')}. ¿Cuántos churros se comen entre los dos?`
];

export const storyText = (p: Extract<AddProblem, { type: 'story' }>) => STORIES[p.story](p.a, p.b);

export function generateStory(seed: number, max = 10): Extract<AddProblem, { type: 'story' }> {
	const r = rng(seed);
	return { type: 'story', ...pair(r, max), story: between(r, 0, STORIES.length - 1) };
}
