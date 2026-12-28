import { placeValue, type PlaceDemo, type PlaceStep } from '$lib/activities/place-value/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateCompose,
	generateCount,
	generateName,
	generatePlace,
	generateSplit,
	generateWord,
	type PlaceProblem
} from '$lib/math/place-value';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: PlaceProblem): PlaceStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: PlaceDemo): PlaceStep => ({ kind: 'explore', text, widget });

const PAPER = 'Dibuja en tu cuaderno las decenas como palitos y las unidades como puntos. Luego escribe el número.';

/** Unit N2 · Decenas y unidades. Make a ten, read blocks, write and say numbers, split them. */
export function unitN2(seed = Date.now()): Unit<PlaceProblem, PlaceDemo> {
	return {
		id: 'n2',
		title: 'Decenas y unidades',
		lessons: [
			{
				id: 'n2-l1',
				title: 'Hacer decenas',
				steps: [
					explore('Tenemos muchos cubos sueltos. Junta 10 para hacer una decena: ¡una barra roja!', { type: 'group', n: 23 }),
					explore('Una decena son 10 unidades. Haz todas las decenas que puedas.', { type: 'group', n: 35 }),
					step('Haz decenas con los cubos. ¿Qué número es?', 'guided', { type: 'count', n: 26, show: 'loose' }),
					step('Haz decenas con los cubos. ¿Qué número es?', 'guided', generateCount(seed + 1, 'loose', 21, 49)),
					step('Haz decenas con los cubos. ¿Qué número es?', 'guided', generateCount(seed + 2, 'loose', 31, 59)),
					step('Cuenta los cubos. Junta las decenas en tu cabeza: ¿qué número es?', 'independent', generateCount(seed + 3, 'loose', 21, 49)),
					step('Cuenta los cubos. Junta las decenas en tu cabeza: ¿qué número es?', 'independent', generateCount(seed + 4, 'loose', 31, 59)),
					step('Cuenta las barras de 10 en 10 y luego los cubos sueltos. ¿Qué número es?', 'independent', generateCount(seed + 5, 'blocks', 21, 69)),
					step(PAPER, 'paper', generateCount(seed + 6, 'blocks', 21, 59))
				]
			},
			{
				id: 'n2-l2',
				title: 'Decenas y unidades',
				steps: [
					explore('Las decenas van en rojo y las unidades en azul. Las decenas se escriben a la izquierda.', { type: 'blocks', n: 47 }),
					explore('Mira el 74: tiene 7 decenas y 4 unidades. ¡No es lo mismo que el 47!', { type: 'blocks', n: 74 }),
					step('Cuenta las barras rojas de 10 en 10.', 'guided', { type: 'place', n: 36, place: 1, show: 'blocks' }),
					step('Cuenta los cubos azules sueltos.', 'guided', generatePlace(seed + 10, 'blocks', 0)),
					step('Las decenas son la cifra roja.', 'guided', generatePlace(seed + 11, 'digits', 1)),
					step('¿Qué número es?', 'guided', generateCount(seed + 12, 'blocks', 21, 89)),
					step('Mira bien la cifra.', 'independent', generatePlace(seed + 13, 'digits')),
					step('Mira bien la cifra.', 'independent', generatePlace(seed + 14, 'digits')),
					step('¿Qué número es?', 'independent', generateCount(seed + 15, 'blocks', 21, 99)),
					step('¿Qué número es?', 'independent', generateCount(seed + 16, 'blocks', 21, 99)),
					step(PAPER, 'paper', generateCount(seed + 17, 'blocks', 21, 99))
				]
			},
			{
				id: 'n2-l3',
				title: 'Escribir y leer números',
				steps: [
					explore('4 decenas y 7 unidades es el 47. Se lee «cuarenta y siete».', { type: 'blocks', n: 47 }),
					explore('Del 11 al 19 hay solo 1 decena: el 17 es «diecisiete». ¡No lo confundas con «setenta», el 70!', { type: 'blocks', n: 17 }),
					step('¿Qué número es? Primero las decenas.', 'guided', { type: 'compose', parts: [7, 4] }),
					step('¿Qué número es? Primero las decenas.', 'guided', generateCompose(seed + 20)),
					step('Escribe el número con cifras.', 'guided', generateWord(seed + 21, true)),
					step('Escribe el número con cifras.', 'guided', generateWord(seed + 22)),
					step('Escribe el número.', 'independent', generateCompose(seed + 23)),
					step('Escribe el número con cifras.', 'independent', generateWord(seed + 24)),
					step('Escribe el número con cifras.', 'independent', generateWord(seed + 25, true)),
					step('Elige cómo se lee este número.', 'independent', generateName(seed + 26)),
					step('Elige cómo se lee este número.', 'independent', { type: 'name', n: 16 }),
					step('Escribe el número en tu cuaderno, con cifras y con letras.', 'paper', generateWord(seed + 27))
				]
			},
			{
				id: 'n2-l4',
				title: 'Romper una decena',
				steps: [
					explore('El 47 son 4 decenas y 7 unidades: 47 = 40 + 7.', { type: 'blocks', n: 47 }),
					explore('Si rompes una decena, te dan 10 unidades. ¡El número sigue siendo el mismo!', { type: 'break', n: 47 }),
					step('¿Qué número falta?', 'guided', { type: 'split', n: 47, parts: [null, 40], form: 'sum' }),
					step('Rompe una decena. ¿Cuántas unidades hay ahora?', 'guided', { type: 'split', n: 35, parts: [null, 2], form: 'places' }),
					step('Rompe una decena. ¿Cuántas unidades hay ahora?', 'guided', generateSplit(seed + 30, 'places')),
					step('¿Qué número es? Cuidado: hay más de 9 unidades.', 'guided', generateCompose(seed + 31, true)),
					step('¿Qué número falta?', 'independent', generateSplit(seed + 32, 'sum')),
					step('¿Qué número falta?', 'independent', generateSplit(seed + 33, 'sum')),
					step('Una decena se ha roto. ¿Cuántas unidades hay?', 'independent', generateSplit(seed + 34, 'places')),
					step('¿Qué número es? Cuidado: hay más de 9 unidades.', 'independent', generateCompose(seed + 35, true)),
					step('Copia en tu cuaderno y completa.', 'paper', generateSplit(seed + 36, 'places'))
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => PlaceProblem)[] = [
	(s) => generateCount(s, 'blocks', 21, 99),
	(s) => generatePlace(s),
	(s) => generateCompose(s, s % 3 === 0),
	(s) => generateWord(s, s % 2 === 0),
	(s) => generateName(s),
	(s) => generateSplit(s, s % 2 === 0 ? 'sum' : 'places')
];

/** Fresh problems for the N2 Unit Check-in (UI: Reto): a mix of every problem type. */
export function checkInN2(seed = Date.now()): PlaceProblem[] {
	return checkInProblems(placeValue, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const n2 = defineUnit({ activity: placeValue, unit: unitN2, checkIn: checkInN2 });
