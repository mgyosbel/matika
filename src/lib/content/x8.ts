import { longMultiplication, type LongMulDemo, type LongMulStep } from '$lib/activities/long-multiplication/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateLongMulLong,
	generateLongMulLongEstimate,
	generateLongMulLongStory,
	generateLongMulPartials,
	type LongMulProblem
} from '$lib/math/long-multiplication';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: LongMulProblem): LongMulStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: LongMulDemo): LongMulStep => ({ kind: 'explore', text, widget });

const PARTIALS_TEXT: Record<Support, string> = {
	guided: 'Separa el número de abajo en unidades y decenas, multiplica cada parte y suma los dos resultados. ¿Cuánto es?',
	independent: 'Multiplica por partes: primero por las unidades, luego por las decenas. ¿Cuánto es?',
	paper: 'Resuélvela por partes y escribe en tu cuaderno las dos multiplicaciones y la suma.'
};
const LONG_TEXT: Record<Support, string> = {
	guided:
		'Primera fila: multiplica por las unidades. Segunda fila: multiplica por las decenas, dejando vacío el hueco de las unidades. Luego suma las dos filas.',
	independent: 'Resuelve en columna: las dos filas y la suma.',
	paper: 'Copia la multiplicación en columna en tu cuaderno y resuélvela. La segunda fila empieza debajo de las decenas.'
};
const ESTIMATE_TEXT: Record<Support, string> = {
	guided: 'Redondea el número de dos cifras a la decena y el de tres a la centena, y multiplica. ¿Más o menos cuánto es?',
	independent: 'Redondea los dos números. ¿Más o menos cuánto es?',
	paper: 'Redondea los dos números y escribe en tu cuaderno más o menos cuánto es.'
};
const STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema. Se repite la misma cantidad muchas veces, así que multiplicamos: primero por las unidades y luego por las decenas.',
	independent: 'Lee el problema y resuélvelo.',
	paper: 'Escribe la multiplicación del problema en tu cuaderno y resuélvela en columna.'
};

/** Unit X8 · Multiplicar por varias cifras. By parts → the column with two rows → three digits and estimating → stories. */
export function unitX8(seed = Date.now()): Unit<LongMulProblem, LongMulDemo> {
	const partials = (s: number, support: Support) => step(PARTIALS_TEXT[support], support, generateLongMulPartials(seed + s));
	const col = (s: number, digits: 2 | 3, support: Support) => step(LONG_TEXT[support], support, generateLongMulLong(seed + s, digits));
	const estimate = (s: number, support: Support) => step(ESTIMATE_TEXT[support], support, generateLongMulLongEstimate(seed + s));
	const story = (s: number, digits: 2 | 3, support: Support) => step(STORY_TEXT[support], support, generateLongMulLongStory(seed + s, digits));

	return {
		id: 'x8',
		title: 'Multiplicar por varias cifras',
		lessons: [
			{
				id: 'x8-l1',
				title: 'Por partes',
				steps: [
					explore('26 × 34: el 26 son 2 decenas y 6 unidades. Así que 26 × 34 es 6 × 34 más 20 × 34.', { type: 'area', a: 34, b: 26 }),
					explore('6 × 34 = 204. 20 × 34 son 2 × 34 = 68 decenas, es decir, 680. Sumamos: 204 + 680 = 884. ¡Son 884!', { type: 'area', a: 34, b: 26 }),
					partials(1, 'guided'),
					partials(2, 'guided'),
					partials(3, 'guided'),
					partials(4, 'independent'),
					partials(5, 'independent'),
					partials(6, 'independent'),
					partials(7, 'paper')
				]
			},
			{
				id: 'x8-l2',
				title: 'En columna',
				steps: [
					explore(
						'26 × 34 en columna. Primera fila, por las 6 unidades: 6 × 34 = 204. Segunda fila, por las 2 decenas: 2 × 34 = 68. Son decenas, así que dejamos vacío el hueco de las unidades y empezamos debajo de las decenas. Lo que nos llevábamos en la primera fila ya no cuenta. Al final sumamos las dos filas: ¡son 884!',
						{ type: 'long', a: 34, b: 26 }
					),
					step(LONG_TEXT.guided, 'guided', { type: 'long', a: 23, b: 14 }),
					col(20, 2, 'guided'),
					col(21, 2, 'guided'),
					col(22, 2, 'independent'),
					col(23, 2, 'independent'),
					col(24, 2, 'independent'),
					col(25, 2, 'paper')
				]
			},
			{
				id: 'x8-l3',
				title: 'Con tres cifras',
				steps: [
					explore(
						'Antes de multiplicar, piensa más o menos cuánto saldrá. 26 × 312: el 26 está cerca de 30 y el 312, de 300. 3 × 3 = 9, y con los tres ceros, 30 × 300 = 9000. Saldrá más o menos 9000.'
					),
					explore('26 × 312: 6 × 312 = 1872 y 2 × 312 = 624 decenas, escrito un lugar a la izquierda. 1872 + 6240 = 8112. ¡Son 8112! Cerca de 9000: cuadra.', {
						type: 'long',
						a: 312,
						b: 26
					}),
					estimate(30, 'guided'),
					col(31, 3, 'guided'),
					estimate(32, 'independent'),
					col(33, 3, 'independent'),
					col(34, 3, 'independent'),
					estimate(35, 'paper'),
					col(36, 3, 'paper')
				]
			},
			{
				id: 'x8-l4',
				title: 'Problemas',
				steps: [
					explore('En un problema, si se repite la misma cantidad muchas veces, multiplicamos. 26 cajas de 34 lápices son 26 × 34 lápices.'),
					story(50, 2, 'guided'),
					story(51, 3, 'guided'),
					story(52, 2, 'independent'),
					story(53, 3, 'independent'),
					story(54, 2, 'independent'),
					story(55, 2, 'paper'),
					story(56, 3, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => LongMulProblem)[] = [
	(s) => generateLongMulLong(s, 2),
	(s) => generateLongMulPartials(s),
	(s) => generateLongMulLong(s, 3),
	(s) => generateLongMulLongEstimate(s),
	(s) => generateLongMulLongStory(s, 2),
	(s) => generateLongMulLong(s, 2),
	(s) => generateLongMulLong(s, 3),
	(s) => generateLongMulLongStory(s, 3)
];

/** Fresh problems for the X8 Unit Check-in (UI: Reto): by parts, columns, estimating and stories. */
export function checkInX8(seed = Date.now()): LongMulProblem[] {
	return checkInProblems(longMultiplication, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x8 = defineUnit({ activity: longMultiplication, unit: unitX8, checkIn: checkInX8 });
