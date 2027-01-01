import { calc, type Op } from './format';
import { between, rng } from './random';

/**
 * Two-digit addition and subtraction in columns (S4 Sumas y restas sin llevar). Every problem is a ± b with
 * a of two digits and no Regrouping: no column carries and no column borrows. S5 (Sumas llevando) adds the same
 * problems as sums whose units pass 9, so the units carry 1 ten (the answer stays at most 99).
 */

export type ColumnOp = Op;

export type ColumnProblem =
	/** a and b as base-10 blocks, tens rods and unit cubes: join them, or take b away. */
	| { type: 'blocks'; op: ColumnOp; a: number; b: number }
	/** a ± b written in columns, units under units. S5 sets `carryRow`: the sheet has a row for the carried 1. */
	| { type: 'column'; op: ColumnOp; a: number; b: number; carryRow?: true }
	/** a ± a whole number of tens (34 + 20): only the tens change. */
	| { type: 'tens'; op: ColumnOp; a: number; b: number }
	/** Mental: split both numbers into tens and units (34 + 25 = 30 + 20 + 4 + 5). */
	| { type: 'split'; op: ColumnOp; a: number; b: number }
	/** A word problem: STORIES[op][story] with a and b. */
	| { type: 'story'; op: ColumnOp; a: number; b: number; story: number };

export const COLUMN_MISTAKES = [
	'column:misaligned',
	'column:mixed-places',
	/** Reserved: unreachable in S4 (no borrowing) and kept for old Attempts. Never rename without a Backup migration. */
	'column:smaller-from-larger',
	'column:off-by-ten',
	'column:wrong-op',
	'column:unknown',
	/** S5: the units carried 1 ten that was never added to the tens (25 + 38 → 53). */
	'column:forgot-carry',
	/** S5: both digits of the units' sum written in the units (25 + 38 → 513). */
	'column:units-two-digits',
	/** S5: the carried ten added to the units, or written in front as a hundred (25 + 38 → 54 or 153). */
	'column:carry-wrong-column'
] as const;

export type ColumnMistake = (typeof COLUMN_MISTAKES)[number];

export const tensOf = (n: number) => Math.floor(n / 10);
export const unitsOf = (n: number) => n % 10;

export const apply = (op: ColumnOp, a: number, b: number) => calc(a, b, op);

export const answerOf = (p: ColumnProblem) => apply(p.op, p.a, p.b);

/** True when some column carries (+) or borrows (−): never in S4. */
export function needsRegrouping(op: ColumnOp, a: number, b: number): boolean {
	if (op === '+') return unitsOf(a) + unitsOf(b) > 9 || tensOf(a) + tensOf(b) > 9;
	return unitsOf(a) < unitsOf(b) || tensOf(a) < tensOf(b);
}

/** True when the units of a sum pass 9, so they carry 1 ten: never in S4. */
export const carries = (op: ColumnOp, a: number, b: number) => op === '+' && unitsOf(a) + unitsOf(b) > 9;

const valid = (op: ColumnOp, a: number, b: number) => !needsRegrouping(op, a, b) && apply(op, a, b) >= 1;

/** Draws a and b until they fit S4: no Regrouping and an answer of at least 1. */
function draw(seed: number, op: ColumnOp, pickA: (r: () => number) => number, pickB: (r: () => number) => number) {
	const r = rng(seed);
	for (;;) {
		const a = pickA(r);
		const b = pickB(r);
		if (valid(op, a, b)) return { op, a, b };
	}
}

/** A two-digit number ± a one-digit number (`digits` 1) or a two-digit number with units (`digits` 2). */
export function generateColumn(seed: number, op: ColumnOp, digits: 1 | 2): Extract<ColumnProblem, { type: 'column' }> {
	const pickB = digits === 1 ? (r: () => number) => between(r, 1, 9) : (r: () => number) => 10 * between(r, 1, 8) + between(r, 1, 9);
	return { type: 'column', ...draw(seed, op, (r) => between(r, 11, 98), pickB) };
}

/** Small numbers whose blocks fit on screen: up to 5 rods in a, up to 3 in b. */
export function generateBlocks(seed: number, op: ColumnOp): Extract<ColumnProblem, { type: 'blocks' }> {
	return {
		type: 'blocks',
		...draw(
			seed,
			op,
			(r) => between(r, 21, 58),
			(r) => 10 * between(r, 1, 3) + between(r, 1, 5)
		)
	};
}

/** A number with units ± a whole number of tens. */
export function generateTens(seed: number, op: ColumnOp): Extract<ColumnProblem, { type: 'tens' }> {
	return {
		type: 'tens',
		...draw(
			seed,
			op,
			(r) => 10 * between(r, 1, 8) + between(r, 1, 9),
			(r) => 10 * between(r, 1, 8)
		)
	};
}

/** Two two-digit numbers, for splitting into tens and units in your head. */
export function generateSplit(seed: number, op: ColumnOp): Extract<ColumnProblem, { type: 'split' }> {
	return { ...generateColumn(seed, op, 2), type: 'split' };
}

const n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
const verb = (k: number, one: string, many: string) => (k === 1 ? one : many);

/** Word problems set in Spain, by operation. No money. */
export const STORIES: Record<ColumnOp, ((a: number, b: number) => string)[]> = {
	'+': [
		(a, b) =>
			`En la biblioteca del cole hay ${a} cuentos. Este mes ${b === 1 ? 'llega 1 cuento nuevo' : `llegan ${b} cuentos nuevos`}. ¿Cuántos cuentos hay ahora?`,
		(a, b) => `Lucía tiene ${a} cromos en el álbum. Su abuela le regala ${n(b, 'cromo', 'cromos')} más. ¿Cuántos cromos tiene ahora?`,
		(a, b) => `En el polideportivo hay ${a} niñas nadando. ${verb(b, 'Llega', 'Llegan')} ${n(b, 'niña', 'niñas')} más. ¿Cuántas niñas hay en la piscina?`
	],
	'-': [
		(a, b) =>
			`En el árbol de la plaza hay ${a} gorriones. ${verb(b, 'Sale volando', 'Salen volando')} ${n(b, 'gorrión', 'gorriones')}. ¿Cuántos gorriones quedan?`,
		(a, b) => `Hugo tiene ${a} canicas. Pierde ${n(b, 'canica', 'canicas')} en el recreo. ¿Cuántas canicas le quedan?`,
		(a, b) => `En la caja hay ${a} croquetas para la fiesta. Nos comemos ${n(b, 'croqueta', 'croquetas')}. ¿Cuántas croquetas quedan?`
	]
};

export const storyText = (p: Extract<ColumnProblem, { type: 'story' }>) => STORIES[p.op][p.story](p.a, p.b);

export function generateStory(seed: number, op: ColumnOp): Extract<ColumnProblem, { type: 'story' }> {
	const r = rng(seed + 7);
	const { a, b } = generateColumn(seed, op, r() < 0.4 ? 1 : 2);
	return { type: 'story', op, a, b, story: between(r, 0, STORIES[op].length - 1) };
}

/** S5: a + b with an answer of at most 99 that carries (or, with `carry` false, doesn't). */
function drawCarry(seed: number, pickA: (r: () => number) => number, pickB: (r: () => number) => number, carry = true) {
	const r = rng(seed);
	for (;;) {
		const a = pickA(r);
		const b = pickB(r);
		if (a + b <= 99 && carries('+', a, b) === carry && (carry || valid('+', a, b))) return { op: '+' as const, a, b };
	}
}

const twoDigits = (r: () => number) => 10 * between(r, 1, 8) + between(r, 1, 9);

/** S5: a two-digit number + a one-digit number (`digits` 1) or a two-digit number with units (`digits` 2). */
export function generateCarryColumn(seed: number, digits: 1 | 2, carry = true): Extract<ColumnProblem, { type: 'column' }> {
	return { type: 'column', ...drawCarry(seed, (r) => between(r, 11, 98), digits === 1 ? (r) => between(r, 2, 9) : twoDigits, carry), carryRow: true };
}

/** S5: blocks that fit on screen, up to 5 rods in a and 3 in b, whose cubes make a new ten. */
export function generateCarryBlocks(seed: number): Extract<ColumnProblem, { type: 'blocks' }> {
	return {
		type: 'blocks',
		...drawCarry(
			seed,
			(r) => 10 * between(r, 1, 5) + between(r, 1, 9),
			(r) => 10 * between(r, 1, 3) + between(r, 1, 9)
		)
	};
}

/** S5: two two-digit numbers to split in your head, the units making a new ten. */
export function generateCarrySplit(seed: number): Extract<ColumnProblem, { type: 'split' }> {
	const { op, a, b } = generateCarryColumn(seed, 2);
	return { type: 'split', op, a, b };
}

/** S5: a word problem that adds with a carry. */
export function generateCarryStory(seed: number): Extract<ColumnProblem, { type: 'story' }> {
	const r = rng(seed + 7);
	const { a, b } = generateCarryColumn(seed, r() < 0.4 ? 1 : 2);
	return { type: 'story', op: '+', a, b, story: between(r, 0, STORIES['+'].length - 1) };
}

/** Tens of one number with units of the other: 34 + 25 → (3 + 5) tens and (4 + 2) units. */
function crossed(op: ColumnOp, a: number, b: number): number | null {
	const t = apply(op, tensOf(a), unitsOf(b));
	const u = apply(op, unitsOf(a), tensOf(b));
	return t >= 0 && u >= 0 && t <= 9 && u <= 9 ? 10 * t + u : null;
}

export function diagnoseColumn(p: ColumnProblem, answer: number): ColumnMistake {
	const { op, a, b } = p;
	const c = answerOf(p);
	if (answer === c) return 'column:unknown';
	if (answer === apply(op === '+' ? '-' : '+', a, b)) return 'column:wrong-op';
	if (carries(op, a, b)) {
		if (answer === c - 10) return 'column:forgot-carry';
		if (answer === 100 * (tensOf(a) + tensOf(b)) + unitsOf(a) + unitsOf(b)) return 'column:units-two-digits';
		if (answer === c - 9 || answer === c + 90) return 'column:carry-wrong-column';
	}
	// The ones of a one-digit number under the tens, or a whole ten's digit under the units.
	if (b < 10 && answer === apply(op, a, 10 * b)) return 'column:misaligned';
	if (b % 10 === 0 && answer === apply(op, a, tensOf(b))) return 'column:misaligned';
	if (b >= 10 && b % 10 !== 0) {
		if (answer === crossed(op, a, b)) return 'column:mixed-places';
		if (op === '+' && answer === tensOf(a) + unitsOf(a) + tensOf(b) + unitsOf(b)) return 'column:mixed-places';
	}
	// Reserved: S4 never borrows, so this is unreachable there.
	if (op === '-' && needsRegrouping(op, a, b)) {
		const flipped = 10 * Math.abs(tensOf(a) - tensOf(b)) + Math.abs(unitsOf(a) - unitsOf(b));
		if (answer === flipped) return 'column:smaller-from-larger';
	}
	if (Math.abs(answer - c) === 10) return 'column:off-by-ten';
	return 'column:unknown';
}
