import { graphs, type GraphDemo, type GraphStep } from '$lib/activities/graphs/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateLineChange,
	generateLineLow,
	generateLinePeak,
	generateLineTrend,
	generateLineValue,
	generatePieAmount,
	generatePieFraction,
	generatePieMissing,
	generatePieMost,
	generatePiePercent,
	type GraphProblem
} from '$lib/math/graphs';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: GraphProblem): GraphStep => ({
	kind: 'practice',
	text,
	support,
	problem
});

const explore = (text: string, widget: GraphDemo): GraphStep => ({
	kind: 'explore',
	text,
	widget
});

const DEMO_LINE: GraphDemo = {
	type: 'line',
	series: {
		title: 'Temperatura de la semana',
		unit: 'grados',
		unitShort: '°C',
		labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
		values: [15, 20, 25, 20, 30],
		yMax: 30,
		yStep: 5
	}
};

const DEMO_PIE: GraphDemo = {
	type: 'pie',
	chart: {
		title: 'Fruta favorita',
		sectors: [
			{ label: 'Manzana', percent: 50, color: '#3b82f6' },
			{ label: 'Plátano', percent: 25, color: '#f59e0b' },
			{ label: 'Fresa', percent: 25, color: '#10b981' }
		]
	}
};

export function unitE6(seed = Date.now()): Unit<GraphProblem, GraphDemo> {
	return {
		id: 'e6',
		title: 'Gráficos de líneas y de sectores',
		lessons: [
			{
				id: 'e6-l1',
				title: 'Leer gráficos de líneas',
				steps: [
					explore('En un gráfico de líneas cada punto muestra un valor. Pulsa «Siguiente punto» para recorrer la semana.', DEMO_LINE),
					step('Sigue las líneas naranjas desde la etiqueta hasta el punto y lee el número en el eje vertical.', 'guided', generateLineValue(seed + 1)),
					step('Busca el punto más alto del gráfico.', 'guided', generateLinePeak(seed + 2)),
					step('Lee el valor en el punto que te preguntan.', 'independent', generateLineValue(seed + 3)),
					step('Busca el punto más bajo del gráfico.', 'independent', generateLineLow(seed + 4)),
					step('Anota en tu cuaderno los valores de cada punto y responde.', 'paper', generateLineValue(seed + 5))
				]
			},
			{
				id: 'e6-l2',
				title: 'Subidas, bajadas y tendencias',
				steps: [
					explore('Cuando la línea sube, el valor aumenta; cuando baja, disminuye.', DEMO_LINE),
					step('Compara los dos puntos señalados: si el segundo está más alto, sube.', 'guided', generateLineTrend(seed + 11)),
					step('Lee los dos puntos y resta el menor al mayor para saber la diferencia.', 'guided', generateLineChange(seed + 12)),
					step('¿Sube, baja o se mantiene igual entre los dos puntos?', 'independent', generateLineTrend(seed + 13)),
					step('Calcula la diferencia entre los dos puntos.', 'independent', generateLineChange(seed + 14)),
					step('Escribe en tu cuaderno los dos valores y su diferencia.', 'paper', generateLineChange(seed + 15))
				]
			},
			{
				id: 'e6-l3',
				title: 'Gráficos de sectores y porcentajes',
				steps: [
					explore('Un gráfico de sectores reparte un círculo en partes que siempre suman 100\u00a0%. Pulsa «Siguiente punto».', DEMO_PIE),
					step('Busca el sector señalado y lee su porcentaje.', 'guided', generatePiePercent(seed + 21)),
					step('Suma los porcentajes conocidos y calcula cuánto falta para 100\u00a0%.', 'guided', generatePieMissing(seed + 22)),
					step('Elige qué sector ocupa la mayor parte del círculo.', 'independent', generatePieMost(seed + 23)),
					step('Relaciona el porcentaje del sector con su fracción.', 'independent', generatePieFraction(seed + 24)),
					step('Copia en tu cuaderno los porcentajes del gráfico y calcula el que falta.', 'paper', generatePieMissing(seed + 25))
				]
			},
			{
				id: 'e6-l4',
				title: 'Problemas con gráficos',
				steps: [
					step('Calcula cuántos elementos corresponden a ese porcentaje del total.', 'guided', generatePieAmount(seed + 31)),
					step('Calcula la diferencia entre los dos puntos.', 'independent', generateLineChange(seed + 32)),
					step('Halla la cantidad que representa ese sector.', 'independent', generatePieAmount(seed + 33)),
					step('Identifica la tendencia entre los dos puntos.', 'independent', generateLineTrend(seed + 34)),
					step('Resuelve el problema en tu cuaderno usando el porcentaje y el total.', 'paper', generatePieAmount(seed + 35))
				]
			}
		]
	};
}

const GENERATORS: Array<(seed: number) => GraphProblem> = [
	generateLineValue,
	generateLinePeak,
	generateLineLow,
	generateLineChange,
	generateLineTrend,
	generatePiePercent,
	generatePieMissing,
	generatePieFraction,
	generatePieAmount,
	generatePieMost
];

export const e6 = defineUnit({
	activity: graphs,
	unit: unitE6,
	checkIn: (seed = Date.now()) =>
		checkInProblems(graphs, (s, i) => GENERATORS[i % GENERATORS.length](s + i * 17), seed, 10)
});
