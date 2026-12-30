import { askOf, negative, type NegativeDemo, type NegativeStep } from '$lib/activities/negative/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateChange, generateCompare, generateOrder, generateRead, type NegativeProblem } from '$lib/math/negative';
import { defineUnit } from './unit';

const step = (support: Support, problem: NegativeProblem, text = askOf(problem)): NegativeStep => ({
	kind: 'practice',
	text,
	support,
	problem
});

const explore = (text: string, widget?: NegativeDemo): NegativeStep => ({ kind: 'explore', text, widget });

/** Unit N9 · Números negativos. Thermometer, sea level, elevator floors, and horizontal number line. */
export function unitN9(seed = Date.now()): Unit<NegativeProblem, NegativeDemo> {
	return {
		id: 'n9',
		title: 'Números negativos',
		lessons: [
			{
				id: 'n9-l1',
				title: 'Bajo cero y bajo el mar',
				steps: [
					explore('Por debajo de 0\u00a0°C hace frío y escribimos un signo − delante del número. Mira −3\u00a0°C en el termómetro.', {
						type: 'thermometer',
						value: -3,
						min: -10,
						max: 10,
						step: 1
					}),
					explore('El nivel del mar es 0\u00a0m. Lo que está por encima lleva + y lo que está por debajo lleva −.', {
						type: 'sea',
						values: [15, 0, -20],
						min: -25,
						max: 25,
						step: 5
					}),
					step('guided', { type: 'read', context: 'temp', n: -3, min: -10, max: 10, step: 1 }),
					step('guided', { type: 'read', context: 'sea', n: -15, min: -25, max: 25, step: 5 }),
					step('guided', { type: 'read', context: 'floor', n: -2, min: -3, max: 4, step: 1 }),
					step('independent', generateRead(seed + 1, 'temp')),
					step('independent', { type: 'read', context: 'sea', n: 0, min: -25, max: 25, step: 5 }),
					step('independent', generateRead(seed + 2, 'sea')),
					step('independent', generateRead(seed + 3, 'floor')),
					step(
						'paper',
						{ type: 'read', context: 'temp', n: -6, min: -10, max: 10, step: 1 },
						'Dibuja este termómetro en tu cuaderno y apunta la temperatura. Después escríbelo aquí.'
					)
				]
			},
			{
				id: 'n9-l2',
				title: 'La recta numérica',
				steps: [
					explore('La recta numérica sigue a la izquierda del 0 con los números negativos (−1, −2, −3…).', {
						type: 'line',
						min: -6,
						max: 6,
						step: 1,
						marks: [-4, 0, 3]
					}),
					explore('También usamos números negativos en los sótanos: debajo de la planta 0 está el sótano −1, luego el −2 y el −3.', {
						type: 'floor',
						floor: -2,
						min: -3,
						max: 4
					}),
					step('guided', { type: 'read', context: 'line', n: -3, min: -6, max: 6, step: 1 }),
					step('guided', { type: 'read', context: 'line', n: 2, min: -6, max: 6, step: 1 }),
					step('guided', { type: 'read', context: 'line', n: -5, min: -6, max: 6, step: 1 }),
					step('independent', generateRead(seed + 10, 'line')),
					step('independent', { type: 'read', context: 'line', n: 0, min: -6, max: 6, step: 1 }),
					step('independent', generateRead(seed + 11, 'line')),
					step('independent', generateRead(seed + 12, 'temp')),
					step(
						'paper',
						{ type: 'read', context: 'line', n: -7, min: -8, max: 4, step: 1 },
						'Dibuja la recta numérica en tu cuaderno, marca el 0 y encuentra qué número va en el ?. Después escríbelo aquí.'
					)
				]
			},
			{
				id: 'n9-l3',
				title: 'Comparar y ordenar',
				steps: [
					explore('Cuanto más abajo está la temperatura en el termómetro, más frío hace y menor es el número: −8\u00a0°C < −3\u00a0°C.', {
						type: 'thermometer',
						value: -8,
						compare: -3,
						min: -10,
						max: 5,
						step: 1
					}),
					explore('En la recta numérica, los números crecen hacia la derecha. El −8 está a la izquierda del −3, así que −8 < −3.', {
						type: 'line',
						min: -9,
						max: 4,
						step: 1,
						marks: [-8, -3, 0, 2]
					}),
					step('guided', { type: 'compare', context: 'temp', a: -8, b: -3, ask: 'less' }),
					step('guided', { type: 'compare', context: 'temp', a: -6, b: -2, ask: 'sign' }),
					step('guided', { type: 'order', context: 'line', items: [2, -5, 0, -1], dir: 'up' }),
					step('independent', generateCompare(seed + 20, 'temp', 'both-neg', 'sign')),
					step('independent', generateCompare(seed + 21, 'sea', 'mixed', 'less')),
					step('independent', generateCompare(seed + 22, 'temp', 'both-neg', 'more')),
					step('independent', generateOrder(seed + 23, 'temp', 'up')),
					step(
						'paper',
						{ type: 'order', context: 'sea', items: [-20, 10, -5, 0], dir: 'down' },
						'Escribe estos cuatro niveles en tu cuaderno de más alto a más bajo. Después ordénalos aquí.'
					)
				]
			},
			{
				id: 'n9-l4',
				title: 'Subir y bajar pasando el 0',
				steps: [
					explore('Para subir desde −3\u00a0°C en 5 grados, primero subimos 3 hasta 0\u00a0°C y luego 2 más hasta +2\u00a0°C.', {
						type: 'line',
						min: -5,
						max: 5,
						step: 1,
						jump: { from: -3, delta: 5 }
					}),
					explore('Para bajar desde +2\u00a0°C en 5 grados, primero bajamos 2 hasta 0\u00a0°C y luego 3 más hasta −3\u00a0°C.', {
						type: 'line',
						min: -5,
						max: 5,
						step: 1,
						jump: { from: 2, delta: -5 }
					}),
					step('guided', { type: 'change', context: 'temp', from: -3, delta: 5 }),
					step('guided', { type: 'change', context: 'temp', from: 2, delta: -5 }),
					step('guided', { type: 'change', context: 'floor', from: -2, delta: 4 }),
					step('independent', generateChange(seed + 30, 'temp', true)),
					step('independent', generateChange(seed + 31, 'sea', true)),
					step('independent', generateChange(seed + 32, 'line', true)),
					step('independent', generateChange(seed + 33, 'floor', true)),
					step(
						'paper',
						{ type: 'change', context: 'temp', from: -4, delta: 7 },
						'Dibuja una recta en tu cuaderno para dar el salto pasando por el 0. Después escribe la temperatura aquí.'
					)
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => NegativeProblem)[] = [
	(s) => generateRead(s, 'temp'),
	(s) => generateRead(s, 'sea'),
	(s) => generateRead(s, 'line'),
	(s) => generateCompare(s, 'temp', 'both-neg', s % 2 ? 'sign' : 'less'),
	(s) => generateCompare(s, 'sea', 'mixed', 'more'),
	(s) => generateOrder(s, s % 2 ? 'temp' : 'line', s % 2 ? 'up' : 'down'),
	(s) => generateChange(s, 'temp', true),
	(s) => generateChange(s, s % 2 ? 'sea' : 'floor', true)
];

/** Fresh problems for the N9 Unit Check-in (UI: Reto): reading, comparing, ordering, and crossing zero. */
export function checkInN9(seed = Date.now()): NegativeProblem[] {
	return checkInProblems(negative, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const n9 = defineUnit({ activity: negative, unit: unitN9, checkIn: checkInN9 });
