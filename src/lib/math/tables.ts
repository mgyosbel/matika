import type { Expr, GroupsItem } from './groups';
import { between, rng } from './random';

/**
 * The tables of 2, 5 and 10 (X2). Same convention as X1: n × t means n grupos de t, so the table of 5
 * is 1 × 5, 2 × 5 … 10 × 5. ×1 is practised; ×0 is only explained, never asked.
 */
export const TABLES = [2, 5, 10] as const;
/** The tables of 3, 4 and 6 (X3), built on X2's: ×4 is the double of ×2, ×6 the double of ×3 or ×5 and one more. */
export const X3_TABLES = [3, 4, 6] as const;
/** The tables of 7, 8 and 9 (X4): ×8 doubles three times, ×9 is ×10 less one group, ×7 is ×5 and ×2. */
export const X4_TABLES = [7, 8, 9] as const;
/** The tables asked with patterns: X2's, by how their numbers end, and the 9, by its digits adding up to 9. */
export type PatternTable = (typeof TABLES)[number] | 9;
export type Table = (typeof TABLES)[number] | (typeof X3_TABLES)[number] | (typeof X4_TABLES)[number];
/**
 * How a product is worked out from a known table: `double` doubles a smaller table (×4, ×6 and ×8), `five` is
 * n × 5 and the rest of each group (×6 and ×7), `ten` is n × 10 less one from each group (×9).
 */
export type Strategy = 'double' | 'five' | 'ten';
export const MAX_TIMES = 10;

/**
 * How a product is asked: with groups to skip count, as n × t, turned (t × n), as a word problem,
 * as one line of the table written in the notebook, or `known`: n × t with n from 2 to 6, worked out turned
 * as t × n, a fact of an earlier table.
 */
export type ProductAsk = 'skip' | 'times' | 'turned' | 'word' | 'table' | 'known';

export type TablesProblem =
	| { type: 'product'; n: number; t: Table; ask: ProductAsk; item: GroupsItem }
	| { type: 'missing'; n: number; t: Table }
	| { type: 'pattern'; t: PatternTable; options: number[] }
	| { type: 'turn'; n: number; t: Table; options: Expr[] }
	| { type: 'strategy'; n: number; t: StrategyTable; how: Strategy };

export const TABLES_MISTAKES = [
	'tables:added',
	'tables:row-off',
	'tables:other-table',
	'tables:missing-copied',
	'tables:missing-off',
	'tables:not-in-table',
	'tables:other'
] as const;
/** X3's ids, appended after X2's (whose list is frozen). */
export const TABLES_X3_MISTAKES = ['tables:double-once'] as const;
/** X4's ids, appended after X3's. */
export const TABLES_X4_MISTAKES = ['tables:minus-one'] as const;
export type TablesMistake = (typeof TABLES_MISTAKES)[number] | (typeof TABLES_X3_MISTAKES)[number] | (typeof TABLES_X4_MISTAKES)[number];

export const isX3 = (t: Table) => (X3_TABLES as readonly number[]).includes(t);
export const isX4 = (t: Table) => (X4_TABLES as readonly number[]).includes(t);

/**
 * Every strategy, as `<table>-<how>`: where its picture splits each group (`split`) and the known table it starts
 * from (`from`). ×4 is 2 + 2, ×6 as a double 3 + 3, ×6 as ×5 and one more 5 + 1, ×7 5 + 2, ×8 4 + 4 (the
 * last of its three doubles), and ×9 groups of 10 with the 10th taken away.
 */
export type Plan = '4-double' | '6-double' | '6-five' | '7-five' | '8-double' | '9-ten';
export const STRATEGIES: Record<Plan, { split: number; from: number; crossed?: number }> = {
	'4-double': { split: 2, from: 2 },
	'6-double': { split: 3, from: 3 },
	'6-five': { split: 5, from: 5 },
	'7-five': { split: 5, from: 5 },
	'8-double': { split: 4, from: 4 },
	'9-ten': { split: 9, from: 10, crossed: 1 }
};
export type StrategyTable = 4 | 6 | 7 | 8 | 9;

export const planOf = (p: { t: number; how: Strategy }) => `${p.t}-${p.how}` as Plan;

/** How many dots at the end of each group a strategy picture crosses out: ×9 shows groups of 10 with 1 taken away. */
export const crossedOf = (p: TablesProblem & { type: 'strategy' }): number => STRATEGIES[planOf(p)].crossed ?? 0;

/** Where a strategy picture splits each group. */
export const splitOf = (p: TablesProblem & { type: 'strategy' }): number => STRATEGIES[planOf(p)].split;

/** The known product a strategy starts from: n × 2, n × 3, n × 4, n × 5 or n × 10. */
export const startOf = (p: TablesProblem & { type: 'strategy' }) => p.n * STRATEGIES[planOf(p)].from;

/** Whether k is in the table of t (from t × 0 to t × 10): ×10 ends in 0, ×5 in 0 or 5, ×2 is even. */
export const inTable = (t: PatternTable, k: number) => k >= 0 && k % t === 0 && k <= MAX_TIMES * t;

export const valueOf = (e: Expr) => (e.op === '×' ? e.a * e.b : e.a + e.b);

/** «2, 4, 6 … 20»: the table counted from 1 × t up to n × t. */
export const tableCount = (t: number, n = MAX_TIMES) => Array.from({ length: n }, (_, i) => (i + 1) * t).join(', ');

export function answerOf(p: TablesProblem): number {
	switch (p.type) {
		case 'product':
		case 'strategy':
			return p.n * p.t;
		case 'missing':
			return p.n;
		case 'pattern':
			return p.options.findIndex((o) => inTable(p.t, o));
		case 'turn':
			return p.options.findIndex((o) => valueOf(o) === p.n * p.t);
	}
}

/** Right when it is the answer. A product is a number, so the turned product (t × n) is never wrong. */
export function isCorrectTables(p: TablesProblem, answer: number): boolean {
	if (p.type === 'pattern') return p.options[answer] !== undefined && inTable(p.t, p.options[answer]);
	if (p.type === 'turn') return p.options[answer] !== undefined && valueOf(p.options[answer]) === p.n * p.t;
	return answer === answerOf(p);
}

/**
 * A wrong product's mistake. When two patterns give the same number, the first in this order wins, on purpose:
 * added (4 × 2 → 6 is also 3 × 2), row-off (a group more or less either way round, as 6 × 5 → 25 or 36; 1 × 5 → 10 is also 1 × 10), other-table.
 */
function diagnoseProduct(n: number, t: Table, answer: number): TablesMistake {
	if (answer === n + t) return 'tables:added';
	if ([n * t + t, n * t - t, n * t + n, n * t - n].includes(answer)) return 'tables:row-off';
	if (TABLES.some((u) => u !== t && answer === n * u)) return 'tables:other-table';
	return 'tables:other';
}

/**
 * A wrong product of the 3, 4 or 6. When two patterns give the same number, the first in this order wins, on purpose:
 * added (3 × 6 → 9 is also 3 × 3), double-once (2 × 4 → 4 is also a group less; 7 × 6 → 21 is also 7 × 3),
 * row-off (7 × 6 → 35 is ×5 without the extra group; 4 × 3 → 16 is also 4 × 4), other-table.
 */
function diagnoseX3Product(n: number, t: Table, answer: number): TablesMistake {
	if (answer === n + t) return 'tables:added';
	if ((t === 4 || t === 6) && answer === (n * t) / 2) return 'tables:double-once';
	if ([n * t + t, n * t - t, n * t + n, n * t - n].includes(answer)) return 'tables:row-off';
	if ([...TABLES, ...X3_TABLES].some((u) => u !== t && answer === n * u)) return 'tables:other-table';
	return 'tables:other';
}

/**
 * A wrong product of the 7, 8 or 9. When two patterns give the same number, the first in this order wins, on purpose:
 * added, minus-one (10 × 9 → 99 is also a group more), double-once (2 × 8 → 8 is also a group less; 4 × 8 → 16 is also 4 × 4),
 * row-off (6 × 8 → 54 is also 6 × 9), other-table (7 × 7 → 35 is ×5 without its ×2).
 */
function diagnoseX4Product(n: number, t: Table, answer: number): TablesMistake {
	if (answer === n + t) return 'tables:added';
	if (t === 9 && answer === n * 10 - 1) return 'tables:minus-one';
	if (t === 8 && answer === n * 4) return 'tables:double-once';
	if ([n * t + t, n * t - t, n * t + n, n * t - n].includes(answer)) return 'tables:row-off';
	if ([...TABLES, ...X3_TABLES, ...X4_TABLES].some((u) => u !== t && answer === n * u)) return 'tables:other-table';
	return 'tables:other';
}

const diagnoseProductOf = (n: number, t: Table, answer: number) =>
	isX4(t) ? diagnoseX4Product(n, t, answer) : isX3(t) ? diagnoseX3Product(n, t, answer) : diagnoseProduct(n, t, answer);

/** A wrong missing factor's mistake: copying a number of the sentence (t or the product) wins over one row off. */
function diagnoseMissing(n: number, t: Table, answer: number): TablesMistake {
	if (answer === t || answer === n * t) return 'tables:missing-copied';
	if (Math.abs(answer - n) === 1) return 'tables:missing-off';
	return 'tables:other';
}

export function diagnoseTables(p: TablesProblem, answer: number): TablesMistake {
	switch (p.type) {
		case 'product':
		case 'strategy':
			return diagnoseProductOf(p.n, p.t, answer);
		case 'missing':
			return diagnoseMissing(p.n, p.t, answer);
		case 'pattern':
			return 'tables:not-in-table';
		case 'turn': {
			const o = p.options[answer];
			if (!o) return 'tables:other';
			return o.op === '+' ? 'tables:added' : 'tables:row-off';
		}
	}
}

const pick = <T>(r: () => number, xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
const WORD_ITEMS: GroupsItem[] = ['galleta', 'huevo', 'lapiz', 'manzana'];

function shuffle<T>(r: () => number, xs: T[]): T[] {
	for (let i = xs.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[xs[i], xs[j]] = [xs[j], xs[i]];
	}
	return xs;
}

/** A product of one of the tables, n from 1 to 10 (skip counting pictures stop at 6 groups). */
export function generateProduct(seed: number, ask: ProductAsk, table?: Table, among: readonly Table[] = TABLES): TablesProblem {
	const r = rng(seed);
	const t = table ?? pick(r, among);
	const n = between(r, ask === 'skip' || ask === 'known' ? 2 : 1, ask === 'skip' || ask === 'known' ? 6 : MAX_TIMES);
	return { type: 'product', n, t, ask, item: pick(r, WORD_ITEMS) };
}

/** _ × t = product: how many groups. From 2 groups, and never t groups, so the answer is not a number already written. */
export function generateMissing(seed: number, table?: Table, among: readonly Table[] = TABLES): TablesProblem {
	const r = rng(seed);
	const t = table ?? pick(r, among);
	let n = between(r, 2, MAX_TIMES);
	while (n === t) n = between(r, 2, MAX_TIMES);
	return { type: 'missing', n, t };
}

/** «¿Cuál está en la tabla del t?»: one number of the table and two that are not, in the same range. */
export function generatePattern(seed: number, table?: PatternTable): TablesProblem {
	const r = rng(seed);
	const t = table ?? pick(r, TABLES);
	const right = t * between(r, 1, MAX_TIMES);
	const wrong = new Set<number>();
	while (wrong.size < 2) {
		const k = between(r, 1, MAX_TIMES * t);
		if (!inTable(t, k)) wrong.add(k);
	}
	return { type: 'pattern', t, options: shuffle(r, [right, ...wrong]) };
}

/** «¿Qué da lo mismo que n × t?»: t × n, the sum n + t and a row off. Only t × n gives n × t. */
export function generateTurn(seed: number, table?: Table, among: readonly Table[] = TABLES): TablesProblem {
	const r = rng(seed);
	const t = table ?? pick(r, among);
	let n = between(r, 2, 9);
	while (n === t || n + t === n * t) n = between(r, 2, 9);
	const off: Expr = { op: '×', a: t, b: r() < 0.5 ? n + 1 : n - 1 };
	return { type: 'turn', n, t, options: shuffle(r, [{ op: '×', a: t, b: n }, { op: '+', a: n, b: t }, off]) };
}

/** n × t worked out from a known table, from 2 to 8 groups so the picture stays readable. Only the plans in STRATEGIES. */
export function generateStrategy(seed: number, t: StrategyTable, how: Strategy): TablesProblem {
	if (!(planOf({ t, how }) in STRATEGIES)) throw new Error(`×${t} is not worked out with ${how}`);
	const r = rng(seed);
	return { type: 'strategy', n: between(r, 2, 8), t, how };
}
