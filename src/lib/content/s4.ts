import { column, type ColumnDemo, type ColumnStep } from '$lib/activities/column/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateBlocks,
	generateColumn,
	generateSplit,
	generateStory,
	generateTens,
	type ColumnOp,
	type ColumnProblem
} from '$lib/math/column';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: ColumnProblem): ColumnStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: ColumnDemo): ColumnStep => ({ kind: 'explore', text, widget });

const BLOCKS_TEXT: Record<Support, string> = {
	guided: 'Mira los bloques. Junta o quita primero las unidades y luego las decenas. ¿Cuánto es?',
	independent: 'Primero las unidades, luego las decenas. ¿Cuánto es?',
	paper: 'Copia la cuenta en tu cuaderno y resuélvela.'
};
const TENS_TEXT: Record<Support, string> = {
	guided: 'Sumamos o quitamos decenas enteras: solo cambian las decenas. ¿Cuánto es?',
	independent: 'Solo cambian las decenas. ¿Cuánto es?',
	paper: 'Copia la cuenta en tu cuaderno y resuélvela.'
};
const COLUMN_TEXT: Record<Support, string> = {
	guided: 'Unidades debajo de unidades. Escribe el resultado empezando por las unidades.',
	independent: 'Resuelve en columnas, empezando por las unidades.',
	paper: 'Copia la cuenta en columnas en tu cuaderno: unidades debajo de unidades. Resuélvela.'
};
const SPLIT_TEXT: Record<Support, string> = {
	guided: 'Separa en decenas y unidades. ¿Cuánto es?',
	independent: 'Piensa en decenas y unidades. ¿Cuánto es?',
	paper: 'Resuélvela de cabeza: separa en decenas y unidades. Escribe en tu cuaderno cómo lo has pensado.'
};
const STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema. ¿Se junta o se quita? Luego, primero las unidades y después las decenas.',
	independent: 'Lee el problema y piensa: ¿sumamos o restamos?',
	paper: 'Escribe la cuenta del problema en tu cuaderno y resuélvela.'
};

/** Unit S4 · Sumas y restas sin llevar. Blocks → whole tens → columns → two-digit columns → in your head and stories. */
export function unitS4(seed = Date.now()): Unit<ColumnProblem, ColumnDemo> {
	const blocks = (s: number, op: ColumnOp, support: Support) => step(BLOCKS_TEXT[support], support, generateBlocks(seed + s, op));
	const tens = (s: number, op: ColumnOp, support: Support) => step(TENS_TEXT[support], support, generateTens(seed + s, op));
	const col = (s: number, op: ColumnOp, digits: 1 | 2, support: Support) =>
		step(COLUMN_TEXT[support], support, generateColumn(seed + s, op, digits));
	const split = (s: number, op: ColumnOp, support: Support) => step(SPLIT_TEXT[support], support, generateSplit(seed + s, op));
	const story = (s: number, op: ColumnOp, support: Support) => step(STORY_TEXT[support], support, generateStory(seed + s, op));

	return {
		id: 's4',
		title: 'Sumas y restas sin llevar',
		lessons: [
			{
				id: 's4-l1',
				title: 'Sumar y restar con bloques',
				steps: [
					explore('23 + 14: juntamos las unidades con las unidades y las decenas con las decenas. Toca los botones.', {
						type: 'blocks',
						op: '+',
						a: 23,
						b: 14
					}),
					explore('47 − 23: quitamos primero 3 unidades y luego 2 decenas. Toca los botones.', {
						type: 'blocks',
						op: '-',
						a: 47,
						b: 23
					}),
					step(BLOCKS_TEXT.guided, 'guided', { type: 'blocks', op: '+', a: 32, b: 15 }),
					blocks(1, '+', 'guided'),
					blocks(2, '-', 'guided'),
					blocks(3, '+', 'independent'),
					blocks(4, '-', 'independent'),
					blocks(5, '+', 'independent'),
					blocks(6, '-', 'paper'),
					blocks(7, '+', 'paper')
				]
			},
			{
				id: 's4-l2',
				title: 'Sumar y restar decenas enteras',
				steps: [
					explore('34 + 20: el 20 son 2 decenas. Solo cambian las decenas: 3 + 2 = 5. ¡Son 54! Toca el botón.', {
						type: 'blocks',
						op: '+',
						a: 34,
						b: 20
					}),
					explore('56 − 30: quitamos 3 decenas. 5 − 3 = 2 decenas, y las 6 unidades se quedan. ¡Son 26! Toca el botón.', {
						type: 'blocks',
						op: '-',
						a: 56,
						b: 30
					}),
					step(TENS_TEXT.guided, 'guided', { type: 'tens', op: '+', a: 45, b: 30 }),
					tens(10, '-', 'guided'),
					tens(11, '+', 'guided'),
					tens(12, '-', 'independent'),
					tens(13, '+', 'independent'),
					tens(14, '-', 'independent'),
					tens(15, '+', 'independent'),
					tens(16, '-', 'paper'),
					tens(17, '+', 'paper')
				]
			},
			{
				id: 's4-l3',
				title: 'En columnas: unidades debajo de unidades',
				steps: [
					explore(
						'Para sumar 34 + 5 en columnas, el 5 va debajo del 4, porque los dos son unidades. Primero las unidades: 4 + 5 = 9. Las 3 decenas bajan igual. ¡Son 39!',
						{ type: 'column', op: '+', a: 34, b: 5 }
					),
					explore('Restar es igual: 48 − 3. El 3 va debajo del 8. 8 − 3 = 5, y las 4 decenas bajan igual. ¡Son 45!', {
						type: 'column',
						op: '-',
						a: 48,
						b: 3
					}),
					step(COLUMN_TEXT.guided, 'guided', { type: 'column', op: '+', a: 52, b: 6 }),
					col(20, '-', 1, 'guided'),
					col(21, '+', 1, 'guided'),
					col(22, '-', 1, 'independent'),
					col(23, '+', 1, 'independent'),
					col(24, '-', 1, 'independent'),
					col(25, '+', 1, 'independent'),
					col(26, '-', 1, 'paper'),
					col(27, '+', 1, 'paper')
				]
			},
			{
				id: 's4-l4',
				title: 'Columnas con dos cifras',
				steps: [
					explore('34 + 25: unidades con unidades, 4 + 5 = 9. Decenas con decenas, 3 + 2 = 5. ¡Son 59!', {
						type: 'column',
						op: '+',
						a: 34,
						b: 25
					}),
					explore('58 − 23: primero las unidades, 8 − 3 = 5. Luego las decenas, 5 − 2 = 3. ¡Son 35!', {
						type: 'column',
						op: '-',
						a: 58,
						b: 23
					}),
					step(COLUMN_TEXT.guided, 'guided', { type: 'column', op: '+', a: 41, b: 36 }),
					col(30, '-', 2, 'guided'),
					col(31, '+', 2, 'guided'),
					col(32, '-', 2, 'independent'),
					col(33, '+', 2, 'independent'),
					col(34, '-', 2, 'independent'),
					col(35, '+', 2, 'independent'),
					col(36, '-', 2, 'paper'),
					col(37, '+', 2, 'paper')
				]
			},
			{
				id: 's4-l5',
				title: 'De cabeza y problemas',
				steps: [
					explore(
						'También se puede sumar de cabeza separando en decenas y unidades. 34 + 25: 30 + 20 = 50 y 4 + 5 = 9. Juntamos 50 y 9: ¡son 59!'
					),
					explore('En un problema, piensa qué pasa. Si algo se junta o llega, sumamos. Si algo se va, se pierde o se come, restamos.'),
					split(40, '+', 'guided'),
					split(41, '-', 'guided'),
					story(42, '+', 'guided'),
					split(43, '+', 'independent'),
					story(44, '-', 'independent'),
					split(45, '-', 'independent'),
					story(46, '+', 'independent'),
					story(47, '-', 'paper'),
					split(48, '+', 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => ColumnProblem)[] = [
	(s) => generateColumn(s, '+', 2),
	(s) => generateColumn(s, '-', 2),
	(s) => generateTens(s, '+'),
	(s) => generateColumn(s, '-', 1),
	(s) => generateSplit(s, '+'),
	(s) => generateStory(s, '-'),
	(s) => generateTens(s, '-'),
	(s) => generateStory(s, '+')
];

/** Fresh problems for the S4 Unit Check-in (UI: Reto): adding and subtracting tens, in columns, in your head and in stories. */
export function checkInS4(seed = Date.now()): ColumnProblem[] {
	return checkInProblems(column, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const s4 = defineUnit({ activity: column, unit: unitS4, checkIn: checkInS4 });
