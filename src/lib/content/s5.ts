import { column, type ColumnDemo, type ColumnStep } from '$lib/activities/column/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateCarryBlocks, generateCarryColumn, generateCarrySplit, generateCarryStory, type ColumnProblem } from '$lib/math/column';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: ColumnProblem): ColumnStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: ColumnDemo): ColumnStep => ({ kind: 'explore', text, widget });

const BLOCKS_TEXT: Record<Support, string> = {
	guided: 'Mira los bloques. Junta las unidades: con 10 unidades se hace 1 decena. Luego junta las decenas. ¿Cuánto es?',
	independent: 'Primero las unidades, luego las decenas. ¿Cuánto es?',
	paper: 'Copia la cuenta en tu cuaderno y resuélvela.'
};
const CARRY_TEXT: Record<Support, string> = {
	guided: 'Empieza por las unidades. Si pasan de 9, escribe las unidades y lleva 1 arriba, en las decenas.',
	independent: 'Resuelve en columnas, empezando por las unidades.',
	paper: 'Copia la cuenta en columnas en tu cuaderno: unidades debajo de unidades. Resuélvela.'
};
const MAYBE_TEXT: Record<Support, string> = {
	guided: 'Mira las unidades: si pasan de 9, te llevas 1. Si no, no te llevas nada. ¿Cuánto es?',
	independent: '¿Te llevas 1 o no? Resuelve en columnas.',
	paper: 'Copia la cuenta en columnas en tu cuaderno y resuélvela.'
};
const SPLIT_TEXT: Record<Support, string> = {
	guided: 'Separa en decenas y unidades, y luego junta los dos resultados. ¿Cuánto es?',
	independent: 'Piensa en decenas y unidades. ¿Cuánto es?',
	paper: 'Resuélvela de cabeza: separa en decenas y unidades. Escribe en tu cuaderno cómo lo has pensado.'
};
const STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema. Se junta, así que sumamos. Empieza por las unidades y no olvides la que te llevas.',
	independent: 'Lee el problema y resuélvelo.',
	paper: 'Escribe la cuenta del problema en tu cuaderno y resuélvela.'
};

/** Unit S5 · Sumas llevando. Exchanging with blocks → the carry in columns → carry or not → in your head → stories. */
export function unitS5(seed = Date.now()): Unit<ColumnProblem, ColumnDemo> {
	const blocks = (s: number, support: Support) => step(BLOCKS_TEXT[support], support, generateCarryBlocks(seed + s));
	const col = (s: number, digits: 1 | 2, support: Support) => step(CARRY_TEXT[support], support, generateCarryColumn(seed + s, digits));
	const maybe = (s: number, carry: boolean, support: Support) =>
		step(MAYBE_TEXT[support], support, generateCarryColumn(seed + s, 2, carry));
	const split = (s: number, support: Support) => step(SPLIT_TEXT[support], support, generateCarrySplit(seed + s));
	const story = (s: number, support: Support) => step(STORY_TEXT[support], support, generateCarryStory(seed + s));

	return {
		id: 's5',
		title: 'Sumas llevando',
		lessons: [
			{
				id: 's5-l1',
				title: 'Diez unidades hacen una decena',
				steps: [
					explore('27 + 15: juntamos las unidades y salen 12. Con 10 unidades hacemos 1 decena. Toca los botones.', {
						type: 'blocks',
						op: '+',
						a: 27,
						b: 15
					}),
					explore('36 + 28: 6 + 8 son 14 unidades. Cambiamos 10 por 1 decena y quedan 4. Toca los botones.', {
						type: 'blocks',
						op: '+',
						a: 36,
						b: 28
					}),
					step(BLOCKS_TEXT.guided, 'guided', { type: 'blocks', op: '+', a: 18, b: 14 }),
					blocks(1, 'guided'),
					blocks(2, 'guided'),
					blocks(3, 'independent'),
					blocks(4, 'independent'),
					blocks(5, 'independent'),
					blocks(6, 'paper'),
					blocks(7, 'paper')
				]
			},
			{
				id: 's5-l2',
				title: 'La llevada en columnas',
				steps: [
					explore(
						'47 + 8: en las unidades, 7 + 8 = 15. Escribimos el 5 y nos llevamos 1, que se apunta pequeño encima de las decenas. 4 + 1 = 5 decenas. ¡Son 55!',
						{ type: 'column', op: '+', a: 47, b: 8, carryRow: true }
					),
					explore('25 + 38: 5 + 8 = 13. Escribimos el 3 y nos llevamos 1. En las decenas, 2 + 3 + 1 = 6. ¡Son 63!', {
						type: 'column',
						op: '+',
						a: 25,
						b: 38,
						carryRow: true
					}),
					step(CARRY_TEXT.guided, 'guided', { type: 'column', op: '+', a: 36, b: 7, carryRow: true }),
					col(20, 1, 'guided'),
					col(21, 2, 'guided'),
					col(22, 1, 'independent'),
					col(23, 2, 'independent'),
					col(24, 2, 'independent'),
					col(25, 1, 'independent'),
					col(26, 2, 'paper'),
					col(27, 2, 'paper')
				]
			},
			{
				id: 's5-l3',
				title: '¿Me llevo una o no?',
				steps: [
					explore('34 + 25: 4 + 5 = 9. No pasa de 9, así que no nos llevamos nada. 3 + 2 = 5. ¡Son 59!', {
						type: 'column',
						op: '+',
						a: 34,
						b: 25,
						carryRow: true
					}),
					explore('34 + 28: 4 + 8 = 12. Pasa de 9: escribimos el 2 y nos llevamos 1. 3 + 2 + 1 = 6. ¡Son 62!', {
						type: 'column',
						op: '+',
						a: 34,
						b: 28,
						carryRow: true
					}),
					maybe(30, true, 'guided'),
					maybe(31, false, 'guided'),
					maybe(32, false, 'independent'),
					maybe(33, true, 'independent'),
					maybe(34, true, 'independent'),
					maybe(35, false, 'independent'),
					maybe(36, true, 'paper'),
					maybe(37, false, 'paper')
				]
			},
			{
				id: 's5-l4',
				title: 'De cabeza',
				steps: [
					explore('38 + 25 de cabeza: 30 + 20 = 50 y 8 + 5 = 13. Juntamos 50 y 13: ¡son 63!'),
					explore('Con 13 unidades se hace 1 decena y sobran 3. Por eso 50 y 13 son 63.'),
					split(40, 'guided'),
					split(41, 'guided'),
					split(42, 'independent'),
					split(43, 'independent'),
					split(44, 'independent'),
					split(45, 'paper'),
					split(46, 'paper')
				]
			},
			{
				id: 's5-l5',
				title: 'Problemas',
				steps: [
					explore('En un problema, piensa qué pasa. Si algo se junta o llega, sumamos. No olvides la decena que te llevas.'),
					story(50, 'guided'),
					story(51, 'guided'),
					story(52, 'independent'),
					story(53, 'independent'),
					story(54, 'independent'),
					story(55, 'independent'),
					story(56, 'paper'),
					story(57, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => ColumnProblem)[] = [
	(s) => generateCarryColumn(s, 2),
	(s) => generateCarryColumn(s, 1),
	(s) => generateCarrySplit(s),
	(s) => generateCarryStory(s),
	(s) => generateCarryColumn(s, 2, false),
	(s) => generateCarryColumn(s, 2),
	(s) => generateCarryStory(s),
	(s) => generateCarrySplit(s)
];

/** Fresh problems for the S5 Unit Check-in (UI: Reto): sums with and without a carry, in columns, in your head and in stories. */
export function checkInS5(seed = Date.now()): ColumnProblem[] {
	return checkInProblems(column, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const s5 = defineUnit({ activity: column, unit: unitS5, checkIn: checkInS5 });
