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
	| { type: 'story'; a: number; b: number; story: number }
	/** X8: b × a with a two-digit b, split by place value: 26 × 34 = 6 × 34 + 20 × 34. */
	| { type: 'partials'; a: number; b: number }
	/** X8: b × a in columns with two partial products, the second shifted one place, and their sum. */
	| { type: 'long'; a: number; b: number }
	/** X8: about how much, b rounded to the ten and a to the hundred (26 × 312 → 30 × 300). */
	| { type: 'long-estimate'; a: number; b: number }
	/** X8: a word problem, STORIES[story] with b groups of a and a two-digit b. */
	| { type: 'long-story'; a: number; b: number; story: number };

/** The X8 problems: a two-digit b. */
export type LongMulX8Problem = Extract<LongMulProblem, { type: 'partials' | 'long' | 'long-estimate' | 'long-story' }>;
export const isX8 = (p: LongMulProblem): p is LongMulX8Problem =>
	p.type === 'partials' || p.type === 'long' || p.type === 'long-estimate' || p.type === 'long-story';

export const LONG_MUL_MISTAKES = [
	/** A carry never added to the next column; the last column written whole (3 × 27 → 61). */
	'long-multiplication:forgot-carry',
	/** The carry added to the digit before multiplying (3 × 27 → 3 × (2 + 2) → 121). */
	'long-multiplication:carry-before-multiply',
	/** Each column's whole product written down instead of carrying (3 × 27 → 6 | 21 → 621). */
	'long-multiplication:carry-written',
	/** Only the units multiplied; the other digits copied down with any carry added (3 × 27 → 41, or just 21). */
	'long-multiplication:units-only',
	/** The zeros of whole tens or hundreds dropped (3 × 40 → 12). */
	'long-multiplication:lost-zeros',
	/** A table fact wrong by one row in the units, tens or hundreds column (3 × 7 → 24). */
	'long-multiplication:table-fact-units',
	'long-multiplication:table-fact-tens',
	'long-multiplication:table-fact-hundreds',
	/** Added instead of multiplied (3 × 27 → 30). */
	'long-multiplication:wrong-op',
	'long-multiplication:unknown',
	/** X8: the second partial product written under the first, not shifted one place (26 × 34 → 204 + 68). */
	'long-multiplication:not-shifted',
	/** X8: the second row multiplied by the units digit again (26 × 34 → 204 + 2040). */
	'long-multiplication:units-twice',
	/** X8: the first row's carries added again in the second row. */
	'long-multiplication:carries-reused',
	/** X8: the partial products added without carrying (456 + 2280 → 2636). */
	'long-multiplication:partials-added-wrong'
] as const;

export type LongMulMistake = (typeof LONG_MUL_MISTAKES)[number];

type Known = Exclude<LongMulMistake, 'long-multiplication:unknown'>;
const X8_MISTAKES = LONG_MUL_MISTAKES.slice(LONG_MUL_MISTAKES.indexOf('long-multiplication:unknown') + 1) as Known[];

/**
 * When an answer fits two faulty algorithms, the first one here names it: X8's slips with the two rows first (they
 * never apply to X7's one-digit problems, so X7's diagnosis is unchanged), then the carry before a table fact.
 */
export const PRECEDENCE: Known[] = [
	...X8_MISTAKES,
	...(LONG_MUL_MISTAKES.filter((m) => m !== 'long-multiplication:unknown' && !X8_MISTAKES.includes(m as Known)) as Known[])
];

export const TABLE_FACT: LongMulMistake[] = [
	'long-multiplication:table-fact-units',
	'long-multiplication:table-fact-tens',
	'long-multiplication:table-fact-hundreds'
];

/** a rounded to the nearest hundred. */
export const estimateOf = (a: number) => Math.round(a / 100) * 100;

/** b rounded to the nearest ten. */
export const roundTens = (b: number) => Math.round(b / 10) * 10;

/** The factor the child multiplies: a itself, or a rounded to the hundred when estimating. */
export const factorOf = (p: LongMulProblem) => (p.type === 'estimate' || p.type === 'long-estimate' ? estimateOf(p.a) : p.a);

/** Whole tens or hundreds: its place (1 or 2) and how many; null for any other number. */
export function wholePlace(x: number): { place: 1 | 2; k: number } | null {
	if (x % 100 === 0 && x < 1000) return { place: 2, k: x / 100 };
	if (x % 10 === 0 && x < 100) return { place: 1, k: x / 10 };
	return null;
}

export function answerOf(p: LongMulProblem): number {
	if (p.type === 'long-estimate') return roundTens(p.b) * estimateOf(p.a);
	return p.type === 'estimate' ? p.b * estimateOf(p.a) : p.b * p.a;
}

/** b × a as Spain writes it (X8): the first row is a × the units of b, the second a × its tens, shifted one place. */
export function partialProducts(a: number, b: number) {
	const units = b % 10;
	const tens = Math.floor(b / 10);
	return { units, tens, first: a * units, second: a * tens, shifted: 10 * a * tens, total: a * b };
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
function joinColumns(values: number[]): number {
	let out = '';
	values.forEach((v, i) => (out = (i === values.length - 1 ? String(v) : String(v % 10)) + out));
	return Number(out);
}

/** Runs a column algorithm whose next carry is floor(value / 10): `col` gives a column's value from its digit and carry. */
function runColumns(digits: number[], col: (d: number, carry: number, place: number) => number): number {
	let carry = 0;
	const values = digits.map((d, i) => {
		const v = col(d, carry, i);
		carry = Math.floor(v / 10);
		return v;
	});
	return joinColumns(values);
}

/** Adds column by column, units first, dropping every carry; the last column written whole. */
function addWithoutCarry(x: number, y: number): number {
	const xs = digitsOf(x);
	const ys = digitsOf(y);
	const n = Math.max(xs.length, ys.length);
	return joinColumns(Array.from({ length: n }, (_, i) => (xs[i] ?? 0) + (ys[i] ?? 0)));
}

/** X8's faulty algorithms, over each row of b × a and their sum. */
function faultyX8(p: LongMulX8Problem): Record<Known, number[]> {
	const { a, b } = p;
	const right = answerOf(p);
	const wrongOnly = (xs: number[]) => [...new Set(xs)].filter((x) => x !== right && x >= 0);
	const out = Object.fromEntries(PRECEDENCE.map((m) => [m, [] as number[]])) as Record<Known, number[]>;
	if (p.type === 'long-estimate') {
		out['long-multiplication:lost-zeros'] = wrongOnly([10, 100].filter((k) => right % k === 0).map((k) => right / k));
		return out;
	}
	const { units, tens, first, second } = partialProducts(a, b);
	const ds = digitsOf(a);
	const carriesIn = columnSteps(a, units).map((s) => s.carryIn);
	out['long-multiplication:not-shifted'] = wrongOnly([first + second]);
	out['long-multiplication:units-twice'] = wrongOnly([first + 10 * first]);
	out['long-multiplication:carries-reused'] = wrongOnly(
		carriesIn.some((c) => c > 0) ? [first + 10 * runColumns(ds, (d, c, i) => d * tens + c + carriesIn[i])] : []
	);
	out['long-multiplication:partials-added-wrong'] = wrongOnly([addWithoutCarry(first, 10 * second)]);
	const perRow = PRECEDENCE.filter((m) => !X8_MISTAKES.includes(m) && m !== 'long-multiplication:wrong-op' && m !== 'long-multiplication:lost-zeros');
	const rowUnits = faultyProducts({ type: 'column', a, b: units });
	const rowTens = faultyProducts({ type: 'column', a, b: tens });
	for (const m of perRow) out[m] = wrongOnly([...rowUnits[m].map((v) => v + 10 * second), ...rowTens[m].map((v) => first + 10 * v)]);
	out['long-multiplication:wrong-op'] = wrongOnly([a + b]);
	return out;
}

/** The answers each faulty algorithm gives, simulated over the digits of a; never the right product. */
export function faultyProducts(p: LongMulProblem): Record<Known, number[]> {
	if (isX8(p)) return faultyX8(p);
	const { a, b } = p;
	const right = answerOf(p);
	const factor = factorOf(p);
	const ds = digitsOf(factor);
	const wrongOnly = (xs: number[]) => [...new Set(xs)].filter((x) => x !== right && x >= 0);

	const tableFact = (place: number) => {
		if (place >= ds.length) return [];
		const d = ds[place];
		const facts = [(d - 1) * b, (d + 1) * b, d * (b - 1), d * (b + 1)].filter((f) => f >= 0 && f !== d * b);
		return facts.map((f) => runColumns(ds, (x, c, i) => (i === place ? f : x * b) + c));
	};
	const zeros = [10, 100].filter((k) => right % k === 0 && right > 0).map((k) => right / k);
	return {
		'long-multiplication:forgot-carry': wrongOnly([runColumns(ds, (d) => d * b)]),
		'long-multiplication:carry-before-multiply': wrongOnly([runColumns(ds, (d, c) => (d + c) * b)]),
		'long-multiplication:carry-written': wrongOnly([
			Number(
				ds
					.map((d) => d * b)
					.reverse()
					.join('')
			)
		]),
		'long-multiplication:units-only': wrongOnly([runColumns(ds, (d, c, i) => (i === 0 ? d * b : d + c)), ds[0] * b]),
		'long-multiplication:lost-zeros': wrongOnly(p.type === 'tens' || p.type === 'estimate' ? zeros : []),
		'long-multiplication:table-fact-units': wrongOnly(tableFact(0)),
		'long-multiplication:table-fact-tens': wrongOnly(tableFact(1)),
		'long-multiplication:table-fact-hundreds': wrongOnly(tableFact(2)),
		'long-multiplication:wrong-op': wrongOnly([factor + b]),
		'long-multiplication:not-shifted': [],
		'long-multiplication:units-twice': [],
		'long-multiplication:carries-reused': [],
		'long-multiplication:partials-added-wrong': []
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

/**
 * X8's column sheet for b × a: three rows of `width` places (the first partial product, the second shifted one place
 * with its units left blank, and the sum), then a carry cell per row and place. Cell `r * width + place` is a digit,
 * `3 * width + r * width + place` a carry. Only the cells the product needs are typed, units first, each carry just
 * before the column it goes to. `correct` holds each cell's digit.
 */
export function longSheet(a: number, b: number) {
	const width = String(a).length + 2;
	const { units, tens, first, shifted, total } = partialProducts(a, b);
	const order: number[] = [];
	const correct: string[] = Array(6 * width).fill('');
	const digit = (r: number, place: number, d: number) => {
		order.push(r * width + place);
		correct[r * width + place] = String(d);
	};
	const carry = (r: number, place: number, c: number) => {
		if (c === 0) return;
		order.push(3 * width + r * width + place);
		correct[3 * width + r * width + place] = String(c);
	};
	const row = (r: number, m: number, shift: number) => {
		const steps = columnSteps(a, m);
		const value = a * m;
		for (let i = 0; i < String(value).length; i++) {
			if (i > 0 && i < steps.length) carry(r, i + shift, steps[i - 1].carryOut);
			digit(r, i + shift, Math.floor(value / 10 ** i) % 10);
		}
	};
	row(0, units, 0);
	row(1, tens, 1);
	let c = 0;
	for (let i = 0; i < String(total).length; i++) {
		if (i > 0) carry(2, i, c);
		const sum = (Math.floor(first / 10 ** i) % 10) + (Math.floor(shifted / 10 ** i) % 10) + c;
		c = Math.floor(sum / 10);
		digit(2, i, sum % 10);
	}
	return { width, cells: 6 * width, order, correct };
}

/** The product on the X8 sheet: the sum row only, never the partial products or the carries. Null while its units are missing. */
export function longSheetProduct(typed: string[], width: number): number | null {
	const sum = typed.slice(2 * width, 3 * width);
	if (sum[0] === '') return null;
	return Number(sum.reverse().join(''));
}

/** Word problems: b groups of a, every noun plural (b ≥ 2, a ≥ 12). */
export const STORIES: ((a: number, b: number) => string)[] = [
	(a, b) => `En una caja caben ${a} lápices. ¿Cuántos lápices hay en ${b} cajas llenas?`,
	(a, b) => `Un autobús lleva ${a} pasajeros. ¿Cuántos pasajeros llevan ${b} autobuses iguales?`,
	(a, b) => `Cada libro tiene ${a} páginas. ¿Cuántas páginas tienen ${b} libros iguales?`,
	(a, b) => `Un tren tiene ${a} asientos. ¿Cuántos asientos hay en ${b} trenes iguales?`,
	(a, b) => `Marta camina ${a} metros cada día. ¿Cuántos metros camina en ${b} días?`
];

export const storyText = (p: Extract<LongMulProblem, { type: 'story' | 'long-story' }>) => STORIES[p.story](p.a, p.b);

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
	return {
		type: 'story',
		a,
		b,
		story: pick(
			rng(seed + 7),
			STORIES.map((_, i) => i)
		)
	};
}

/** A two-digit b whose units, 2 to 9, carry with a's units. */
function twoDigitB(r: () => number, a: number): number {
	for (;;) {
		const b = 10 * between(r, 1, 9) + between(r, 2, 9);
		if ((a % 10) * (b % 10) >= 10) return b;
	}
}

/** X8: b × a two-digit numbers, to split into b's units and tens. */
export function generateLongMulPartials(seed: number): Extract<LongMulProblem, { type: 'partials' }> {
	const { a, b } = generateLongMulLong(seed, 2);
	return { type: 'partials', a, b };
}

/** X8: b × a in columns, b of two digits and a of `digits` 2 or 3 (product ≤ 98 901, N5). */
export function generateLongMulLong(seed: number, digits: 2 | 3): Extract<LongMulProblem, { type: 'long' }> {
	const r = rng(seed);
	for (;;) {
		const a = digits === 2 ? between(r, 12, 99) : between(r, 101, 999);
		if (a % 10 < 2) continue;
		return { type: 'long', a, b: twoDigitB(r, a) };
	}
}

/** X8: about how much, a three-digit a and a two-digit b, never on a tie or rounding to 100 or 1000. */
export function generateLongMulLongEstimate(seed: number): Extract<LongMulProblem, { type: 'long-estimate' }> {
	const r = rng(seed);
	for (;;) {
		const a = between(r, 111, 949);
		const b = between(r, 12, 94);
		if (a % 10 === 0 || b % 10 < 2 || b % 10 === 5 || a % 100 === 50) continue;
		return { type: 'long-estimate', a, b };
	}
}

/** X8: a word problem, b of two digits and a of `digits`. */
export function generateLongMulLongStory(seed: number, digits: 2 | 3): Extract<LongMulProblem, { type: 'long-story' }> {
	const { a, b } = generateLongMulLong(seed, digits);
	return {
		type: 'long-story',
		a,
		b,
		story: pick(
			rng(seed + 7),
			STORIES.map((_, i) => i)
		)
	};
}
