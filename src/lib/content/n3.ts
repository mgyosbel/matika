import { compare, type CompareDemo, type CompareStep } from '$lib/activities/compare/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateBetween,
	generateCompare,
	generateLine,
	generateNeighbour,
	generateOrder,
	type CompareProblem
} from '$lib/math/compare';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: CompareProblem): CompareStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: CompareDemo): CompareStep => ({ kind: 'explore', text, widget });

const BIGGER = '¿Cuál es mayor? Mira primero las decenas.';
const SIGN = 'Elige el signo. Mira primero las decenas.';
const UP = 'Toca los números de menor a mayor.';
const DOWN = 'Toca los números de mayor a menor.';
const MISSING = 'Escribe el número que falta.';

/** Unit N3 · Comparar y ordenar. Compare with blocks, the signs > < =, order numbers, the number line. */
export function unitN3(seed = Date.now()): Unit<CompareProblem, CompareDemo> {
	return {
		id: 'n3',
		title: 'Comparar y ordenar',
		lessons: [
			{
				id: 'n3-l1',
				title: '¿Cuál es mayor?',
				steps: [
					explore('El 47 tiene 4 decenas y el 38 tiene 3. Es mayor el que tiene más decenas: el 47.', { type: 'pair', a: 47, b: 38, signs: false }),
					explore('¡Cuidado! El 29 tiene más unidades, pero el 31 tiene más decenas. Es mayor el 31.', { type: 'pair', a: 29, b: 31, signs: false }),
					explore('Si tienen las mismas decenas, miramos las unidades. El 37 tiene más unidades que el 34.', { type: 'pair', a: 34, b: 37, signs: false }),
					step('¿Cuál es mayor? Mira primero las decenas: las barras rojas.', 'guided', { type: 'compare', a: 52, b: 48, show: 'blocks', signs: false }),
					step('¿Cuál es mayor? Mira primero las decenas: las barras rojas.', 'guided', generateCompare(seed + 1, 'units', 'blocks', false)),
					step('¿Cuál es mayor? Mira primero las decenas: las barras rojas.', 'guided', generateCompare(seed + 2, 'trap', 'blocks', false)),
					step(BIGGER, 'independent', generateCompare(seed + 3, 'tens', 'digits', false)),
					step(BIGGER, 'independent', generateCompare(seed + 4, 'trap', 'digits', false)),
					step(BIGGER, 'independent', generateCompare(seed + 5, 'units', 'digits', false)),
					step(BIGGER, 'independent', generateCompare(seed + 6, 'trap', 'digits', false)),
					step('Escribe los dos números en tu cuaderno y rodea el mayor.', 'paper', generateCompare(seed + 7, 'trap', 'digits', false))
				]
			},
			{
				id: 'n3-l2',
				title: 'Los signos > < =',
				steps: [
					explore('El signo > se lee «mayor que». La parte abierta mira al número mayor.', { type: 'pair', a: 47, b: 38, signs: true }),
					explore('El signo < se lee «menor que». La parte abierta sigue mirando al número mayor.', { type: 'pair', a: 38, b: 47, signs: true }),
					explore('El signo = se lee «igual a». Se pone cuando los dos números son iguales.', { type: 'pair', a: 45, b: 45, signs: true }),
					step(SIGN, 'guided', { type: 'compare', a: 63, b: 58, show: 'blocks', signs: true }),
					step(SIGN, 'guided', generateCompare(seed + 10, 'trap', 'blocks', true)),
					step(SIGN, 'guided', generateCompare(seed + 11, 'units', 'blocks', true)),
					step(SIGN, 'guided', generateCompare(seed + 12, 'equal', 'blocks', true)),
					step('Elige el signo.', 'independent', generateCompare(seed + 13, 'tens', 'digits', true)),
					step('Elige el signo.', 'independent', generateCompare(seed + 14, 'trap', 'digits', true)),
					step('Elige el signo.', 'independent', generateCompare(seed + 15, 'units', 'digits', true)),
					step('Elige el signo.', 'independent', generateCompare(seed + 16, 'trap', 'digits', true)),
					step('Copia los dos números en tu cuaderno y escribe el signo en medio.', 'paper', generateCompare(seed + 17, 'trap', 'digits', true))
				]
			},
			{
				id: 'n3-l3',
				title: 'Ordenar números',
				steps: [
					explore('Para ordenar de menor a mayor, busca primero el más pequeño. Luego el siguiente.', { type: 'order', items: [45, 12, 38], dir: 'up' }),
					explore('De mayor a menor es al revés: empieza por el más grande.', { type: 'order', items: [45, 12, 38], dir: 'down' }),
					step(UP, 'guided', { type: 'order', items: [52, 29, 34], dir: 'up' }),
					step(UP, 'guided', generateOrder(seed + 20, 3, 'up')),
					step(DOWN, 'guided', generateOrder(seed + 21, 3, 'down')),
					step(UP, 'independent', generateOrder(seed + 22, 4, 'up')),
					step(DOWN, 'independent', generateOrder(seed + 23, 4, 'down')),
					step(DOWN, 'independent', generateOrder(seed + 24, 3, 'down')),
					step(UP, 'independent', generateOrder(seed + 25, 4, 'up')),
					step('Escribe los números en tu cuaderno de menor a mayor. Luego tócalos en ese orden.', 'paper', generateOrder(seed + 26, 4, 'up'))
				]
			},
			{
				id: 'n3-l4',
				title: 'La recta numérica',
				steps: [
					explore('En la recta numérica, los números crecen hacia la derecha.', { type: 'line', from: 40, step: 1, marks: [] }),
					explore('En esta recta, cada rayita suma 10: 0, 10, 20… hasta 100.', { type: 'line', from: 0, step: 10, marks: [] }),
					explore('El 46 va justo después del 45 y justo antes del 47: está entre los dos.', { type: 'line', from: 40, step: 1, marks: [45, 46, 47] }),
					step('Cuenta las rayitas desde el primer número.', 'guided', { type: 'line', from: 30, step: 1, at: 6 }),
					step('Cuenta las rayitas de 10 en 10.', 'guided', generateLine(seed + 30, 10)),
					step('Mira la recta. ' + MISSING, 'guided', generateNeighbour(seed + 31)),
					step('Mira la recta. ' + MISSING, 'guided', generateNeighbour(seed + 32, true)),
					step('Mira la recta. ' + MISSING, 'guided', generateBetween(seed + 33)),
					step('¿Qué número va en el hueco?', 'independent', generateLine(seed + 34, 1)),
					step('¿Qué número va en el hueco?', 'independent', generateLine(seed + 35, 10)),
					step(MISSING, 'independent', generateNeighbour(seed + 36, true)),
					step(MISSING, 'independent', generateBetween(seed + 37)),
					step(MISSING, 'independent', generateNeighbour(seed + 38)),
					step('Copia los números en tu cuaderno y escribe el que falta.', 'paper', generateBetween(seed + 39))
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => CompareProblem)[] = [
	(s) => generateCompare(s, 'trap', 'digits', true),
	(s) => generateCompare(s, s % 3 === 0 ? 'equal' : s % 2 === 0 ? 'units' : 'tens', 'digits', true),
	(s) => generateOrder(s, 4, s % 2 === 0 ? 'up' : 'down'),
	(s) => generateLine(s, s % 2 === 0 ? 1 : 10),
	(s) => generateNeighbour(s, s % 2 === 0),
	(s) => generateBetween(s),
	(s) => generateCompare(s, 'trap', 'digits', false)
];

/** Fresh problems for the N3 Unit Check-in (UI: Reto): a mix of every problem type. */
export function checkInN3(seed = Date.now()): CompareProblem[] {
	return checkInProblems(compare, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const n3 = defineUnit({ activity: compare, unit: unitN3, checkIn: checkInN3 });
