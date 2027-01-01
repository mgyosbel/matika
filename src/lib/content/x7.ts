import { longMultiplication, type LongMulDemo, type LongMulStep } from '$lib/activities/long-multiplication/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateLongMulColumn,
	generateLongMulEstimate,
	generateLongMulSplit,
	generateLongMulStory,
	generateLongMulTens,
	type LongMulProblem
} from '$lib/math/long-multiplication';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: LongMulProblem): LongMulStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: LongMulDemo): LongMulStep => ({ kind: 'explore', text, widget });

const TENS_TEXT: Record<Support, string> = {
	guided: 'Cuenta en decenas o en centenas: 3 × 4 decenas son 12 decenas. ¿Cuánto es?',
	independent: 'Piensa en decenas o en centenas. ¿Cuánto es?',
	paper: 'Resuélvela de cabeza y escribe en tu cuaderno cómo lo has pensado.'
};
const SPLIT_TEXT: Record<Support, string> = {
	guided: 'Separa en decenas y unidades, multiplica cada parte y suma los dos resultados. ¿Cuánto es?',
	independent: 'Separa en decenas y unidades. ¿Cuánto es?',
	paper: 'Resuélvela separando en decenas y unidades. Escribe en tu cuaderno cómo lo has pensado.'
};
const COLUMN_TEXT: Record<Support, string> = {
	guided: 'Empieza por las unidades. Escribe una sola cifra en cada casilla, y lo que te llevas, pequeño, encima de la columna siguiente.',
	independent: 'Resuelve en columna, empezando por las unidades.',
	paper: 'Copia la multiplicación en columna en tu cuaderno: el número arriba y la cifra debajo de las unidades. Resuélvela.'
};
const ESTIMATE_TEXT: Record<Support, string> = {
	guided: 'Redondea el número a la centena más cercana y multiplica. ¿Más o menos cuánto es?',
	independent: 'Redondea a la centena más cercana. ¿Más o menos cuánto es?',
	paper: 'Redondea a la centena más cercana y escribe en tu cuaderno más o menos cuánto es.'
};
const STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema. Se repite la misma cantidad varias veces, así que multiplicamos. Empieza por las unidades.',
	independent: 'Lee el problema y resuélvelo.',
	paper: 'Escribe la multiplicación del problema en tu cuaderno y resuélvela en columna.'
};

/** Unit X7 · Multiplicar por una cifra. Whole tens and splitting → the column → three digits and estimating → stories. */
export function unitX7(seed = Date.now()): Unit<LongMulProblem, LongMulDemo> {
	const tens = (s: number, place: 1 | 2, support: Support) => step(TENS_TEXT[support], support, generateLongMulTens(seed + s, place));
	const split = (s: number, support: Support) => step(SPLIT_TEXT[support], support, generateLongMulSplit(seed + s));
	const col = (s: number, digits: 2 | 3, support: Support) => step(COLUMN_TEXT[support], support, generateLongMulColumn(seed + s, digits));
	const estimate = (s: number, support: Support) => step(ESTIMATE_TEXT[support], support, generateLongMulEstimate(seed + s));
	const story = (s: number, digits: 2 | 3, support: Support) => step(STORY_TEXT[support], support, generateLongMulStory(seed + s, digits));

	return {
		id: 'x7',
		title: 'Multiplicar por una cifra',
		lessons: [
			{
				id: 'x7-l1',
				title: 'Por decenas y centenas',
				steps: [
					explore('3 × 40: son 3 filas de 4 decenas. 3 × 4 = 12, así que son 12 decenas. ¡Son 120!', { type: 'blocks', a: 40, b: 3 }),
					explore('3 × 200: son 3 filas de 2 centenas. 3 × 2 = 6, así que son 6 centenas. ¡Son 600!', { type: 'blocks', a: 200, b: 3 }),
					explore('3 × 24: separamos el 24 en 20 y 4. 3 × 20 = 60 y 3 × 4 = 12. Juntamos 60 y 12: ¡son 72!', { type: 'blocks', a: 24, b: 3 }),
					tens(1, 1, 'guided'),
					split(2, 'guided'),
					tens(3, 2, 'guided'),
					split(4, 'guided'),
					tens(5, 1, 'independent'),
					split(6, 'independent'),
					tens(7, 2, 'independent'),
					split(8, 'independent'),
					split(9, 'paper'),
					tens(10, 2, 'paper')
				]
			},
			{
				id: 'x7-l2',
				title: 'La multiplicación en columna',
				steps: [
					explore(
						'3 × 27 en columna: el 27 arriba y el 3 debajo de las unidades. 3 × 7 = 21: escribimos el 1 y nos llevamos 2, que se apunta pequeño encima de las decenas. 3 × 2 = 6, y 2 que nos llevábamos son 8. ¡Son 81!',
						{ type: 'column', a: 27, b: 3 }
					),
					explore(
						'4 × 36: 4 × 6 = 24. Escribimos el 4 y nos llevamos 2. Primero multiplicamos y después sumamos: 4 × 3 = 12, y 2 son 14. Escribimos 14. ¡Son 144!',
						{ type: 'column', a: 36, b: 4 }
					),
					step(COLUMN_TEXT.guided, 'guided', { type: 'column', a: 18, b: 3 }),
					col(20, 2, 'guided'),
					col(21, 2, 'guided'),
					col(22, 2, 'independent'),
					col(23, 2, 'independent'),
					col(24, 2, 'independent'),
					col(25, 2, 'independent'),
					col(26, 2, 'paper'),
					col(27, 2, 'paper')
				]
			},
			{
				id: 'x7-l3',
				title: 'Con tres cifras',
				steps: [
					explore('Antes de multiplicar, piensa más o menos cuánto saldrá. 3 × 212: el 212 está cerca de 200, y 3 × 200 = 600. Saldrá más o menos 600.', {
						type: 'blocks',
						a: 200,
						b: 3
					}),
					explore(
						'4 × 236: 4 × 6 = 24, escribimos el 4 y nos llevamos 2. 4 × 3 = 12, y 2 son 14: escribimos el 4 y nos llevamos 1. 4 × 2 = 8, y 1 son 9. ¡Son 944! Más o menos 4 × 200 = 800: cuadra.',
						{ type: 'column', a: 236, b: 4 }
					),
					estimate(30, 'guided'),
					col(31, 3, 'guided'),
					estimate(32, 'guided'),
					col(33, 3, 'guided'),
					estimate(34, 'independent'),
					col(35, 3, 'independent'),
					col(36, 3, 'independent'),
					col(37, 3, 'independent'),
					estimate(38, 'paper'),
					col(39, 3, 'paper')
				]
			},
			{
				id: 'x7-l4',
				title: 'Problemas',
				steps: [
					explore('En un problema, si se repite la misma cantidad varias veces, multiplicamos. 4 cajas de 36 lápices son 4 × 36 lápices.'),
					story(50, 2, 'guided'),
					story(51, 3, 'guided'),
					story(52, 2, 'independent'),
					story(53, 3, 'independent'),
					story(54, 2, 'independent'),
					story(55, 3, 'independent'),
					story(56, 2, 'paper'),
					story(57, 3, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const CHECK_IN_GENERATORS: ((seed: number) => LongMulProblem)[] = [
	(s) => generateLongMulColumn(s, 2),
	(s) => generateLongMulColumn(s, 3),
	(s) => generateLongMulTens(s, 1),
	(s) => generateLongMulSplit(s),
	(s) => generateLongMulEstimate(s),
	(s) => generateLongMulStory(s, 2),
	(s) => generateLongMulColumn(s, 3),
	(s) => generateLongMulStory(s, 3)
];

/** Fresh problems for the X7 Unit Check-in (UI: Reto): whole tens, splitting, columns, estimating and stories. */
export function checkInX7(seed = Date.now()): LongMulProblem[] {
	return checkInProblems(longMultiplication, (s, i) => CHECK_IN_GENERATORS[i % CHECK_IN_GENERATORS.length](s), seed, CHECK_IN_SIZE);
}

export const x7 = defineUnit({ activity: longMultiplication, unit: unitX7, checkIn: checkInX7 });
