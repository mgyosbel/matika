import { mental, type MentalDemo, type MentalStep } from '$lib/activities/mental/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateMental, type MentalKind, type MentalProblem } from '$lib/math/mental';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: MentalProblem): MentalStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: MentalDemo): MentalStep => ({ kind: 'explore', text, widget });

const LINE = 'Mira los saltos de la recta y calcula.';
const PAPER = 'En tu cuaderno: dibuja una recta vacía con los saltos, y escribe aquí el resultado.';

/** Unit S8 · Cálculo mental. Strategies within 100, each drawn as jumps on an empty number line. */
export function unitS8(seed = Date.now()): Unit<MentalProblem, MentalDemo> {
	const g = (k: MentalKind, n: number) => generateMental(seed + n, k);
	return {
		id: 's8',
		title: 'Cálculo mental',
		lessons: [
			{
				id: 's8-l1',
				title: 'Sumar y restar decenas',
				steps: [
					explore('Para sumar 30 al 47, saltamos de 10 en 10: 57, 67, 77. Las unidades no cambian: siguen siendo 7.', {
						type: 'tens',
						a: 47,
						b: 30,
						op: '+'
					}),
					explore('Para restar 40 al 76, saltamos de 10 en 10 hacia atrás: 66, 56, 46, 36. El 6 de las unidades se queda igual.', {
						type: 'tens',
						a: 76,
						b: 40,
						op: '-'
					}),
					step(LINE, 'guided', { type: 'tens', a: 25, b: 40, op: '+' }),
					step(LINE, 'guided', g('tens-', 1)),
					step(LINE, 'guided', g('tens+', 2)),
					step('Calcula de cabeza: solo cambian las decenas.', 'independent', g('tens+', 3)),
					step('Calcula de cabeza: solo cambian las decenas.', 'independent', g('tens-', 4)),
					step('Calcula de cabeza: solo cambian las decenas.', 'independent', g('tens+', 5)),
					step('Calcula de cabeza: solo cambian las decenas.', 'independent', g('tens-', 6)),
					step(PAPER, 'paper', g('tens+', 7))
				]
			},
			{
				id: 's8-l2',
				title: 'Pasar por la decena',
				steps: [
					explore('Para 38 + 5, primero completamos la decena: 38 + 2 = 40. Luego sumamos los 3 que quedan: 40 + 3 = 43.', {
						type: 'bridge',
						a: 38,
						b: 5,
						op: '+'
					}),
					explore('Para 43 − 5, primero bajamos al 40 quitando 3. Luego quitamos los 2 que quedan: 40 − 2 = 38.', {
						type: 'bridge',
						a: 43,
						b: 5,
						op: '-'
					}),
					step(LINE, 'guided', { type: 'bridge', a: 27, b: 6, op: '+' }),
					step(LINE, 'guided', g('bridge-', 11)),
					step(LINE, 'guided', g('bridge+', 12)),
					step('Calcula de cabeza: pasa por la decena.', 'independent', g('bridge+', 13)),
					step('Calcula de cabeza: pasa por la decena.', 'independent', g('bridge-', 14)),
					step('Calcula de cabeza: pasa por la decena.', 'independent', g('bridge+', 15)),
					step('Calcula de cabeza: pasa por la decena.', 'independent', g('bridge-', 16)),
					step(PAPER, 'paper', g('bridge+', 17))
				]
			},
			{
				id: 's8-l3',
				title: 'Sumar y restar 9',
				steps: [
					explore('Para 47 + 9, sumamos 10, que es fácil: 47 + 10 = 57. Pero 9 es 1 menos que 10: hemos sumado 1 de más, así que quitamos 1. 57 − 1 = 56.', {
						type: 'compensate',
						a: 47,
						b: 9,
						op: '+'
					}),
					explore('Para 53 − 9, restamos 10: 53 − 10 = 43. Hemos quitado 1 de más, así que lo devolvemos: 43 + 1 = 44.', {
						type: 'compensate',
						a: 53,
						b: 9,
						op: '-'
					}),
					explore('Con el 19 pasa igual: para 45 + 19, sumamos 20 y quitamos 1. 45 + 20 = 65, y 65 − 1 = 64.', {
						type: 'compensate',
						a: 45,
						b: 19,
						op: '+'
					}),
					step(LINE, 'guided', { type: 'compensate', a: 36, b: 9, op: '+' }),
					step(LINE, 'guided', g('compensate-', 21)),
					step(LINE, 'guided', g('compensate+', 22)),
					step('Calcula de cabeza: suma o resta la decena, y luego arregla el 1.', 'independent', g('compensate+', 23)),
					step('Calcula de cabeza: suma o resta la decena, y luego arregla el 1.', 'independent', g('compensate-', 24)),
					step('Calcula de cabeza: suma o resta la decena, y luego arregla el 1.', 'independent', g('compensate+', 25)),
					step('Calcula de cabeza: suma o resta la decena, y luego arregla el 1.', 'independent', g('compensate-', 26)),
					step(PAPER, 'paper', g('compensate+', 27))
				]
			},
			{
				id: 's8-l4',
				title: 'Dobles y mitades',
				steps: [
					explore('El doble de 7 es 7 + 7 = 14: dos saltos iguales de 7.', { type: 'double', n: 7 }),
					explore('El doble de 30 es 30 + 30: 3 decenas y 3 decenas son 6 decenas, 60.', { type: 'double', n: 30 }),
					explore('La mitad de 60 es 30: si llegamos al 60 con dos saltos iguales, cada salto es de 30.', { type: 'half', n: 60 }),
					step('Mira la recta: dos saltos iguales.', 'guided', g('double:small', 31)),
					step('Mira la recta: dos saltos iguales.', 'guided', g('double:tens', 32)),
					step('Mira la recta: dos saltos iguales.', 'guided', g('half:small', 33)),
					step('Mira la recta: dos saltos iguales.', 'guided', g('half:tens', 34)),
					step('Calcula de cabeza.', 'independent', g('double:tens', 35)),
					step('Calcula de cabeza.', 'independent', g('half:small', 36)),
					step('Calcula de cabeza.', 'independent', g('double:small', 37)),
					step('Calcula de cabeza.', 'independent', g('half:tens', 38)),
					step('En tu cuaderno: dibuja los dos saltos iguales, y escribe aquí el resultado.', 'paper', g('half:tens', 39))
				]
			},
			{
				id: 's8-l5',
				title: 'Separar y contar hacia delante',
				steps: [
					explore('Para 34 + 25, separamos el 25 en 20 y 5. Primero las decenas: 34 + 20 = 54. Luego las unidades: 54 + 5 = 59.', {
						type: 'split',
						a: 34,
						b: 25,
						op: '+'
					}),
					explore('Para 52 − 48, los números están muy cerca: contamos hacia delante desde el 48. Del 48 al 50 hay 2, y del 50 al 52, 2 más: 4.', {
						type: 'difference',
						a: 52,
						b: 48
					}),
					step(LINE, 'guided', g('split+', 41)),
					step(LINE, 'guided', g('split-', 42)),
					step('Cuenta los saltos desde el número pequeño hasta el grande.', 'guided', g('difference', 43)),
					step('Calcula de cabeza: primero las decenas, luego las unidades.', 'independent', g('split+', 44)),
					step('Calcula de cabeza: cuenta hacia delante desde el número pequeño.', 'independent', g('difference', 45)),
					step('Calcula de cabeza: primero las decenas, luego las unidades.', 'independent', g('split-', 46)),
					step('Calcula de cabeza: cuenta hacia delante desde el número pequeño.', 'independent', g('difference', 47)),
					step(
						'En tu cuaderno: explica con saltos en una recta vacía cómo lo calculas. Escribe aquí el resultado.',
						'paper',
						g('split+', 48)
					)
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: MentalKind[] = ['tens+', 'bridge+', 'compensate+', 'double:tens', 'bridge-', 'split+', 'compensate-', 'difference'];

/** Fresh problems for the S8 Unit Check-in (UI: Reto): one of each main strategy. */
export function checkInS8(seed = Date.now()): MentalProblem[] {
	return checkInProblems(mental, (s, i) => generateMental(s, MIX[i % MIX.length]), seed, CHECK_IN_SIZE);
}

export const s8 = defineUnit({ activity: mental, unit: unitS8, checkIn: checkInS8 });
