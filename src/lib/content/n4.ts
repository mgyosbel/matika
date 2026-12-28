import { placeValue, type PlaceDemo, type PlaceStep } from '$lib/activities/place-value/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateCompose3,
	generateCount3,
	generateName3,
	generatePlace3,
	generateSplit3,
	generateWord3,
	type PlaceProblem
} from '$lib/math/place-value';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: PlaceProblem): PlaceStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: PlaceDemo): PlaceStep => ({ kind: 'explore', text, widget });

const PAPER =
	'Dibuja en tu cuaderno las centenas como cuadrados, las decenas como palitos y las unidades como puntos. Luego escribe el número.';
const BLOCKS = 'Cuenta las placas de 100 en 100, las barras de 10 en 10 y luego los cubos. ¿Qué número es?';

/** Unit N4 · Centenas. Make a hundred from 10 tens, read blocks, write and say numbers to 999, decompose them. */
export function unitN4(seed = Date.now()): Unit<PlaceProblem, PlaceDemo> {
	return {
		id: 'n4',
		title: 'Centenas',
		lessons: [
			{
				id: 'n4-l1',
				title: 'Hacer centenas',
				steps: [
					explore('Tenemos 10 barras de decena. Júntalas para hacer una centena: ¡una placa de 100!', { type: 'bundle', n: 100 }),
					explore('Una centena son 10 decenas, o sea, 100 unidades. Haz todas las centenas que puedas.', { type: 'bundle', n: 234 }),
					step('Haz centenas con las barras. ¿Qué número es?', 'guided', { type: 'count', n: 125, show: 'loose' }),
					step('Haz centenas con las barras. ¿Qué número es?', 'guided', generateCount3(seed + 1, 'loose', 1, 2)),
					step('Cuenta las barras y los cubos. Junta las centenas en tu cabeza: ¿qué número es?', 'independent', generateCount3(seed + 2, 'loose', 1, 2)),
					step(BLOCKS, 'independent', generateCount3(seed + 3, 'blocks', 1, 3)),
					step(BLOCKS, 'independent', generateCount3(seed + 4, 'blocks', 2, 4)),
					step(PAPER, 'paper', generateCount3(seed + 5, 'blocks', 1, 3))
				]
			},
			{
				id: 'n4-l2',
				title: 'Centenas, decenas y unidades',
				steps: [
					explore(
						'La placa es una centena, la barra es una decena y el cubo es una unidad. Las centenas se escriben a la izquierda, luego las decenas y al final las unidades.',
						{ type: 'blocks', n: 352 }
					),
					explore('Mira el 253: tiene las mismas cifras que el 352, pero en otro orden. ¡No es el mismo número!', { type: 'blocks', n: 253 }),
					step('Cuenta las placas.', 'guided', { type: 'place', n: 352, place: 2, show: 'blocks' }),
					step('La cifra de las centenas es la primera por la izquierda.', 'guided', generatePlace3(seed + 10, 'digits', 2)),
					step('Las decenas están en el medio.', 'guided', generatePlace3(seed + 11, 'digits', 1)),
					step('¿Qué número es? Primero las centenas.', 'guided', generateCount3(seed + 12, 'blocks', 1, 4)),
					step('Mira bien el lugar de cada cifra.', 'independent', generatePlace3(seed + 13, 'digits')),
					step('Mira bien el lugar de cada cifra.', 'independent', generatePlace3(seed + 14, 'digits', 2)),
					step(BLOCKS, 'independent', generateCount3(seed + 15, 'blocks', 2, 5)),
					step(PAPER, 'paper', generateCount3(seed + 16, 'blocks', 1, 4))
				]
			},
			{
				id: 'n4-l3',
				title: 'Escribir y leer hasta 999',
				steps: [
					explore('4 centenas, 7 decenas y 2 unidades es el 472. Se lee «cuatrocientos setenta y dos».', { type: 'blocks', n: 472 }),
					explore('El 100 se lee «cien». Del 101 al 199 decimos «ciento»: el 105 es «ciento cinco».', { type: 'blocks', n: 105 }),
					explore('El 305 no tiene decenas: 3 centenas, 0 decenas y 5 unidades. El 0 guarda el sitio de las decenas.', { type: 'blocks', n: 305 }),
					step('¿Qué número es? Primero las centenas.', 'guided', { type: 'compose', parts: [2, 7, 4] }),
					step('¿Qué número es? Si un lugar tiene 0, escribe el 0.', 'guided', generateCompose3(seed + 20, 1)),
					step('Escribe el número con cifras.', 'guided', generateWord3(seed + 21, 'ciento')),
					step('Escribe el número con cifras.', 'guided', generateWord3(seed + 22, 'zero')),
					step('Escribe el número.', 'independent', generateCompose3(seed + 23, 0)),
					step('Escribe el número con cifras.', 'independent', generateWord3(seed + 24)),
					step('Escribe el número con cifras.', 'independent', generateWord3(seed + 25, 'zero')),
					step('Elige cómo se lee este número.', 'independent', generateName3(seed + 26)),
					step('Elige cómo se lee este número.', 'independent', { type: 'name', n: 108 }),
					step('Escribe el número en tu cuaderno, con cifras y con letras.', 'paper', generateWord3(seed + 27, 'zero'))
				]
			},
			{
				id: 'n4-l4',
				title: 'Descomponer',
				steps: [
					explore('472 = 400 + 70 + 2. También son 4 centenas y 72 unidades, o 47 decenas y 2 unidades.', { type: 'blocks', n: 472 }),
					step('¿Qué número falta?', 'guided', { type: 'split', n: 472, parts: [2, 70, null], form: 'sum' }),
					step('Cada decena vale 10 unidades. ¿Qué número falta?', 'guided', { type: 'split', n: 472, parts: [null, 0, 4], form: 'places' }),
					step('Cada centena vale 10 decenas. ¿Qué número falta?', 'guided', { type: 'split', n: 472, parts: [2, null], form: 'places' }),
					step('¿Qué número falta?', 'guided', generateSplit3(seed + 30, 'sum')),
					step('¿Qué número falta?', 'independent', generateSplit3(seed + 31, 'sum')),
					step('¿Qué número falta?', 'independent', generateSplit3(seed + 32, 'hundreds')),
					step('¿Qué número falta?', 'independent', generateSplit3(seed + 33, 'tens')),
					step('Copia en tu cuaderno y completa.', 'paper', generateSplit3(seed + 34, 'sum'))
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => PlaceProblem)[] = [
	(s) => generateCount3(s, 'blocks', 1, 5),
	(s) => generatePlace3(s, 'digits', s % 2 === 0 ? 2 : undefined),
	(s) => generateCompose3(s, s % 3 === 0 ? 1 : s % 3 === 1 ? 0 : undefined),
	(s) => generateWord3(s, s % 2 === 0 ? 'zero' : 'any'),
	(s) => generateName3(s),
	(s) => generateSplit3(s, (['sum', 'hundreds', 'tens'] as const)[s % 3])
];

/** Fresh problems for the N4 Unit Check-in (UI: Reto): a mix of every problem type, all to 999. */
export function checkInN4(seed = Date.now()): PlaceProblem[] {
	return checkInProblems(placeValue, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const n4 = defineUnit({ activity: placeValue, unit: unitN4, checkIn: checkInN4 });
