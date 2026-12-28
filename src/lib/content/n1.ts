import { counting, type CountDemo, type CountStep } from '$lib/activities/counting/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateChart,
	generateNeighbour,
	generateObjects,
	generateParity,
	generateSkip,
	type CountProblem,
	type SkipStep
} from '$lib/math/counting';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: CountProblem): CountStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: CountDemo): CountStep => ({ kind: 'explore', text, widget });

const COUNT_TEXT: Record<Support, string> = {
	guided: 'Toca cada uno para contarlo. ¿Cuántos hay?',
	independent: '¿Cuántos hay? Cuenta primero los grupos de diez.',
	paper: '¿Cuántos hay?'
};
const count = (seed: number, support: Support, min: number, max: number) =>
	step(COUNT_TEXT[support], support, generateObjects(seed, min, max));

const SKIP_TEXT: Record<Support, string> = {
	guided: 'Mira los saltos. ¿Qué número falta?',
	independent: '¿Qué número falta en la serie?',
	paper: 'Copia la serie en tu cuaderno y complétala. Luego escribe el número que falta.'
};
const skip = (seed: number, support: Support, s: SkipStep) => step(SKIP_TEXT[support], support, generateSkip(seed, s));

const PARITY_TEXT: Record<Support, string> = {
	guided: 'Mira las parejas. ¿Sobra alguna?',
	independent: '¿Par o impar?',
	paper: '¿Par o impar? Fíjate en la última cifra.'
};
const parity = (seed: number, support: Support, max: number) => step(PARITY_TEXT[support], support, generateParity(seed, max));

/** Unit N1 · Contar hasta 100. Each Lesson goes concrete → pictorial → abstract. */
export function unitN1(seed = Date.now()): Unit<CountProblem, CountDemo> {
	return {
		id: 'n1',
		title: 'Contar hasta 100',
		lessons: [
			{
				id: 'n1-l1',
				title: 'Contar canicas',
				steps: [
					explore('Vamos a contar canicas. Toca cada una y di el número en voz alta.', { type: 'count', count: 14, thing: 'canica' }),
					explore('Cada caja roja tiene diez. Cuenta los cromos: con cada caja llena, ¡ya llevas diez más!', {
						type: 'count',
						count: 32,
						thing: 'cromo'
					}),
					step(COUNT_TEXT.guided, 'guided', { type: 'objects', count: 23, thing: 'canica' }),
					count(seed + 1, 'guided', 15, 35),
					count(seed + 2, 'guided', 30, 50),
					count(seed + 3, 'independent', 20, 50),
					count(seed + 4, 'independent', 40, 65),
					step('¿Cuántas canicas hay? Fíjate bien al llegar a una caja nueva.', 'independent', {
						type: 'objects',
						count: 40,
						thing: 'canica'
					}),
					count(seed + 5, 'independent', 55, 70),
					count(seed + 6, 'independent', 50, 70)
				]
			},
			{
				id: 'n1-l2',
				title: 'La tabla del 100',
				steps: [
					explore(
						'Esta es la tabla del 100. Cada fila es una decena. Las decenas van en rojo y las unidades en azul. Toca los números para oírlos.',
						{ type: 'chart' }
					),
					step('¿Qué número se ha escondido en la tabla?', 'guided', { type: 'chart', target: 27 }),
					step('¿Qué número se ha escondido? Mira el número de su izquierda.', 'guided', generateChart(seed + 10, true)),
					step('¿Qué número se ha escondido?', 'guided', generateChart(seed + 11)),
					step('Mira la tabla: ¿qué número va justo después?', 'guided', { type: 'neighbour', n: 39, dir: 'after' }),
					step('¿Qué número falta en esta fila?', 'independent', generateChart(seed + 12)),
					step('¿Qué número falta en esta fila?', 'independent', generateChart(seed + 13, true)),
					step('¿Qué número va?', 'independent', generateNeighbour(seed + 14)),
					step('¿Qué número va?', 'independent', generateNeighbour(seed + 15, true)),
					step('¿Qué número va?', 'independent', generateNeighbour(seed + 16, true)),
					step('Copia estos números en tu cuaderno y completa el que falta.', 'paper', generateChart(seed + 17)),
					step('Copia estos números en tu cuaderno y completa el que falta.', 'paper', generateChart(seed + 18, true))
				]
			},
			{
				id: 'n1-l3',
				title: 'De 2 en 2, de 5 en 5 y de 10 en 10',
				steps: [
					explore('Contamos de 10 en 10: 10, 20, 30… ¡Todos acaban en 0! Mira la columna amarilla.', { type: 'chart', step: 10 }),
					explore('Ahora de 5 en 5: 5, 10, 15, 20… Acaban en 5 o en 0.', { type: 'chart', step: 5 }),
					explore('Y de 2 en 2: 2, 4, 6, 8, 10… Así contamos los calcetines, ¡de dos en dos!', { type: 'chart', step: 2 }),
					skip(seed + 20, 'guided', 10),
					skip(seed + 21, 'guided', 5),
					skip(seed + 22, 'guided', 2),
					skip(seed + 23, 'independent', 10),
					skip(seed + 24, 'independent', 5),
					skip(seed + 25, 'independent', 2),
					step('Esta serie empieza en un número impar. ¿Qué número falta?', 'independent', generateSkip(seed + 26, 2, true)),
					skip(seed + 27, 'paper', 2),
					skip(seed + 28, 'paper', 5)
				]
			},
			{
				id: 'n1-l4',
				title: 'Pares e impares',
				steps: [
					explore('En el recreo hacemos parejas. Tenemos 6 canicas. ¿Sobra alguna?', { type: 'pairs', n: 6 }),
					explore('Ahora tenemos 7 canicas. Haz parejas.', { type: 'pairs', n: 7 }),
					explore(
						'Si no sobra ninguna, el número es par. Si sobra una, es impar. Los pares acaban en 0, 2, 4, 6 u 8. Mira la tabla.',
						{ type: 'chart', step: 2 }
					),
					step(PARITY_TEXT.guided, 'guided', { type: 'parity', n: 9 }),
					parity(seed + 30, 'guided', 20),
					parity(seed + 31, 'guided', 20),
					step('¿Par o impar? Haz parejas en tu cabeza.', 'independent', generateParity(seed + 32, 20)),
					step('¿Par o impar? Haz parejas en tu cabeza.', 'independent', generateParity(seed + 33, 20)),
					parity(seed + 34, 'independent', 100),
					parity(seed + 35, 'independent', 100),
					parity(seed + 36, 'independent', 100),
					step('Escribe en tu cuaderno los números pares, de 2 en 2. ¿Qué número falta?', 'paper', generateSkip(seed + 37, 2))
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => CountProblem)[] = [
	(s) => generateObjects(s, 20, 40),
	(s) => generateNeighbour(s, s % 2 === 0),
	(s) => generateSkip(s, ([2, 5, 10] as const)[s % 3]),
	(s) => generateParity(s, 100),
	(s) => generateChart(s, s % 2 === 0)
];

/** Fresh problems for the N1 Unit Check-in (UI: Reto): a mix of every problem type. */
export function checkInN1(seed = Date.now()): CountProblem[] {
	return checkInProblems(counting, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const n1 = defineUnit({ activity: counting, unit: unitN1, checkIn: checkInN1, tracked: true });
