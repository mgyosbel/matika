import { tables, type TablesDemo } from '$lib/activities/tables/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateMissing,
	generatePattern,
	generateProduct,
	generateStrategy,
	generateTurn,
	planOf,
	X4_TABLES,
	type ProductAsk,
	type Strategy,
	type StrategyTable,
	type Table,
	type TablesProblem
} from '$lib/math/tables';
import { explore, MISSING_TEXT, NINE_PATTERN_TEXT, PRODUCT_TEXT, rows, step, STRATEGY_TEXT, TURN_TEXT } from './tables-steps';
import { defineUnit } from './unit';

const crossed = (r: number, caption: string): TablesDemo => ({ picture: { rows: r, cols: 10, counts: true, split: 9, crossed: 1 }, caption });

/** Unit X4 · Tablas del 7, 8 y 9: ×8 by doubling three times, ×9 as ×10 less one group, ×7 as ×5 and ×2, the order, the missing factor and word problems. */
export function unitX4(seed = Date.now()): Unit<TablesProblem, TablesDemo> {
	const product = (s: number, support: Support, ask: ProductAsk, t?: Table) =>
		step(PRODUCT_TEXT[ask][support], support, generateProduct(seed + s, ask, t, X4_TABLES));
	const strategy = (s: number, support: Support, t: StrategyTable, how: Strategy) =>
		step(STRATEGY_TEXT[planOf({ t, how })][support], support, generateStrategy(seed + s, t, how));
	const pattern = (s: number, support: Support) => step(NINE_PATTERN_TEXT[support], support, generatePattern(seed + s, 9));
	const turn = (s: number, support: Support) => step(TURN_TEXT[support], support, generateTurn(seed + s, undefined, X4_TABLES));
	const missing = (s: number, support: Support) => step(MISSING_TEXT[support], support, generateMissing(seed + s, undefined, X4_TABLES));

	return {
		id: 'x4',
		title: 'Tablas del 7, 8 y 9',
		lessons: [
			{
				id: 'x4-l1',
				title: 'El 8: doble, doble y doble',
				steps: [
					explore('La tabla del 8 son grupos de 8: 8, 16, 24. 3 grupos de 8 son 3 × 8 = 24.', rows(3, 8, '3 × 8 = 24')),
					explore('3 × 8 es el doble del doble del doble. 3 × 2 = 6, 3 × 4 = 6 + 6 = 12, y 3 × 8 = 12 + 12 = 24.', rows(3, 8, '6 · 12 · 24', 4)),
					strategy(1, 'guided', 8, 'double'),
					strategy(2, 'guided', 8, 'double'),
					strategy(3, 'independent', 8, 'double'),
					product(4, 'independent', 'times', 8),
					strategy(5, 'independent', 8, 'double'),
					product(6, 'independent', 'times', 8),
					strategy(7, 'paper', 8, 'double')
				]
			},
			{
				id: 'x4-l2',
				title: 'El 9: diez menos uno en cada grupo',
				steps: [
					explore(
						'4 × 9 son 4 grupos de 9. Es como 4 grupos de 10 quitando 1 en cada grupo: 4 × 10 = 40, y quitamos 4. 40 − 4 = 36.',
						crossed(4, '40 − 4 = 36')
					),
					explore('Ojo: quitamos 1 de cada grupo, así que quitamos 4, no 1. 4 × 9 no es 39.', crossed(4, '4 × 9 = 36')),
					explore('En la tabla del 9, de 1 × 9 a 10 × 9, las cifras de cada número suman 9: 1 + 8 = 9, 2 + 7 = 9, 3 + 6 = 9.', {
						caption: '9, 18, 27, 36, 45, 54, 63, 72, 81, 90'
					}),
					strategy(11, 'guided', 9, 'ten'),
					strategy(12, 'guided', 9, 'ten'),
					pattern(13, 'guided'),
					strategy(14, 'independent', 9, 'ten'),
					pattern(15, 'independent'),
					product(16, 'independent', 'times', 9),
					strategy(17, 'independent', 9, 'ten'),
					strategy(18, 'paper', 9, 'ten')
				]
			},
			{
				id: 'x4-l3',
				title: 'El 7 y lo que ya sabes',
				steps: [
					explore('En cada grupo de 7 hay 5 y 2 más. 4 × 7 es 4 × 5 y 4 × 2: 20 + 8 = 28.', rows(4, 7, '4 × 5 = 20 · 4 × 2 = 8 · 20 + 8 = 28', 5)),
					explore('Muchas ya las sabes: 3 × 7 da lo mismo que 7 × 3, y 7 × 3 = 21 está en la tabla del 3.', rows(7, 3, '3 × 7 = 7 × 3 = 21')),
					strategy(21, 'guided', 7, 'five'),
					product(22, 'guided', 'known'),
					turn(23, 'guided'),
					strategy(24, 'independent', 7, 'five'),
					product(25, 'independent', 'known'),
					turn(26, 'independent'),
					product(27, 'independent', 'times', 7),
					product(28, 'independent', 'known'),
					strategy(29, 'paper', 7, 'five')
				]
			},
			{
				id: 'x4-l4',
				title: 'El número que falta y problemas',
				steps: [
					explore('? × 8 = 40. Contamos de 8 en 8 hasta llegar a 40: 8, 16, 24, 32, 40. Hemos contado 5 veces: 5 × 8 = 40.', rows(5, 8, '5 × 8 = 40')),
					missing(31, 'guided'),
					missing(32, 'guided'),
					product(33, 'guided', 'word'),
					missing(34, 'independent'),
					product(35, 'independent', 'word'),
					missing(36, 'independent'),
					product(37, 'independent', 'word'),
					product(38, 'paper', 'table'),
					product(39, 'paper', 'word')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const PLANS = [
	[8, 'double'],
	[9, 'ten'],
	[7, 'five']
] as const;

const MIX: ((seed: number) => TablesProblem)[] = [
	(s) => generateProduct(s, 'times', 7),
	(s) => generateProduct(s, 'times', 8),
	(s) => generateProduct(s, 'times', 9),
	(s) => {
		const [t, how] = PLANS[Math.abs(s) % PLANS.length];
		return generateStrategy(s, t, how);
	},
	(s) => generateTurn(s, undefined, X4_TABLES),
	(s) => generateProduct(s, 'known', undefined, X4_TABLES),
	(s) => generateMissing(s, undefined, X4_TABLES),
	(s) => generateProduct(s, 'word', undefined, X4_TABLES)
];

/** A product and a strategy can ask the same fact, and n × t is the same fact as t × n: the Reto asks each fact once. */
const factKey = (p: TablesProblem) => (p.type === 'pattern' ? tables.key(p) : `${Math.min(p.n, p.t)} × ${Math.max(p.n, p.t)}`);
const TRIES = 50;

/**
 * Fresh problems for the X4 Unit Check-in (UI: Reto): each table, a strategy, the order, a known fact turned, a missing
 * factor and a word problem. Each slot of MIX keeps its kind and tries new seeds until its fact is new.
 */
export function checkInX4(seed = Date.now()): TablesProblem[] {
	const seen = new Set<string>();
	const slot = (s: number, i: number) => {
		const make = MIX[i % MIX.length];
		let p = make(s);
		for (let k = 1; k < TRIES && seen.has(factKey(p)); k++) p = make(s + k * CHECK_IN_SIZE);
		seen.add(factKey(p));
		return p;
	};
	return checkInProblems(tables, slot, seed, CHECK_IN_SIZE);
}

export const x4 = defineUnit({ activity: tables, unit: unitX4, checkIn: checkInX4 });
