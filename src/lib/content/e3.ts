import { statsSummary, type StatsSummaryDemo, type StatsSummaryStep } from '$lib/activities/stats-summary/activity';
import type { Unit } from '$lib/engine/types';
import { rng } from '$lib/math/random';
import { makeDataset, pickStatsContext, type StatMeasure, type StatsSummaryProblem } from '$lib/math/stats-summary';
import { defineUnit } from './unit';

function makeProblem(
	r: () => number,
	kind: StatMeasure,
	count: number,
	min: number,
	max: number,
	sorted = false
): StatsSummaryProblem {
	const ctx = pickStatsContext(r);
	return {
		kind,
		title: ctx.title,
		unit: ctx.unit,
		values: makeDataset(r, { count, min, max }),
		sorted
	};
}

function practice(
	support: 'guided' | 'independent' | 'paper',
	problem: StatsSummaryProblem,
	text: string
): StatsSummaryStep {
	return {
		kind: 'practice',
		support,
		text,
		problem
	};
}

export function unitE3(seed = 1): Unit<StatsSummaryProblem, StatsSummaryDemo> {
	const r = rng(seed);
	const modeDemo = makeProblem(r, 'mode', 5, 1, 8, true);
	const rangeDemo = makeProblem(r, 'range', 5, 2, 12, true);
	const meanDemo = makeProblem(r, 'mean', 4, 2, 10, false);

	return {
		id: 'e3',
		title: 'Media, moda y rango',
		lessons: [
			{
				id: 'e3-l1',
				title: 'La moda',
				steps: [
					{
						kind: 'explore',
						text: 'La moda es el valor que más veces se repite en un conjunto de datos.',
						widget: {
							kind: 'mode',
							title: modeDemo.title,
							unit: modeDemo.unit,
							values: modeDemo.values,
							sorted: true
						}
					},
					practice('guided', makeProblem(r, 'mode', 4, 1, 8, true), 'Busca el valor que más veces se repite.'),
					practice(
						'guided',
						makeProblem(r, 'mode', 5, 1, 9, true),
						'Observa las barras marcadas y escribe la moda.'
					),
					practice('independent', makeProblem(r, 'mode', 5, 1, 10, false), '¿Cuál es la moda de estos datos?'),
					practice(
						'independent',
						makeProblem(r, 'mode', 6, 1, 12, false),
						'Cuenta cuántas veces sale cada dato y halla la moda.'
					),
					practice(
						'paper',
						makeProblem(r, 'mode', 7, 1, 12, false),
						'Ordena los datos en tu cuaderno y encuentra la moda.'
					)
				]
			},
			{
				id: 'e3-l2',
				title: 'El rango',
				steps: [
					{
						kind: 'explore',
						text: 'El rango es la diferencia entre el dato más grande y el más pequeño.',
						widget: {
							kind: 'range',
							title: rangeDemo.title,
							unit: rangeDemo.unit,
							values: rangeDemo.values,
							sorted: true
						}
					},
					practice('guided', makeProblem(r, 'range', 4, 1, 10, true), 'Resta el dato menor al dato mayor.'),
					practice(
						'guided',
						makeProblem(r, 'range', 5, 2, 12, true),
						'Fíjate en la barra más alta y en la más baja.'
					),
					practice('independent', makeProblem(r, 'range', 5, 1, 12, false), 'Calcula el rango: máximo \u2212 mínimo.'),
					practice('independent', makeProblem(r, 'range', 6, 2, 15, false), '¿Cuál es el rango de estos datos?'),
					practice(
						'paper',
						makeProblem(r, 'range', 7, 2, 18, false),
						'Anota el máximo y el mínimo en tu cuaderno y calcula el rango.'
					)
				]
			},
			{
				id: 'e3-l3',
				title: 'La media',
				steps: [
					{
						kind: 'explore',
						text: 'La media se calcula sumando todos los datos y dividiendo entre cuántos hay.',
						widget: {
							kind: 'mean',
							title: meanDemo.title,
							unit: meanDemo.unit,
							values: meanDemo.values,
							sorted: false
						}
					},
					practice('guided', makeProblem(r, 'mean', 4, 1, 8, false), 'Suma los 4 datos y divide entre 4.'),
					practice('guided', makeProblem(r, 'mean', 5, 1, 10, false), 'Suma todos los datos y divide entre 5.'),
					practice('independent', makeProblem(r, 'mean', 4, 2, 12, false), '¿Cuál es la media de estos datos?'),
					practice('independent', makeProblem(r, 'mean', 5, 2, 12, false), 'Calcula la media de este conjunto.'),
					practice(
						'paper',
						makeProblem(r, 'mean', 6, 2, 14, false),
						'Suma los datos en tu cuaderno y divide entre 6 para hallar la media.'
					)
				]
			}
		]
	};
}

const e3CheckIn = (seed: number, count: number): StatsSummaryProblem[] => {
	const r = rng(seed);
	const pool: StatsSummaryProblem[] = [
		makeProblem(r, 'mode', 5, 1, 10),
		makeProblem(r, 'range', 5, 1, 14),
		makeProblem(r, 'mean', 4, 1, 10),
		makeProblem(r, 'mode', 6, 1, 12),
		makeProblem(r, 'range', 6, 2, 16),
		makeProblem(r, 'mean', 5, 2, 12)
	];
	return pool.slice(0, count);
};

export const e3 = defineUnit({
	activity: statsSummary,
	unit: unitE3,
	checkIn: (seed = 1) => e3CheckIn(seed, 6)
});
