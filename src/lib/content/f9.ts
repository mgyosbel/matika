import { compareDecimals, type CompareDecimalDemo } from '$lib/activities/compare-decimals/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Unit } from '$lib/engine/types';
import type { CompareDecimalProblem } from '$lib/math/compare-decimals';
import { defineUnit } from './unit';

const pCmp = (a100: number, b100: number, visual?: 'grid' | 'bar' | 'none'): CompareDecimalProblem => ({
	type: 'compare',
	a100,
	b100,
	visual
});

const pOrder = (values100: number[], direction: 'asc' | 'desc', choices: number[][], correct: number): CompareDecimalProblem => ({
	type: 'order',
	values100,
	direction,
	choices,
	correct
});

const pRound = (value100: number, target: 'unit' | 'tenth', choices: number[], correct: number): CompareDecimalProblem => ({
	type: 'round',
	value100,
	target,
	choices,
	correct
});

const CHECK_IN_POOL: CompareDecimalProblem[] = [
	pCmp(40, 25),
	pCmp(8, 20),
	pCmp(150, 150),
	pCmp(234, 243),
	pOrder(
		[40, 9, 25],
		'asc',
		[
			[9, 25, 40],
			[25, 9, 40],
			[40, 25, 9]
		],
		0
	),
	pOrder(
		[120, 108, 150],
		'desc',
		[
			[120, 150, 108],
			[150, 120, 108],
			[108, 120, 150]
		],
		1
	),
	pRound(230, 'unit', [200, 300, 250], 0),
	pRound(270, 'unit', [200, 300, 250], 1),
	pRound(350, 'unit', [300, 400, 350], 1),
	pRound(124, 'tenth', [120, 130, 100], 0),
	pRound(146, 'tenth', [140, 150, 100], 1),
	pRound(285, 'tenth', [280, 290, 300], 1)
];

/** Unit F9: Comparar y redondear decimales (4 Lessons fading support). */
export function unitF9(_seed = 0): Unit<CompareDecimalProblem, CompareDecimalDemo> {
	return {
		id: 'f9',
		title: 'Comparar y redondear decimales',
		lessons: [
			{
				id: 'f9-l1',
				title: 'Comparar decimales',
				steps: [
					{
						kind: 'explore',
						text: '¡Ojo! Tener más cifras detrás de la coma no hace el número mayor. 0,4 es lo mismo que 0,40, que es mayor que 0,25.',
						widget: { kind: 'compare-grid', a100: 40, b100: 25, caption: '0,40 > 0,25' }
					},
					{
						kind: 'explore',
						text: 'Alineamos la coma y comparamos de izquierda a derecha: unidades (U), décimas (d) y centésimas (c).',
						widget: { kind: 'compare-table', a100: 140, b100: 138, caption: '1,40 > 1,38' }
					},
					{
						kind: 'practice',
						text: 'Observa las cuadrículas y elige el signo.',
						problem: pCmp(30, 24, 'grid'),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: '¿Qué signo falta? Recuerda rellenar con un cero si hace falta.',
						problem: pCmp(50, 35),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Ahora sin ayuda.',
						problem: pCmp(109, 120),
						support: 'independent'
					}
				]
			},
			{
				id: 'f9-l2',
				title: 'Ordenar decimales',
				steps: [
					{
						kind: 'explore',
						text: 'Para ordenar varios decimales, comparamos primero las unidades (U), luego las décimas (d) y por último las centésimas (c).',
						widget: { kind: 'compare-table', a100: 9, b100: 40, caption: '0,09 < 0,40' }
					},
					{
						kind: 'practice',
						text: 'Elige la lista ordenada de menor a mayor.',
						problem: pOrder(
							[40, 9, 25],
							'asc',
							[
								[9, 25, 40],
								[25, 9, 40],
								[40, 25, 9]
							],
							0
						),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Ordena de mayor a menor.',
						problem: pOrder(
							[120, 108, 150],
							'desc',
							[
								[120, 150, 108],
								[150, 120, 108],
								[108, 120, 150]
							],
							1
						),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: 'Ordena de menor a mayor.',
						problem: pOrder(
							[230, 205, 219],
							'asc',
							[
								[205, 219, 230],
								[219, 205, 230],
								[230, 219, 205]
							],
							0
						),
						support: 'independent'
					}
				]
			},
			{
				id: 'f9-l3',
				title: 'Redondear a la unidad',
				steps: [
					{
						kind: 'explore',
						text: 'Para redondear a la unidad más cercana, mira las décimas: si son 5 o más, subimos a la siguiente unidad.',
						widget: { kind: 'round-line', value100: 270, target: 'unit', caption: '2,7 está más cerca de 3' }
					},
					{
						kind: 'explore',
						text: 'Si las décimas son menores que 5, nos quedamos en la misma unidad.',
						widget: { kind: 'round-line', value100: 230, target: 'unit', caption: '2,3 está más cerca de 2' }
					},
					{
						kind: 'practice',
						text: 'Mira la cifra de las décimas.',
						problem: pRound(320, 'unit', [300, 400, 350], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: '¿A qué unidad se redondea 4,8?',
						problem: pRound(480, 'unit', [400, 500, 450], 1),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Cuando la décima es 5, redondeamos hacia arriba.',
						problem: pRound(150, 'unit', [100, 200, 150], 1),
						support: 'independent'
					}
				]
			},
			{
				id: 'f9-l4',
				title: 'Redondear a la décima',
				steps: [
					{
						kind: 'explore',
						text: 'Para redondear a la décima más cercana, mira las centésimas: 5 o más sube una décima; menos de 5 se queda igual.',
						widget: { kind: 'round-line', value100: 146, target: 'tenth', caption: '1,46 está más cerca de 1,5' }
					},
					{
						kind: 'practice',
						text: 'Fíjate en la cifra de las centésimas.',
						problem: pRound(124, 'tenth', [120, 130, 100], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Redondea 2,67 a la décima.',
						problem: pRound(267, 'tenth', [260, 270, 300], 1),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: 'En tu cuaderno, escribe 3,85 entre 3,8 y 3,9. Después elige el redondeo a la décima.',
						problem: pRound(385, 'tenth', [380, 390, 400], 1),
						support: 'paper'
					}
				]
			}
		]
	};
}

export const checkInF9 = (seed = 0): CompareDecimalProblem[] =>
	checkInProblems(compareDecimals, (s) => CHECK_IN_POOL[Math.abs(s) % CHECK_IN_POOL.length], seed, 8);

export const f9 = defineUnit({ activity: compareDecimals, unit: unitF9, checkIn: checkInF9 });
