import { tables, type TablesDemo } from '$lib/activities/tables/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateMissing,
	generateProduct,
	generateStrategy,
	generateTurn,
	planOf,
	X3_TABLES,
	type ProductAsk,
	type Strategy,
	type Table,
	type TablesProblem
} from '$lib/math/tables';
import { explore, MISSING_TEXT, PRODUCT_TEXT, rows, step, STRATEGY_TEXT, TURN_TEXT } from './tables-steps';
import { defineUnit } from './unit';

/** Unit X3 · Tablas del 3, 4 y 6: each table from equal groups, ×4 and ×6 from known tables, the order, the missing factor and word problems. */
export function unitX3(seed = Date.now()): Unit<TablesProblem, TablesDemo> {
	const product = (s: number, support: Support, ask: ProductAsk, t?: Table) =>
		step(PRODUCT_TEXT[ask][support], support, generateProduct(seed + s, ask, t, X3_TABLES));
	const strategy = (s: number, support: Support, t: 4 | 6, how: Strategy) =>
		step(STRATEGY_TEXT[planOf({ t, how })][support], support, generateStrategy(seed + s, t, how));
	const turn = (s: number, support: Support) => step(TURN_TEXT[support], support, generateTurn(seed + s, undefined, X3_TABLES));
	const missing = (s: number, support: Support) => step(MISSING_TEXT[support], support, generateMissing(seed + s, undefined, X3_TABLES));

	return {
		id: 'x3',
		title: 'Tablas del 3, 4 y 6',
		lessons: [
			{
				id: 'x3-l1',
				title: 'Grupos de 3, de 4 y de 6',
				steps: [
					explore('La tabla del 3 son grupos de 3. Contamos de 3 en 3: 3, 6, 9, 12. 4 grupos de 3 son 4 × 3 = 12.', rows(4, 3, '4 × 3 = 12')),
					explore('La tabla del 4 son grupos de 4: 4, 8, 12. 3 grupos de 4 son 3 × 4 = 12.', rows(3, 4, '3 × 4 = 12')),
					explore('La tabla del 6 son grupos de 6: 6, 12, 18. 3 grupos de 6 son 3 × 6 = 18.', rows(3, 6, '3 × 6 = 18')),
					product(1, 'guided', 'skip', 3),
					product(2, 'guided', 'skip', 4),
					product(3, 'guided', 'skip', 6),
					product(4, 'independent', 'skip'),
					product(5, 'independent', 'times', 3),
					product(6, 'independent', 'times', 4),
					product(7, 'independent', 'times', 6),
					product(8, 'paper', 'table')
				]
			},
			{
				id: 'x3-l2',
				title: 'Dobles y uno más',
				steps: [
					explore('5 × 4 es el doble del doble. 5 × 2 = 10, y el doble de 10 es 20. 5 × 4 = 20.', rows(5, 4, '5 × 2 = 10 · 10 + 10 = 20', 2)),
					explore('4 × 6 es el doble de 4 × 3. 4 × 3 = 12, y el doble de 12 es 24. 4 × 6 = 24.', rows(4, 6, '4 × 3 = 12 · 12 + 12 = 24', 3)),
					explore('También: en cada grupo de 6 hay 5 y 1 más. 4 × 5 = 20, y 4 más: 4 × 6 = 24.', rows(4, 6, '4 × 5 = 20 · 20 + 4 = 24', 5)),
					strategy(11, 'guided', 4, 'double'),
					strategy(12, 'guided', 6, 'double'),
					strategy(13, 'guided', 6, 'five'),
					strategy(14, 'independent', 4, 'double'),
					strategy(15, 'independent', 6, 'five'),
					strategy(16, 'independent', 6, 'double'),
					product(17, 'independent', 'times', 4),
					product(18, 'independent', 'times', 6),
					strategy(19, 'paper', 4, 'double'),
					strategy(20, 'paper', 6, 'five')
				]
			},
			{
				id: 'x3-l3',
				title: 'Da igual el orden',
				steps: [
					explore('Aquí hay 3 grupos de 7: 3 × 7 = 21.', rows(3, 7, '3 × 7 = 21')),
					explore('Giramos los puntos: ahora hay 7 grupos de 3. Son los mismos puntos: 7 × 3 = 21. 3 × 7 da lo mismo que 7 × 3.', rows(7, 3, '3 × 7 = 7 × 3')),
					explore('Así usas lo que ya sabes: 6 × 5 da lo mismo que 5 × 6, y 5 × 6 = 30 lo sabes de la tabla del 5.', rows(5, 6, '6 × 5 = 5 × 6 = 30')),
					turn(21, 'guided'),
					product(22, 'guided', 'turned'),
					turn(23, 'independent'),
					product(24, 'independent', 'turned'),
					turn(25, 'independent'),
					product(26, 'independent', 'turned'),
					product(27, 'independent', 'times'),
					product(28, 'paper', 'turned')
				]
			},
			{
				id: 'x3-l4',
				title: 'El número que falta y problemas',
				steps: [
					explore('? × 4 = 24. Contamos de 4 en 4 hasta llegar a 24: 4, 8, 12, 16, 20, 24. Hemos contado 6 veces: 6 × 4 = 24.', rows(6, 4, '6 × 4 = 24')),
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

const MIX: ((seed: number) => TablesProblem)[] = [
	(s) => generateProduct(s, 'times', 3),
	(s) => generateProduct(s, 'times', 4),
	(s) => generateProduct(s, 'times', 6),
	(s) => {
		const [t, how] = (
			[
				[4, 'double'],
				[6, 'double'],
				[6, 'five']
			] as const
		)[Math.abs(s) % 3];
		return generateStrategy(s, t, how);
	},
	(s) => generateTurn(s, undefined, X3_TABLES),
	(s) => generateProduct(s, 'turned', undefined, X3_TABLES),
	(s) => generateMissing(s, undefined, X3_TABLES),
	(s) => generateProduct(s, 'word', undefined, X3_TABLES)
];

/** Fresh problems for the X3 Unit Check-in (UI: Reto): each table, a strategy, the order, a missing factor and a word problem. */
export function checkInX3(seed = Date.now()): TablesProblem[] {
	return checkInProblems(tables, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x3 = defineUnit({ activity: tables, unit: unitX3, checkIn: checkInX3 });
