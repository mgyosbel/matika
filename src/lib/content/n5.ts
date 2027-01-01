import { placeValue, type PlaceDemo, type PlaceStep } from '$lib/activities/place-value/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { formatNumber } from '$lib/math/format';
import { generateCompose4, generateCount4, generateName4, generatePlace4, generateSplit4, generateWord4, type PlaceProblem } from '$lib/math/place-value';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: PlaceProblem): PlaceStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: PlaceDemo): PlaceStep => ({ kind: 'explore', text, widget });

const PAPER =
	'Dibuja en tu cuaderno los millares como cubos, las centenas como cuadrados, las decenas como palitos y las unidades como puntos. Luego escribe el número.';
const BLOCKS = 'Cuenta los cubos grandes de 1000 en 1000, luego las placas, las barras y los cubos pequeños. ¿Qué número es?';

/** Unit N5 · Millares. Make a thousand from 10 hundreds, read blocks, write and say numbers to 9999, decompose them. */
export function unitN5(seed = Date.now()): Unit<PlaceProblem, PlaceDemo> {
	return {
		id: 'n5',
		title: 'Millares',
		lessons: [
			{
				id: 'n5-l1',
				title: 'Hacer millares',
				steps: [
					explore('Tenemos 10 placas de centena. Júntalas para hacer un millar: ¡un cubo grande de 1000!', { type: 'bundle', n: 1000 }),
					explore('Un millar son 10 centenas, o sea, 1000 unidades. Se lee «mil».', { type: 'blocks', n: 1000 }),
					explore('Haz todos los millares que puedas.', { type: 'bundle', n: 1324 }),
					step('Haz millares con las placas. ¿Qué número es?', 'guided', { type: 'count', n: 1243, show: 'loose' }),
					step('Haz millares con las placas. ¿Qué número es?', 'guided', generateCount4(seed + 1, 'loose', 1, 1)),
					step(
						'Cuenta las placas, las barras y los cubos. Junta los millares en tu cabeza: ¿qué número es?',
						'independent',
						generateCount4(seed + 2, 'loose', 1, 1)
					),
					step(BLOCKS, 'independent', generateCount4(seed + 3, 'blocks', 1, 2)),
					step(BLOCKS, 'independent', generateCount4(seed + 4, 'blocks', 2, 3)),
					step(PAPER, 'paper', generateCount4(seed + 5, 'blocks', 1, 3))
				]
			},
			{
				id: 'n5-l2',
				title: 'Millares, centenas, decenas y unidades',
				steps: [
					explore(
						'El cubo grande es un millar, la placa es una centena, la barra es una decena y el cubo pequeño es una unidad. Los millares son las unidades de millar (UM): se escriben a la izquierda de las centenas.',
						{ type: 'blocks', n: 2153 }
					),
					explore('Con 3 millares tenemos el 3000, «tres mil». Así seguimos hasta el 9000, «nueve mil».', { type: 'blocks', n: 3000 }),
					step('Cuenta los cubos grandes.', 'guided', { type: 'place', n: 2314, place: 3, show: 'blocks' }),
					step('La cifra de las unidades de millar es la primera por la izquierda.', 'guided', generatePlace4(seed + 10, 'digits', 3)),
					step('Las centenas van justo después de las unidades de millar.', 'guided', generatePlace4(seed + 11, 'digits', 2)),
					step('¿Qué número es? Primero las unidades de millar.', 'guided', generateCount4(seed + 12, 'blocks', 1, 3)),
					step('Mira bien el lugar de cada cifra.', 'independent', generatePlace4(seed + 13, 'digits')),
					step('Mira bien el lugar de cada cifra.', 'independent', generatePlace4(seed + 14, 'digits', 3)),
					step(BLOCKS, 'independent', generateCount4(seed + 15, 'blocks', 1, 3)),
					step(PAPER, 'paper', generateCount4(seed + 16, 'blocks', 1, 2))
				]
			},
			{
				id: 'n5-l3',
				title: 'Escribir y leer hasta 9999',
				steps: [
					explore('3 unidades de millar, 7 centenas, 2 decenas y 5 unidades es el 3725. Se lee «tres mil setecientos veinticinco».', {
						type: 'blocks',
						n: 3725
					}),
					explore('El 1000 se lee «mil», nunca «un mil». El 1205 es «mil doscientos cinco».', { type: 'blocks', n: 1205 }),
					explore('El 3040 no tiene centenas ni unidades: el 0 guarda su sitio. Se lee «tres mil cuarenta».', { type: 'blocks', n: 3040 }),
					explore(
						`Con 10 millares se hace el ${formatNumber(10000)}, «diez mil». Desde las cinco cifras se deja un espacio pequeño: ${formatNumber(25000)}. Con cuatro cifras, no: 9999.`
					),
					step('¿Qué número es? Primero las unidades de millar.', 'guided', { type: 'compose', parts: [5, 2, 7, 3] }),
					step('¿Qué número es? Si un lugar tiene 0, escribe el 0.', 'guided', generateCompose4(seed + 20, 2)),
					step('Escribe el número con cifras.', 'guided', generateWord4(seed + 21, 'mil')),
					step('Escribe el número con cifras.', 'guided', { type: 'word', n: 3040 }),
					step('Escribe el número.', 'independent', generateCompose4(seed + 22, 1)),
					step('Escribe el número con cifras.', 'independent', generateWord4(seed + 23, 'round')),
					step('Escribe el número con cifras.', 'independent', generateWord4(seed + 24, 'zero')),
					step('Elige cómo se lee este número.', 'independent', { type: 'name', n: 1360 }),
					step('Elige cómo se lee este número.', 'independent', { type: 'name', n: 7005 }),
					step('Escribe el número en tu cuaderno, con cifras y con letras.', 'paper', generateWord4(seed + 26, 'zero'))
				]
			},
			{
				id: 'n5-l4',
				title: 'Descomponer',
				steps: [
					explore('3507 = 3000 + 500 + 7. También son 3 unidades de millar y 507 unidades, o 35 centenas y 7 unidades.', { type: 'blocks', n: 3507 }),
					step('¿Qué número falta?', 'guided', { type: 'split', n: 3507, parts: [7, 0, null, 3000], form: 'sum' }),
					step('Cada centena vale 100 unidades. ¿Qué número falta?', 'guided', { type: 'split', n: 3507, parts: [null, 0, 0, 3], form: 'places' }),
					step('Cada millar vale 10 centenas. ¿Qué número falta?', 'guided', { type: 'split', n: 4725, parts: [5, 2, null], form: 'places' }),
					step('¿Qué número falta?', 'guided', generateSplit4(seed + 30, 'sum')),
					step('¿Qué número falta?', 'independent', generateSplit4(seed + 31, 'sum')),
					step('¿Qué número falta?', 'independent', generateSplit4(seed + 32, 'thousands')),
					step('¿Qué número falta?', 'independent', generateSplit4(seed + 33, 'hundreds')),
					step('¿Qué número falta?', 'independent', generateSplit4(seed + 35, 'thousands')),
					step('Copia en tu cuaderno y completa.', 'paper', generateSplit4(seed + 34, 'sum'))
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => PlaceProblem)[] = [
	(s) => generateCount4(s, 'blocks', 1, 3),
	(s) => generatePlace4(s, 'digits', s % 2 === 0 ? 3 : undefined),
	(s) => generateCompose4(s, ([0, 1, 2, undefined] as const)[s % 4]),
	(s) => generateWord4(s, s % 2 === 0 ? 'zero' : 'any'),
	(s) => generateName4(s),
	(s) => generateSplit4(s, (['sum', 'thousands', 'hundreds'] as const)[s % 3])
];

/** Fresh problems for the N5 Unit Check-in (UI: Reto): a mix of every problem type, all to 9999. */
export function checkInN5(seed = Date.now()): PlaceProblem[] {
	return checkInProblems(placeValue, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const n5 = defineUnit({ activity: placeValue, unit: unitN5, checkIn: checkInN5 });
