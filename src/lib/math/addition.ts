import { between, rng } from './random';

/**
 * Addition within 10 (S1 Sumas hasta 10). It extends to S3 once TenFrame gets a second frame and the
 * hard-coded 10s are parameters; S4/S5 (column addition, carrying) will most likely be a separate Activity.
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
	| { type: 'bond'; part: number; whole: number };

export const ADD_MISTAKES = ['add:off-by-one', 'add:recount-first', 'add:subtracted', 'add:bond-mix', 'add:unknown'] as const;

export type AddMistake = (typeof ADD_MISTAKES)[number];

export function answerOf(p: AddProblem): number {
	return p.type === 'bond' ? p.whole - p.part : p.a + p.b;
}

/** The two addends, the bigger first for counting on (a bond gives its part, then the missing part). */
export function addends(p: AddProblem): [number, number] {
	if (p.type === 'bond') return [p.part, p.whole - p.part];
	return p.a >= p.b ? [p.a, p.b] : [p.b, p.a];
}

export function diagnoseAdd(p: AddProblem, answer: number): AddMistake {
	const c = answerOf(p);
	if (answer === c) return 'add:unknown';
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

/** A bigger number (4 or more) plus 1, 2 or 3, written either way round unless `order` is given. */
export function generateCountOn(
	seed: number,
	order?: 'big-first' | 'small-first'
): Extract<AddProblem, { type: 'count-on' }> {
	const r = rng(seed);
	const small = between(r, 1, 3);
	const big = between(r, 4, 10 - small);
	const bigFirst = order ? order === 'big-first' : r() < 0.6;
	return { type: 'count-on', a: bigFirst ? big : small, b: bigFirst ? small : big };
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
