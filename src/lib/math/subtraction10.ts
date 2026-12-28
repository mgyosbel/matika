import { between, rng } from './random';

/**
 * Subtraction within 10 (S2 Restas hasta 10) and within 20 (S3: a `max` of 20 and crossing back through ten).
 * Every problem is a − b, with 1 ≤ b < a.
 */

export type { Thing } from './counting';
import type { Thing } from './counting';

export type SubProblem =
	/** a objects in a ten-frame, b of them crossed out: how many are left? */
	| { type: 'take'; a: number; b: number; thing: Thing }
	/** a − b on a number track, counting back from a. */
	| { type: 'back'; a: number; b: number }
	/** a − b = ? written with the signs. */
	| { type: 'diff'; a: number; b: number }
	/** What's missing: b + ? = a. */
	| { type: 'missing'; a: number; b: number }
	/** Knowing (a − b) + b = a, find a − b (fact family). */
	| { type: 'family'; a: number; b: number }
	/** A taking-away word problem: TAKE_STORIES[story]. */
	| { type: 'story'; a: number; b: number; story: number }
	/** A comparing word problem (¿cuántos más?): COMPARE_STORIES[story]. */
	| { type: 'compare'; a: number; b: number; story: number }
	/** A teen number minus a one-digit number, crossing back through ten: down to 10, then the rest (13 − 5 = 13 − 3 − 2). */
	| { type: 'cross'; a: number; b: number };

export const SUB10_MISTAKES = [
	'sub10:counted-start',
	'sub10:off-by-one',
	'sub10:added',
	'sub10:swapped',
	'sub10:compare-larger',
	'sub10:unknown',
	'sub10:ignored-ten',
	'sub10:wrong-split'
] as const;

export type SubMistake = (typeof SUB10_MISTAKES)[number];

export const answerOf = (p: SubProblem) => p.a - p.b;

/** Crossing back through ten: take `down` to reach 10, then the `rest` of b. */
export const crossTen = (p: { a: number; b: number }) => ({ down: p.a - 10, rest: p.b - (p.a - 10) });

export function diagnoseSub(p: SubProblem, answer: number): SubMistake {
	const c = answerOf(p);
	if (answer === c) return 'sub10:unknown';
	if (p.type === 'cross') {
		const { down } = crossTen(p);
		if (answer === p.b - down) return 'sub10:ignored-ten';
		if (answer === 10 - p.b) return 'sub10:wrong-split';
	}
	if (p.type === 'compare' && answer === p.a) return 'sub10:compare-larger';
	if ((p.type === 'story' || p.type === 'compare' || p.type === 'missing') && answer === p.b) return 'sub10:swapped';
	if (p.type === 'back' && answer === c + 1) return 'sub10:counted-start';
	if (Math.abs(answer - c) === 1) return 'sub10:off-by-one';
	if (answer === p.a + p.b) return 'sub10:added';
	return 'sub10:unknown';
}

/** a from 2 to max, b from 1 to a − 1. */
function pair(r: () => number, max: number): { a: number; b: number } {
	const a = between(r, 2, max);
	return { a, b: between(r, 1, a - 1) };
}

export function generateTake(seed: number, max = 10): Extract<SubProblem, { type: 'take' }> {
	const r = rng(seed);
	return { type: 'take', ...pair(r, max), thing: r() < 0.5 ? 'canica' : 'cromo' };
}

/** From 4 or more (up to max), back 1, 2 or 3. */
export function generateBack(seed: number, max = 10): Extract<SubProblem, { type: 'back' }> {
	const r = rng(seed);
	const b = between(r, 1, 3);
	return { type: 'back', a: between(r, Math.max(4, b + 1), max), b };
}

/** From 11 to 18, take a one-digit number bigger than the units, so the result is below 10. */
export function generateCross(seed: number): Extract<SubProblem, { type: 'cross' }> {
	const r = rng(seed);
	const a = between(r, 11, 18);
	return { type: 'cross', a, b: between(r, a - 9, 9) };
}

export function generateDiff(seed: number, max = 10): Extract<SubProblem, { type: 'diff' }> {
	return { type: 'diff', ...pair(rng(seed), max) };
}

export function generateMissing(seed: number, max = 10): Extract<SubProblem, { type: 'missing' }> {
	return { type: 'missing', ...pair(rng(seed), max) };
}

export function generateFamily(seed: number, max = 10): Extract<SubProblem, { type: 'family' }> {
	return { type: 'family', ...pair(rng(seed), max) };
}

const n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
const verb = (k: number, one: string, many: string) => (k === 1 ? one : many);

/** Taking-away word problems set in Spain. a is always 2 or more. No money. */
export const TAKE_STORIES: ((a: number, b: number) => string)[] = [
	(a, b) =>
		`En el patio hay ${a} niños jugando al pilla-pilla. ${verb(b, 'Se va', 'Se van')} ${n(b, 'niño', 'niños')} a clase. ¿Cuántos niños quedan jugando?`,
	(a, b) => `Carmen tiene ${a} croquetas en el plato. Se come ${n(b, 'croqueta', 'croquetas')}. ¿Cuántas croquetas le quedan?`,
	(a, b) =>
		`En el árbol de la plaza hay ${a} gorriones. ${verb(b, 'Sale volando', 'Salen volando')} ${n(b, 'gorrión', 'gorriones')}. ¿Cuántos gorriones quedan en el árbol?`,
	(a, b) => `Mario tiene ${a} cromos. Le regala ${n(b, 'cromo', 'cromos')} a su prima. ¿Cuántos cromos le quedan a Mario?`
];

/** Comparing word problems: the first has a, the second b; how many more has the first? */
export const COMPARE_STORIES: ((a: number, b: number) => string)[] = [
	(a, b) => `Lucía tiene ${a} canicas y Hugo tiene ${n(b, 'canica', 'canicas')}. ¿Cuántas canicas más tiene Lucía que Hugo?`,
	(a, b) =>
		`En la clase de Sara hay ${a} ventanas y en la de Pablo hay ${n(b, 'ventana', 'ventanas')}. ¿Cuántas ventanas más hay en la clase de Sara?`,
	(a, b) => `Martina ha leído ${a} cuentos y su hermano ha leído ${n(b, 'cuento', 'cuentos')}. ¿Cuántos cuentos más ha leído Martina?`
];

/** Whether each story counts feminine things (croquetas, canicas, ventanas), in the order of the lists above. */
const TAKE_FEMININE = [false, true, false, false];
const COMPARE_FEMININE = [true, true, false];

/** Whether the things counted in a problem are feminine, so its hints say «cuántas» / «las». Bare numbers count as masculine. */
export function feminine(p: SubProblem): boolean {
	if (p.type === 'take') return p.thing === 'canica';
	if (p.type === 'story') return TAKE_FEMININE[p.story];
	if (p.type === 'compare') return COMPARE_FEMININE[p.story];
	return false;
}

export const storyText = (p: Extract<SubProblem, { type: 'story' | 'compare' }>) =>
	(p.type === 'story' ? TAKE_STORIES : COMPARE_STORIES)[p.story](p.a, p.b);

export function generateStory(seed: number, max = 10): Extract<SubProblem, { type: 'story' }> {
	const r = rng(seed);
	return { type: 'story', ...pair(r, max), story: between(r, 0, TAKE_STORIES.length - 1) };
}

export function generateCompare(seed: number, max = 10): Extract<SubProblem, { type: 'compare' }> {
	const r = rng(seed);
	return { type: 'compare', ...pair(r, max), story: between(r, 0, COMPARE_STORIES.length - 1) };
}
