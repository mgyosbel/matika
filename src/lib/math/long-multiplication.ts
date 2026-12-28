import { between, pick, rng } from './random';

/**
 * Multiplying by one digit (X7 Multiplicar por una cifra): b × a, with a of two or three digits and b from 2 to 9,
 * the product at most 9999 (N4). Written as Spain does (ADR 0001): a on top, × b below it under the units, a line,
 * the product; each column writes one digit and the carry, a single digit, goes small above the next column (as S5
 * writes its carried 1). b × a reads «b por a», b groups of a (GLOSSARY Equal groups).
 */

export type LongMulProblem =
	/** b × whole tens or hundreds (3 × 40, 3 × 200): b times 4 tens is 12 tens. */
	| { type: 'tens'; a: number; b: number }
	/** b × a split by place value: 3 × 24 = 3 × 20 + 3 × 4. */
	| { type: 'split'; a: number; b: number }
	/** b × a in columns, the carries written small above. */
	| { type: 'column'; a: number; b: number }
	/** About how much: b × a with a rounded to the nearest hundred (3 × 212 → 3 × 200). */
	| { type: 'estimate'; a: number; b: number }
	/** A word problem: STORIES[story] with b groups of a. */
	| { type: 'story'; a: number; b: number; story: number };

export const LONG_MUL_MISTAKES = [
	/** A carry never added to the next column; the last column written whole (3 × 27 → 61). */
	'long-multiplication:forgot-carry',
	/** The carry added to the digit before multiplying (3 × 27 → 3 × (2 + 2) → 121). */
	'long-multiplication:carry-before-multiply',
	/** Each column's whole product written down instead of carrying (3 × 27 → 6 | 21 → 621). */
	'long-multiplication:carry-written',
	/** Only the units multiplied; the other digits copied down (3 × 27 → 41, or just 21). */
	'long-multiplication:units-only',
	/** The zeros of whole tens or hundreds dropped (3 × 40 → 12). */
	'long-multiplication:lost-zeros',
	/** A table fact wrong by one row in the units, tens or hundreds column (3 × 7 → 24). */
	'long-multiplication:table-fact-units',
	'long-multiplication:table-fact-tens',
	'long-multiplication:table-fact-hundreds',
	/** Added instead of multiplied (3 × 27 → 30). */
	'long-multiplication:wrong-op',
	'long-multiplication:unknown'
] as const;

export type LongMulMistake = (typeof LONG_MUL_MISTAKES)[number];

/** When an answer fits two faulty algorithms, the first one here names it: the carry slips before a table fact. */
export const PRECEDENCE = LONG_MUL_MISTAKES.filter((m) => m !== 'long-multiplication:unknown') as Exclude<
	LongMulMistake,
	'long-multiplication:unknown'
>[];

export const TABLE_FACT: LongMulMistake[] = [
	'long-multiplication:table-fact-units',
	'long-multiplication:table-fact-tens',
	'long-multiplication:table-fact-hundreds'
];

/** a rounded to the nearest hundred. */
export const estimateOf = (a: number) => Math.round(a / 100) * 100;

export function answerOf(p: LongMulProblem): number {
	return p.type === 'estimate' ? p.b * estimateOf(p.a) : p.b * p.a;
}

/** The digits of n, units first. */
export const digitsOf = (n: number) => String(n).split('').reverse().map(Number);

export type ColumnStep = { place: number; digit: number; fact: number; carryIn: number; value: number; write: number; carryOut: number };

/** The column algorithm, units first: digit × b, plus the carry, writes one digit and carries the rest. */
export function columnSteps(a: number, b: number): ColumnStep[] {
	let carry = 0;
	return digitsOf(a).map((digit, place) => {
		const fact = digit * b;
		const value = fact + carry;
		const step = { place, digit, fact, carryIn: carry, value, write: value % 10, carryOut: Math.floor(value / 10) };
		carry = step.carryOut;
		return step;
	});
}

/** Builds a product from each column's value, units first: one digit per column, the last column whole. */
function written(values: number[]): number {
	let out = '';
	values.forEach((v, i) => (out = (i === values.length - 1 ? String(v) : String(v % 10)) + out));
	return Number(out);
}

/** Runs a column algorithm whose next carry is floor(value / 10): `col` gives a column's value from its digit and carry. */
function run(digits: number[], col: (d: number, carry: number, place: number) => number): number {
	let carry = 0;
	const values = digits.map((d, i) => {
		const v = col(d, carry, i);
		carry = Math.floor(v / 10);
		return v;
	});
	return written(values);
}

/** The answers each faulty algorithm gives, simulated over the digits of a; never the right product. */
export function faultyProducts(p: LongMulProblem): Record<Exclude<LongMulMistake, 'long-multiplication:unknown'>, number[]> {
	const { a, b } = p;
	const right = answerOf(p);
	const factor = p.type === 'estimate' ? estimateOf(a) : a;
	const ds = digitsOf(factor);
	const keep = (xs: number[]) => [...new Set(xs)].filter((x) => x !== right && x >= 0);

	const tableFact = (place: number) => {
		if (place >= ds.length) return [];
		const d = ds[place];
		const facts = [(d - 1) * b, (d + 1) * b, d * (b - 1), d * (b + 1)].filter((f) => f >= 0 && f !== d * b);
		return facts.map((f) => run(ds, (x, c, i) => (i === place ? f : x * b) + c));
	};
	const zeros = [10, 100].filter((k) => right % k === 0 && right > 0).map((k) => right / k);
	return {
		'long-multiplication:forgot-carry': keep([run(ds, (d) => d * b)]),
		'long-multiplication:carry-before-multiply': keep([run(ds, (d, c) => (d + c) * b)]),
		'long-multiplication:carry-written': keep([Number(ds.map((d) => d * b).reverse().join(''))]),
		'long-multiplication:units-only': keep([run(ds, (d, c, i) => (i === 0 ? d * b : d + c)), ds[0] * b]),
		'long-multiplication:lost-zeros': keep(p.type === 'tens' || p.type === 'estimate' ? zeros : []),
		'long-multiplication:table-fact-units': keep(tableFact(0)),
		'long-multiplication:table-fact-tens': keep(tableFact(1)),
		'long-multiplication:table-fact-hundreds': keep(tableFact(2)),
		'long-multiplication:wrong-op': keep([factor + b])
	};
}

/** A wrong answer's mistake: the first faulty algorithm in PRECEDENCE that gives it. */
export function diagnoseLongMul(p: LongMulProblem, answer: number): LongMulMistake {
	const f = faultyProducts(p);
	return PRECEDENCE.find((m) => f[m].includes(answer)) ?? 'long-multiplication:unknown';
}

/** The answer row of the column sheet: one cell per place up to one past a's digits, then a carry cell per place of a above the units. */
export function productSheet(a: number, b: number) {
	const steps = columnSteps(a, b);
	const width = steps.length + 1;
	const order: number[] = [0];
	for (let place = 1; place < width; place++) {
		if (place < steps.length && steps[place - 1].carryOut > 0) order.push(width + place);
		order.push(place);
	}
	return { width, cells: width + steps.length, order, steps };
}

/** The product typed on the sheet, carries never counted. Null while the units are missing. */
export function sheetProduct(typed: string[], width: number): number | null {
	if (typed[0] === '') return null;
	return Number(typed.slice(0, width).reverse().join(''));
}

/** Word problems: b groups of a, every noun plural (b ≥ 2, a ≥ 12). */
export const STORIES: ((a: number, b: number) => string)[] = [
	(a, b) => `En una caja caben ${a} lápices. ¿Cuántos lápices hay en ${b} cajas llenas?`,
	(a, b) => `Un autobús lleva ${a} pasajeros. ¿Cuántos pasajeros llevan ${b} autobuses iguales?`,
	(a, b) => `Cada libro tiene ${a} páginas. ¿Cuántas páginas tienen ${b} libros iguales?`,
	(a, b) => `Un tren tiene ${a} asientos. ¿Cuántos asientos hay en ${b} trenes iguales?`,
	(a, b) => `Marta camina ${a} metros cada día. ¿Cuántos metros camina en ${b} días?`
];

export const storyText = (p: Extract<LongMulProblem, { type: 'story' }>) => STORIES[p.story](p.a, p.b);

const carriesSomewhere = (a: number, b: number) => columnSteps(a, b).some((s) => s.carryOut > 0);

/** b × whole tens (`place` 1: 3 × 40) or hundreds (`place` 2: 3 × 200), most passing 9 tens or hundreds. */
export function generateLongMulTens(seed: number, place: 1 | 2): Extract<LongMulProblem, { type: 'tens' }> {
	const r = rng(seed);
	const b = between(r, 2, 9);
	const k = between(r, 2, 9);
	return { type: 'tens', a: k * 10 ** place, b };
}

/** b × a two-digit number with units, to split into tens and units. */
export function generateLongMulSplit(seed: number): Extract<LongMulProblem, { type: 'split' }> {
	const r = rng(seed);
	return { type: 'split', a: 10 * between(r, 1, 9) + between(r, 1, 9), b: between(r, 2, 9) };
}

/** b × a with `digits` 2 (the units always carry) or 3 (some column carries, product ≤ 9999). */
export function generateLongMulColumn(seed: number, digits: 2 | 3): Extract<LongMulProblem, { type: 'column' }> {
	const r = rng(seed);
	for (;;) {
		const b = between(r, 2, 9);
		const a = digits === 2 ? between(r, 12, 99) : between(r, 101, 999);
		if (a * b > 9999 || a % 10 === 0) continue;
		if (digits === 2 ? (a % 10) * b >= 10 : carriesSomewhere(a, b)) return { type: 'column', a, b };
	}
}

/** About how much: a a few tens from a whole hundred, never on it. */
export function generateLongMulEstimate(seed: number): Extract<LongMulProblem, { type: 'estimate' }> {
	const r = rng(seed);
	const h = between(r, 1, 9);
	const off = between(r, 1, 40) * (h > 1 && r() < 0.5 ? -1 : 1);
	return { type: 'estimate', a: h * 100 + off, b: between(r, 2, 9) };
}

/** A word problem with a two- or three-digit a. */
export function generateLongMulStory(seed: number, digits: 2 | 3): Extract<LongMulProblem, { type: 'story' }> {
	const { a, b } = generateLongMulColumn(seed, digits);
	return { type: 'story', a, b, story: pick(rng(seed + 7), STORIES.map((_, i) => i)) };
}
