import { percentages, type PercentageDemo } from '$lib/activities/percentages/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Unit } from '$lib/engine/types';
import type { BenchmarkPercent, PercentageProblem } from '$lib/math/percentages';
import { defineUnit } from './unit';

const pGrid = (percent: number, choices: number[], correct: number): PercentageProblem => ({
	type: 'grid',
	percent,
	choices,
	correct
});

const pBenchmark = (percent: BenchmarkPercent, total: number, choices: number[], correct: number): PercentageProblem => ({
	type: 'benchmark',
	percent,
	total,
	choices,
	correct
});

const pWord = (
	kind: 'discount' | 'increase',
	percent: 10 | 20 | 25 | 50,
	price: number,
	item: string,
	choices: number[],
	correct: number
): PercentageProblem => ({
	type: 'word',
	kind,
	percent,
	price,
	item,
	choices,
	correct
});

const CHECK_IN_POOL: PercentageProblem[] = [
	pGrid(25, [25, 75, 50], 0),
	pGrid(40, [60, 40, 4], 1),
	pGrid(50, [50, 25, 10], 0),
	pBenchmark(10, 90, [9, 10, 45], 0),
	pBenchmark(25, 80, [25, 20, 8], 1),
	pBenchmark(50, 64, [32, 50, 16], 0),
	pBenchmark(75, 40, [20, 10, 30], 2),
	pBenchmark(20, 50, [10, 20, 25], 0),
	pWord('discount', 25, 40, 'camiseta', [30, 10, 50], 0),
	pWord('discount', 10, 60, 'mochila', [6, 54, 66], 1),
	pWord('increase', 10, 50, 'libro', [55, 5, 45], 0),
	pWord('increase', 50, 20, 'balón', [10, 25, 30], 2)
];

/** Unit F12: Porcentajes (4 Lessons fading support: explore → guided → independent → paper). */
export function unitF12(_seed = 0): Unit<PercentageProblem, PercentageDemo> {
	return {
		id: 'f12',
		title: 'Porcentajes',
		lessons: [
			{
				id: 'f12-l1',
				title: '¿Qué es el porcentaje?',
				steps: [
					{
						kind: 'explore',
						text: 'Un porcentaje (%) indica cuántas partes tomamos de cada 100. En una cuadrícula de 10 × 10, cada cuadrito vale 1\u00a0%.',
						widget: { kind: 'grid', percent: 25, showFraction: true, caption: '25 de cada 100 = 25\u00a0%' }
					},
					{
						kind: 'explore',
						text: 'La mitad de la cuadrícula son 50 cuadritos: eso es el 50\u00a0%.',
						widget: { kind: 'grid', percent: 50, showFraction: true, caption: '50 de cada 100 = 50\u00a0%' }
					},
					{
						kind: 'practice',
						text: 'Cuenta las filas completas de 10 y elige el porcentaje.',
						problem: pGrid(30, [30, 70, 3], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Fíjate bien en los cuadritos pintados.',
						problem: pGrid(10, [90, 10, 20], 1),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Ahora sin ayuda: ¿qué porcentaje está pintado?',
						problem: pGrid(75, [25, 50, 75], 2),
						support: 'independent'
					}
				]
			},
			{
				id: 'f12-l2',
				title: 'Porcentajes de referencia',
				steps: [
					{
						kind: 'explore',
						text: 'Para calcular el 50\u00a0% dividimos entre 2 (la mitad). Para el 25\u00a0% dividimos entre 4 (un cuarto).',
						widget: { kind: 'benchmark', percent: 25, total: 80, caption: '25\u00a0% es un cuarto: 80 : 4 = 20' }
					},
					{
						kind: 'explore',
						text: 'Para el 10\u00a0% dividimos entre 10. Para el 20\u00a0%, dividimos entre 5 (o el doble del 10\u00a0%).',
						widget: { kind: 'benchmark', percent: 10, total: 70, caption: '10\u00a0% es la décima parte: 70 : 10 = 7' }
					},
					{
						kind: 'practice',
						text: 'El 50\u00a0% es la mitad.',
						problem: pBenchmark(50, 60, [30, 50, 15], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'El 10\u00a0% es dividir entre 10.',
						problem: pBenchmark(10, 80, [10, 8, 40], 1),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'El 25\u00a0% es un cuarto: divide entre 4.',
						problem: pBenchmark(25, 40, [25, 4, 10], 2),
						support: 'independent'
					}
				]
			},
			{
				id: 'f12-l3',
				title: 'Calcular el 20\u00a0%, 75\u00a0% y 100\u00a0%',
				steps: [
					{
						kind: 'explore',
						text: 'El 75\u00a0% son tres cuartos (3 veces el 25\u00a0%). El 100\u00a0% es todo completo.',
						widget: { kind: 'benchmark', percent: 75, total: 40, caption: '25\u00a0% de 40 es 10; tres veces 10 es 30' }
					},
					{
						kind: 'practice',
						text: 'Divide entre 5 para hallar el 20\u00a0%.',
						problem: pBenchmark(20, 50, [10, 20, 25], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Calcula el 75\u00a0% usando tres veces el 25\u00a0%.',
						problem: pBenchmark(75, 80, [20, 60, 40], 1),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: 'El 100\u00a0% es la cantidad completa.',
						problem: pBenchmark(100, 35, [35, 100, 0], 0),
						support: 'independent'
					}
				]
			},
			{
				id: 'f12-l4',
				title: 'Descuentos y subidas',
				steps: [
					{
						kind: 'explore',
						text: 'En un descuento primero calculamos la rebaja y después la restamos al precio inicial.',
						widget: { kind: 'word', kindWord: 'discount', percent: 25, price: 40, item: 'camiseta', caption: '40\u00a0€ − 10\u00a0€ = 30\u00a0€' }
					},
					{
						kind: 'practice',
						text: 'Calcula el descuento y réstalo al precio.',
						problem: pWord('discount', 50, 30, 'chaqueta', [15, 45, 20], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'En una subida, suma el aumento al precio inicial.',
						problem: pWord('increase', 10, 50, 'libro', [5, 55, 45], 1),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: 'En tu cuaderno, dibuja una cuadrícula de 10 × 10 y resuelve el problema.',
						problem: pWord('discount', 20, 50, 'mochila', [10, 40, 60], 1),
						support: 'paper'
					}
				]
			}
		]
	};
}

export const checkInF12 = (seed = 0): PercentageProblem[] => checkInProblems(percentages, (s) => CHECK_IN_POOL[Math.abs(s) % CHECK_IN_POOL.length], seed, 8);

export const f12 = defineUnit({ activity: percentages, unit: unitF12, checkIn: checkInF12 });
