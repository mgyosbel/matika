import { tables, type TablesDemo, type TablesStep } from '$lib/activities/tables/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateMissing, generatePattern, generateProduct, generateTurn, type PatternTable, type ProductAsk, type Table, type TablesProblem } from '$lib/math/tables';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: TablesProblem): TablesStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: TablesDemo): TablesStep => ({ kind: 'explore', text, widget });
const rows = (r: number, c: number, caption?: string): TablesDemo => ({ picture: { rows: r, cols: c, counts: true }, caption });

const PRODUCT_TEXT: Record<ProductAsk, Record<Support, string>> = {
	skip: { guided: 'Cuenta de tantos en tantos como hay en cada grupo.', independent: 'Cuenta los grupos de tantos en tantos.', paper: 'Cuéntalo en tu cuaderno.' },
	times: { guided: 'Cuenta de tantos en tantos.', independent: 'Multiplica.', paper: 'Escribe la multiplicación en tu cuaderno.' },
	turned: { guided: 'El orden no cambia el resultado.', independent: 'Multiplica.', paper: 'Escribe la multiplicación en tu cuaderno.' },
	word: { guided: 'Lee el problema. ¿Cuántos grupos hay y cuántos en cada uno?', independent: 'Lee el problema.', paper: 'Resuélvelo en tu cuaderno.' },
	table: { guided: 'Escribe la tabla.', independent: 'Escribe la tabla.', paper: 'Escribe la tabla en tu cuaderno.' }
};
const PATTERN_TEXT: Record<Support, string> = {
	guided: 'Mira en qué acaba cada número.',
	independent: 'Elige el número.',
	paper: 'Escribe la tabla en tu cuaderno.'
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

/** Unit X2 · Tablas del 2, 5 y 10: each table built from equal groups, its patterns, the order, the missing factor and word problems. */
export function unitX2(seed = Date.now()): Unit<TablesProblem, TablesDemo> {
	const product = (s: number, support: Support, ask: ProductAsk, t?: Table) => step(PRODUCT_TEXT[ask][support], support, generateProduct(seed + s, ask, t));
	const pattern = (s: number, support: Support, t?: PatternTable) => step(PATTERN_TEXT[support], support, generatePattern(seed + s, t));
	const turn = (s: number, support: Support) => step(TURN_TEXT[support], support, generateTurn(seed + s));
	const missing = (s: number, support: Support) => step(MISSING_TEXT[support], support, generateMissing(seed + s));

	return {
		id: 'x2',
		title: 'Tablas del 2, 5 y 10',
		lessons: [
			{
				id: 'x2-l1',
				title: 'Grupos de 2, de 5 y de 10',
				steps: [
					explore('La tabla del 2 son grupos de 2. Contamos de 2 en 2, como en la recta: 2, 4, 6, 8. 4 grupos de 2 son 4 × 2 = 8.', rows(4, 2, '4 × 2 = 8')),
					explore('La tabla del 5 son grupos de 5: 5, 10, 15. 3 grupos de 5 son 3 × 5 = 15.', rows(3, 5, '3 × 5 = 15')),
					explore('La tabla del 10 son grupos de 10: 10, 20, 30. 3 × 10 = 30.', rows(3, 10, '3 × 10 = 30')),
					explore('1 × 5 es 1 grupo de 5: es 5. Por eso 1 × 2 = 2 y 1 × 10 = 10.', rows(1, 5, '1 × 5 = 5')),
					explore('¿Y 0 × 5? Son 0 grupos de 5: no hay nada. 0 × 5 = 0. Ahora no lo vamos a practicar.'),
					product(1, 'guided', 'skip', 2),
					product(2, 'guided', 'skip', 5),
					product(3, 'guided', 'skip', 10),
					product(4, 'independent', 'skip'),
					product(5, 'independent', 'times', 2),
					product(6, 'independent', 'times', 5),
					product(7, 'independent', 'times', 10),
					product(8, 'paper', 'table')
				]
			},
			{
				id: 'x2-l2',
				title: 'Patrones de las tablas',
				steps: [
					explore('En la tabla del 10, todos los números acaban en 0.', { caption: '10, 20, 30, 40, 50, 60, 70, 80, 90, 100' }),
					explore('En la tabla del 5, los números acaban en 5 o en 0.', { caption: '5, 10, 15, 20, 25, 30, 35, 40, 45, 50' }),
					explore('En la tabla del 2, todos los números son pares. 2 × 7 es el doble de 7: 7 + 7 = 14.', { caption: '2, 4, 6, 8, 10, 12, 14, 16, 18, 20' }),
					pattern(11, 'guided', 10),
					pattern(12, 'guided', 5),
					pattern(13, 'guided', 2),
					pattern(14, 'independent'),
					product(15, 'independent', 'times'),
					pattern(16, 'independent'),
					product(17, 'independent', 'times'),
					product(18, 'paper', 'table')
				]
			},
			{
				id: 'x2-l3',
				title: 'Da igual el orden',
				steps: [
					explore('Aquí hay 2 grupos de 5: 2 × 5 = 10.', rows(2, 5, '2 × 5 = 10')),
					explore('Giramos los puntos: ahora hay 5 grupos de 2. Son los mismos puntos: 5 × 2 = 10. 2 × 5 da lo mismo que 5 × 2.', rows(5, 2, '5 × 2 = 2 × 5')),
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
				id: 'x2-l4',
				title: 'El número que falta y problemas',
				steps: [
					explore('? × 5 = 30. Contamos de 5 en 5 hasta llegar a 30: 5, 10, 15, 20, 25, 30. Hemos contado 6 veces: 6 × 5 = 30.', rows(6, 5, '6 × 5 = 30')),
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
	(s) => generateProduct(s, 'times', 2),
	(s) => generateProduct(s, 'times', 5),
	(s) => generateProduct(s, 'times', 10),
	(s) => generatePattern(s),
	(s) => generateTurn(s),
	(s) => generateProduct(s, 'turned'),
	(s) => generateMissing(s),
	(s) => generateProduct(s, 'word')
];

/** Fresh problems for the X2 Unit Check-in (UI: Reto): each table, a pattern, the order, a missing factor and a word problem. */
export function checkInX2(seed = Date.now()): TablesProblem[] {
	return checkInProblems(tables, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x2 = defineUnit({ activity: tables, unit: unitX2, checkIn: checkInX2 });
