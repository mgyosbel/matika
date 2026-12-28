import { tables, type TablesDemo, type TablesStep } from '$lib/activities/tables/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateMissing,
	generateProduct,
	generateStrategy,
	generateTurn,
	X3_TABLES,
	type ProductAsk,
	type Strategy,
	type Table,
	type TablesProblem
} from '$lib/math/tables';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: TablesProblem): TablesStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: TablesDemo): TablesStep => ({ kind: 'explore', text, widget });
const rows = (r: number, c: number, caption?: string, split?: number): TablesDemo => ({
	picture: split ? { rows: r, cols: c, counts: true, split } : { rows: r, cols: c, counts: true },
	caption
});

const PRODUCT_TEXT: Record<ProductAsk, Record<Support, string>> = {
	skip: { guided: 'Cuenta de tantos en tantos como hay en cada grupo.', independent: 'Cuenta los grupos de tantos en tantos.', paper: 'Cuéntalo en tu cuaderno.' },
	times: { guided: 'Cuenta de tantos en tantos.', independent: 'Multiplica.', paper: 'Escribe la multiplicación en tu cuaderno.' },
	turned: { guided: 'El orden no cambia el resultado.', independent: 'Multiplica. Puedes darle la vuelta.', paper: 'Escribe la multiplicación en tu cuaderno.' },
	word: { guided: 'Lee el problema. ¿Cuántos grupos hay y cuántos en cada uno?', independent: 'Lee el problema.', paper: 'Resuélvelo en tu cuaderno.' },
	table: { guided: 'Escribe la tabla.', independent: 'Escribe la tabla.', paper: 'Escribe la tabla en tu cuaderno.' }
};
type Plan = 'x4' | 'x6-double' | 'x6-five';
const plan = (t: 4 | 6, how: Strategy): Plan => (t === 4 ? 'x4' : how === 'five' ? 'x6-five' : 'x6-double');
const STRATEGY_TEXT: Record<Plan, Record<Support, string>> = {
	x4: { guided: 'Usa el doble del doble.', independent: 'Multiplica. Puedes doblar dos veces.', paper: 'Escribe los dos dobles en tu cuaderno.' },
	'x6-double': { guided: 'Usa el doble de la tabla del 3.', independent: 'Multiplica. Puedes usar el doble de la tabla del 3.', paper: 'Escribe los pasos en tu cuaderno.' },
	'x6-five': { guided: 'Usa la tabla del 5 y añade uno más en cada grupo.', independent: 'Multiplica. Puedes usar la tabla del 5.', paper: 'Escribe los pasos en tu cuaderno.' }
};
const TURN_TEXT: Record<Support, string> = {
	guided: 'Busca los mismos números en otro orden.',
	independent: 'Elige la operación.',
	paper: 'Escríbelo en tu cuaderno.'
};
const MISSING_TEXT: Record<Support, string> = {
	guided: 'Cuenta de tantos en tantos hasta llegar al resultado.',
	independent: 'Busca el número que falta.',
	paper: 'Resuélvelo en tu cuaderno.'
};

/** Unit X3 · Tablas del 3, 4 y 6: each table from equal groups, ×4 and ×6 from known tables, the order, the missing factor and word problems. */
export function unitX3(seed = Date.now()): Unit<TablesProblem, TablesDemo> {
	const product = (s: number, support: Support, ask: ProductAsk, t?: Table) =>
		step(PRODUCT_TEXT[ask][support], support, generateProduct(seed + s, ask, t, X3_TABLES));
	const strategy = (s: number, support: Support, t: 4 | 6, how: Strategy) => step(STRATEGY_TEXT[plan(t, how)][support], support, generateStrategy(seed + s, t, how));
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
	(s) => [generateStrategy(s, 4, 'double'), generateStrategy(s, 6, 'double'), generateStrategy(s, 6, 'five')][Math.abs(s) % 3],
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
