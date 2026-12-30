import { bigNumbers, type BigNumberDemo, type BigNumberStep } from '$lib/activities/big-numbers/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	BIG_PLACE_CODES,
	BIG_PLACE_NAMES,
	formatBig,
	generateCompare,
	generateCompose,
	generateName,
	generateOrder,
	generatePlace,
	generateSplit,
	generateWord,
	type BigNumberProblem
} from '$lib/math/big-numbers';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: BigNumberProblem): BigNumberStep => ({
	kind: 'practice',
	text,
	support,
	problem
});
const explore = (text: string, widget?: BigNumberDemo): BigNumberStep => ({
	kind: 'explore',
	text,
	widget
});

const placeQuestion = (place: number, ask: 'digit' | 'value') =>
	ask === 'digit'
		? `¿Qué cifra está en las ${BIG_PLACE_NAMES[place]} (${BIG_PLACE_CODES[place]})?`
		: `¿Cuánto vale la cifra de las ${BIG_PLACE_NAMES[place]} (${BIG_PLACE_CODES[place]})?`;

/**
 * Unit N8 · Grandes números.
 * Millions up to 999 999 999 with narrow no-break space (U+202F) grouping,
 * reading and writing in Spanish, place-value table (CMM–U), decomposing,
 * comparing and ordering.
 */
export function unitN8(seed = Date.now()): Unit<BigNumberProblem, BigNumberDemo> {
	const l1GuidedPlace: BigNumberProblem = { type: 'place', n: 3456789, place: 6, ask: 'digit' };
	const l1IndepPlace1 = generatePlace(seed + 1, 'digit', 7, 8);
	const l1IndepPlace2 = generatePlace(seed + 2, 'digit', 7, 9);
	const l1IndepValue = generatePlace(seed + 3, 'value', 7, 8);

	const l3IndepSplit1 = generateSplit(seed + 20);
	const l3IndepSplit2 = generateSplit(seed + 21);
	const l3IndepValue = generatePlace(seed + 22, 'value', 7, 9);
	const l3IndepDigit = generatePlace(seed + 23, 'digit', 7, 9);
	const l3PaperSplit = generateSplit(seed + 24);

	return {
		id: 'n8',
		title: 'Grandes números',
		lessons: [
			{
				id: 'n8-l1',
				title: 'Millares y millones',
				steps: [
					explore(
						`A partir de cinco cifras dejamos un espacio estrecho de 3 en 3 desde la derecha, nunca punto ni coma: ${formatBig(10000)}, ${formatBig(100000)} y ${formatBig(1000000)}.`,
						{ type: 'grouping', nums: [10000, 100000, 1000000] }
					),
					explore('La tabla tiene tres grupos de tres casillas: Millones (CMM, DMM, UMM), Millares (CM, DM, UM) y Unidades (C, D, U).', {
						type: 'table',
						n: 1234567,
						highlight: 6
					}),
					step(placeQuestion(l1GuidedPlace.place, l1GuidedPlace.ask), 'guided', l1GuidedPlace),
					step('Elige cómo se lee este número. Fíjate en los dos grupos de tres ceros.', 'guided', { type: 'name', n: 1000000 }),
					step('Escribe «un millón» con cifras.', 'guided', { type: 'word', n: 1000000 }),
					step(placeQuestion(l1IndepPlace1.place, l1IndepPlace1.ask), 'independent', l1IndepPlace1),
					step(placeQuestion(l1IndepValue.place, l1IndepValue.ask), 'independent', l1IndepValue),
					step('Escribe el número con cifras.', 'independent', { type: 'word', n: 100000 }),
					step(placeQuestion(l1IndepPlace2.place, l1IndepPlace2.ask), 'independent', l1IndepPlace2),
					step('Dibuja la tabla Millones | Millares | Unidades en tu cuaderno y escribe este número. Luego escríbelo aquí.', 'paper', {
						type: 'word',
						n: 2050000
					})
				]
			},
			{
				id: 'n8-l2',
				title: 'Leer y escribir millones',
				steps: [
					explore('Cada grupo después del primero lleva 3 cifras. Si falta alguna, el 0 guarda su sitio.', { type: 'table', n: 125040008, highlight: 5 }),
					explore('Decimos «un millón» en singular y «dos millones» en plural. Delante de mil y millones decimos «veintiún» y «cien».', {
						type: 'grouping',
						nums: [1000000, 21000000, 125000000]
					}),
					step('Escribe el número con cifras. Si falta un lugar en un grupo de 3, escribe 0.', 'guided', {
						type: 'word',
						n: 125040008
					}),
					step('Elige cómo se lee este número. Fíjate en el singular y el plural.', 'guided', { type: 'name', n: 2000000 }),
					step('Forma el número con cifras. Completa cada grupo con 3 cifras.', 'guided', {
						type: 'compose',
						millions: 4,
						thousands: 35,
						units: 8
					}),
					step('Elige cómo se lee este número.', 'independent', { type: 'name', n: 21000000 }),
					step('Elige cómo se lee este número.', 'independent', { type: 'name', n: 100000000 }),
					step('Escribe el número con cifras.', 'independent', generateWord(seed + 10, 'agreement')),
					step('Escribe el número con cifras. Vigila los ceros.', 'independent', generateWord(seed + 11, 'zero')),
					step('Forma el número con cifras.', 'independent', generateCompose(seed + 12, true)),
					step('Escribe este número en tu cuaderno con letras y con cifras, separando los grupos con un espacio pequeño. Luego escríbelo aquí.', 'paper', {
						type: 'word',
						n: 30040005
					})
				]
			},
			{
				id: 'n8-l3',
				title: 'Descomponer grandes números',
				steps: [
					explore(`Descomponemos sumando lo que vale cada cifra según su casilla en la tabla.`, { type: 'table', n: 34508020, highlight: 6 }),
					step('¿Qué número falta en la descomposición?', 'guided', { type: 'split', n: 3500040, missingPlace: 5 }),
					step(placeQuestion(6, 'value'), 'guided', { type: 'place', n: 5421879, place: 6, ask: 'value' }),
					step('Forma el número con cifras.', 'guided', { type: 'compose', millions: 12, thousands: 0, units: 450 }),
					step('¿Qué número falta en la descomposición?', 'independent', l3IndepSplit1),
					step(placeQuestion(l3IndepValue.place, l3IndepValue.ask), 'independent', l3IndepValue),
					step('¿Qué número falta en la descomposición?', 'independent', l3IndepSplit2),
					step(placeQuestion(l3IndepDigit.place, l3IndepDigit.ask), 'independent', l3IndepDigit),
					step('Forma el número con cifras.', 'independent', generateCompose(seed + 25, true)),
					step('Copia la descomposición completa en tu cuaderno y encuentra el número que falta.', 'paper', l3PaperSplit)
				]
			},
			{
				id: 'n8-l4',
				title: 'Comparar y ordenar',
				steps: [
					explore(
						`Primero cuenta las cifras: ${formatBig(1020000)} tiene 7 y ${formatBig(980000)} tiene 6, así que ${formatBig(980000)} < ${formatBig(1020000)}.`,
						{ type: 'compare', a: 980000, b: 1020000 }
					),
					explore('Si tienen las mismas cifras, compara de izquierda a derecha hasta encontrar la primera diferente.', {
						type: 'compare',
						a: 2304000,
						b: 2034000
					}),
					step('Elige el signo correcto: <, = o >.', 'guided', { type: 'compare', a: 950000, b: 1000000 }),
					step('Elige el signo correcto: <, = o >.', 'guided', { type: 'compare', a: 4502000, b: 4502000 }),
					step('Toca los números de menor a mayor.', 'guided', { type: 'order', nums: [1200000, 980000, 1020000], dir: 'asc' }),
					step('Elige el signo correcto: <, = o >.', 'independent', generateCompare(seed + 30)),
					step('Elige el signo correcto: <, = o >.', 'independent', generateCompare(seed + 31)),
					step('Toca los números de mayor a menor.', 'independent', generateOrder(seed + 32, 'desc')),
					step('Toca los números de menor a mayor.', 'independent', generateOrder(seed + 33, 'asc')),
					step('Copia los tres números alineados por la derecha en tu cuaderno y ordénalos de mayor a menor. Luego tócalos aquí.', 'paper', {
						type: 'order',
						nums: [3050000, 2990000, 3500000],
						dir: 'desc'
					})
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => BigNumberProblem)[] = [
	(s) => generatePlace(s, 'digit', 7, 9),
	(s) => generatePlace(s, 'value', 7, 9),
	(s) => generateWord(s, s % 2 ? 'zero' : 'agreement'),
	(s) => generateName(s),
	(s) => generateCompose(s, true),
	(s) => generateSplit(s),
	(s) => generateCompare(s),
	(s) => generateOrder(s, s % 2 ? 'asc' : 'desc')
];

/** Fresh problems for the N8 Unit Check-in (UI: Reto): place, reading, writing, composing, splitting, comparing and ordering. */
export function checkInN8(seed = Date.now()): BigNumberProblem[] {
	return checkInProblems(bigNumbers, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const n8 = defineUnit({ activity: bigNumbers, unit: unitN8, checkIn: checkInN8 });
