import { groups, type GroupsDemo, type GroupsStep } from '$lib/activities/groups/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateEqual, generateExpression, generateTotal, type GroupsItem, type GroupsProblem, type TotalAsk } from '$lib/math/groups';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: GroupsProblem): GroupsStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: GroupsDemo): GroupsStep => ({ kind: 'explore', text, widget });
const pic = (sizes: number[], item: GroupsItem, caption?: string): GroupsDemo => ({ picture: { kind: 'groups', sizes, item }, caption });
const rows = (r: number, c: number, caption?: string): GroupsDemo => ({ picture: { kind: 'array', rows: r, cols: c, item: 'silla' }, caption });

const EQUAL_TEXT: Record<Support, string> = {
	guided: 'Cuenta cuántos hay en cada grupo. ¿Son grupos iguales?',
	independent: '¿Son grupos iguales?',
	paper: 'Cuenta en tu cuaderno cuántos hay en cada grupo.'
};
const TOTAL_TEXT: Record<TotalAsk, Record<Support, string>> = {
	count: {
		guided: 'Cuenta de tantos en tantos como hay en cada grupo.',
		independent: '¿Cuántos hay en total?',
		paper: 'Cuéntalo y escribe el total en tu cuaderno.'
	},
	sum: { guided: 'Suma lo que hay en cada grupo.', independent: 'Suma los grupos iguales.', paper: 'Escribe la suma en tu cuaderno.' },
	times: {
		guided: 'El primer número son los grupos; el segundo, cuántos hay en cada uno.',
		independent: 'Multiplica.',
		paper: 'Escribe la multiplicación en tu cuaderno.'
	},
	array: { guided: 'Cuenta fila a fila.', independent: '¿Cuántas sillas hay?', paper: 'Escribe la multiplicación en tu cuaderno.' },
	word: { guided: 'Lee el problema. ¿Cuántos grupos hay y cuántos en cada uno?', independent: 'Lee el problema.', paper: 'Resuélvelo en tu cuaderno.' },
	draw: { guided: 'Dibuja los grupos.', independent: 'Dibuja los grupos.', paper: 'Dibújalo en tu cuaderno.' }
};
const EXPR_TEXT: Record<Support, string> = {
	guided: 'Cuenta los grupos y cuántos hay en cada uno.',
	independent: 'Elige la operación.',
	paper: 'Escribe la operación en tu cuaderno.'
};

/** Unit X1 · Grupos iguales: equal groups, skip counting, repeated addition, × as «veces», arrays and word problems. */
export function unitX1(seed = Date.now()): Unit<GroupsProblem, GroupsDemo> {
	const equal = (s: number, support: Support, eq: boolean) => step(EQUAL_TEXT[support], support, generateEqual(seed + s, eq));
	const total = (s: number, support: Support, ask: TotalAsk) => step(TOTAL_TEXT[ask][support], support, generateTotal(seed + s, ask));
	const expr = (s: number, support: Support) => step(EXPR_TEXT[support], support, generateExpression(seed + s));

	return {
		id: 'x1',
		title: 'Grupos iguales',
		lessons: [
			{
				id: 'x1-l1',
				title: '¿Son grupos iguales?',
				steps: [
					explore('Hay 3 platos con 4 galletas en cada uno. En todos hay el mismo número de galletas: son grupos iguales.', pic([4, 4, 4], 'galleta')),
					explore('Estos no son grupos iguales: en una caja hay 2 huevos y en las otras hay 5.', pic([5, 2, 5], 'huevo')),
					explore(
						'Los grupos iguales se cuentan de tantos en tantos, como en la recta: de 2 en 2, de 5 en 5… Hay 4 cestas con 5 manzanas: 5, 10, 15, 20.',
						pic([5, 5, 5, 5], 'manzana', '5, 10, 15, 20')
					),
					equal(1, 'guided', true),
					equal(2, 'guided', false),
					total(3, 'guided', 'count'),
					total(4, 'guided', 'count'),
					equal(5, 'independent', false),
					equal(6, 'independent', true),
					total(7, 'independent', 'count'),
					total(8, 'independent', 'count'),
					total(9, 'paper', 'draw')
				]
			},
			{
				id: 'x1-l2',
				title: 'Sumar grupos iguales',
				steps: [
					explore(
						'Hay 4 platos con 3 galletas en cada uno: 3 + 3 + 3 + 3 = 12. Sumamos 3 cuatro veces: son 4 veces 3.',
						pic([3, 3, 3, 3], 'galleta', '3 + 3 + 3 + 3 = 12')
					),
					explore('Hay 2 cajas con 5 huevos en cada una: 5 + 5 = 10. Son 2 veces 5.', pic([5, 5], 'huevo', '5 + 5 = 10')),
					total(11, 'guided', 'sum'),
					total(12, 'guided', 'sum'),
					total(13, 'independent', 'sum'),
					total(14, 'independent', 'sum'),
					total(15, 'independent', 'sum'),
					total(16, 'independent', 'count'),
					total(17, 'paper', 'sum')
				]
			},
			{
				id: 'x1-l3',
				title: 'El signo ×',
				steps: [
					explore('4 veces 3 se escribe 4 × 3 y se lee «cuatro por tres». Quiere decir 4 grupos de 3: 4 × 3 = 12.', pic([3, 3, 3, 3], 'huevo', '4 × 3 = 12')),
					explore(
						'El primer número dice cuántos grupos hay, y el segundo, cuántos hay en cada grupo. 2 × 5 son 2 grupos de 5.',
						pic([5, 5], 'lapiz', '2 × 5 = 10')
					),
					expr(21, 'guided'),
					expr(22, 'guided'),
					total(23, 'guided', 'times'),
					expr(24, 'independent'),
					total(25, 'independent', 'times'),
					expr(26, 'independent'),
					total(27, 'independent', 'times'),
					total(28, 'independent', 'times'),
					total(29, 'paper', 'times')
				]
			},
			{
				id: 'x1-l4',
				title: 'Filas y problemas',
				steps: [
					explore('Estas sillas están en filas. Hay 3 filas con 4 sillas en cada una: 3 × 4 = 12.', rows(3, 4, '3 × 4 = 12')),
					explore(
						'Giramos las sillas: ahora hay 4 filas con 3 sillas en cada una. Son las mismas sillas: 4 × 3 = 12 y 3 × 4 = 12.',
						rows(4, 3, '4 × 3 = 3 × 4')
					),
					total(31, 'guided', 'array'),
					total(32, 'guided', 'array'),
					total(33, 'independent', 'array'),
					total(34, 'independent', 'word'),
					total(35, 'independent', 'array'),
					total(36, 'independent', 'word'),
					total(37, 'independent', 'word'),
					total(38, 'paper', 'word'),
					total(39, 'paper', 'draw')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => GroupsProblem)[] = [
	(s) => generateEqual(s, false),
	(s) => generateTotal(s, 'count'),
	(s) => generateTotal(s, 'sum'),
	(s) => generateExpression(s),
	(s) => generateTotal(s, 'times'),
	(s) => generateTotal(s, 'array'),
	(s) => generateTotal(s, 'word'),
	(s) => generateEqual(s, true)
];

/** Fresh problems for the X1 Unit Check-in (UI: Reto): equal or not, counting, sums, ×, rows and a word problem. */
export function checkInX1(seed = Date.now()): GroupsProblem[] {
	return checkInProblems(groups, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x1 = defineUnit({ activity: groups, unit: unitX1, checkIn: checkInX1 });
