import { data, type DataDemo, type DataOrChartProblem, type DataOrChartStep } from '$lib/activities/data/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateBuildBar, generateBuildPictogram, generateChartQuestion, type Chart, type TableQuestionType } from '$lib/math/charts';
import { SURVEY_IDS, type SurveyId } from '$lib/math/data';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: DataOrChartProblem): DataOrChartStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: DataDemo): DataOrChartStep => ({ kind: 'explore', text, widget });

const PICT1: Chart = { kind: 'pictogram', scale: 1 };
const PICT2: Chart = { kind: 'pictogram', scale: 2 };
const BARS1: Chart = { kind: 'bars', labels: 1 };
const BARS2: Chart = { kind: 'bars', labels: 2 };

const PAPER_READ = {
	pictogram: 'Escribe en tu cuaderno el número de cada fila y responde.',
	bars: 'Escribe en tu cuaderno el número de cada barra y responde.'
};

function readText(chart: Chart, support: Support): string {
	if (chart.kind === 'pictogram') {
		if (support === 'paper') return PAPER_READ.pictogram;
		if (chart.scale === 1) return support === 'guided' ? 'Debajo de cada dibujo ves cuántos llevas.' : 'Cuenta los dibujos de la fila.';
		return support === 'guided'
			? 'Cada dibujo vale 2 y medio dibujo vale 1. Debajo de cada dibujo ves cuántos llevas.'
			: 'Mira la clave: cada dibujo vale 2 y medio dibujo vale 1.';
	}
	if (support === 'paper') return PAPER_READ.bars;
	if (support === 'guided') return 'Sigue la línea de puntos desde arriba de la barra hasta los números.';
	return chart.labels === 1 ? 'Mira dónde acaba la barra.' : 'Los números van de 2 en 2: cada línea sin número está en medio de dos números.';
}

function questionText(chart: Chart, type: TableQuestionType, support: Support): string {
	const unit = chart.kind === 'bars' ? 'barras' : 'filas';
	if (type === 'how-many') return readText(chart, support);
	if (support === 'paper') return PAPER_READ[chart.kind];
	if (support !== 'guided') return chart.kind === 'pictogram' && chart.scale === 2 ? 'Lee bien la pregunta. Cada dibujo vale 2.' : 'Lee bien la pregunta.';
	switch (type) {
		case 'most':
		case 'least':
			return `Compara las ${unit}.`;
		case 'difference':
			return 'Lee las dos y resta: el número mayor menos el menor.';
		case 'total':
			return `«En total» es juntar todas las ${unit}.`;
	}
}

const ask = (seed: number, support: Support, survey: SurveyId, chart: Chart, type: TableQuestionType, size = 3) =>
	step(questionText(chart, type, support), support, generateChartQuestion(seed, survey, chart, type, size));

/** Build Steps use the fruit and farm surveys: their short names keep the tally table, the chart and its buttons on one row on a tablet. */
const BUILD_PICT: Record<1 | 2, Record<Support, string>> = {
	1: {
		guided: 'Toca + para poner un dibujo por cada palote. Debajo de cada dibujo ves cuántos llevas.',
		independent: 'Dibuja la fila que te preguntan: un dibujo por cada uno.',
		paper: 'Dibuja el pictograma en tu cuaderno: un dibujo por cada uno.'
	},
	2: {
		guided: 'Cada dibujo vale 2: toca + para poner un dibujo por cada 2 palotes. Debajo de cada dibujo ves cuántos llevas.',
		independent: 'Dibuja la fila que te preguntan. Cada dibujo vale 2.',
		paper: 'Dibuja el pictograma en tu cuaderno: cada dibujo vale 2.'
	}
};
const buildPict = (seed: number, support: Support, survey: SurveyId, scale: 1 | 2) =>
	step(BUILD_PICT[scale][support], support, generateBuildPictogram(seed, survey, scale));

const BUILD_BAR: Record<Support, string> = {
	guided: 'Cuenta los palotes de la fila. Toca + hasta que la barra llegue a la línea de ese número.',
	independent: 'Haz la barra que te preguntan: empieza en el 0.',
	paper: 'Dibuja el gráfico de barras en tu cuaderno, desde el 0.'
};
const buildBar = (seed: number, support: Support, survey: SurveyId) => step(BUILD_BAR[support], support, generateBuildBar(seed, survey));

/** Unit E2 · Pictogramas y gráficos de barras. Reading and building pictograms (1 icon = 1, then 1 icon = 2) and bar charts, then asking them questions. */
export function unitE2(seed = Date.now()): Unit<DataOrChartProblem, DataDemo> {
	return {
		id: 'e2',
		title: 'Pictogramas y gráficos de barras',
		lessons: [
			{
				id: 'e2-l1',
				title: 'Pictogramas',
				steps: [
					explore('Un pictograma cuenta con dibujos. Toca «Otro»: por cada fruta de la tabla ponemos un dibujo en su fila.', {
						type: 'chart',
						chart: PICT1,
						table: {
							survey: 'fruta',
							rows: [
								{ category: 0, count: 3 },
								{ category: 1, count: 5 },
								{ category: 3, count: 2 }
							]
						}
					}),
					ask(seed + 1, 'guided', 'fruta', PICT1, 'how-many'),
					ask(seed + 2, 'guided', 'granja', PICT1, 'how-many'),
					buildPict(seed + 3, 'guided', 'granja', 1),
					ask(seed + 4, 'independent', 'tiempo', PICT1, 'how-many'),
					ask(seed + 5, 'independent', 'granja', PICT1, 'most'),
					ask(seed + 6, 'independent', 'fruta', PICT1, 'least', 4),
					buildPict(seed + 7, 'independent', 'fruta', 1),
					buildPict(seed + 8, 'independent', 'granja', 1),
					buildPict(seed + 9, 'paper', 'granja', 1)
				]
			},
			{
				id: 'e2-l2',
				title: 'Cada dibujo vale 2',
				steps: [
					explore('En este pictograma cada dibujo vale 2. Toca «Otro»: con 1 sale medio dibujo, y con 2, el dibujo entero.', {
						type: 'chart',
						chart: PICT2,
						table: {
							survey: 'granja',
							rows: [
								{ category: 0, count: 6 },
								{ category: 1, count: 3 },
								{ category: 3, count: 8 }
							]
						}
					}),
					ask(seed + 10, 'guided', 'granja', PICT2, 'how-many'),
					ask(seed + 11, 'guided', 'fruta', PICT2, 'how-many'),
					buildPict(seed + 12, 'guided', 'fruta', 2),
					ask(seed + 13, 'independent', 'tiempo', PICT2, 'how-many'),
					ask(seed + 14, 'independent', 'granja', PICT2, 'how-many'),
					ask(seed + 15, 'independent', 'fruta', PICT2, 'most'),
					buildPict(seed + 16, 'independent', 'granja', 2),
					buildPict(seed + 17, 'independent', 'fruta', 2),
					buildPict(seed + 18, 'paper', 'fruta', 2)
				]
			},
			{
				id: 'e2-l3',
				title: 'Gráficos de barras',
				steps: [
					explore('En un gráfico de barras, cada barra sube desde el 0. Toca «Otro» y mira cómo sube cada barra, línea a línea.', {
						type: 'chart',
						chart: BARS1,
						table: {
							survey: 'tiempo',
							rows: [
								{ category: 0, count: 7 },
								{ category: 1, count: 3 },
								{ category: 2, count: 5 }
							]
						}
					}),
					ask(seed + 20, 'guided', 'tiempo', BARS1, 'how-many'),
					ask(seed + 21, 'guided', 'fruta', BARS1, 'how-many'),
					buildBar(seed + 22, 'guided', 'granja'),
					ask(seed + 23, 'independent', 'granja', BARS1, 'how-many'),
					ask(seed + 24, 'independent', 'fruta', BARS2, 'how-many'),
					ask(seed + 25, 'independent', 'tiempo', BARS2, 'how-many', 4),
					ask(seed + 26, 'independent', 'granja', BARS1, 'least'),
					buildBar(seed + 27, 'independent', 'fruta'),
					buildBar(seed + 28, 'independent', 'granja'),
					buildBar(seed + 29, 'paper', 'granja')
				]
			},
			{
				id: 'e2-l4',
				title: 'Preguntas a los gráficos',
				steps: [
					explore('Un gráfico responde a muchas preguntas: ¿de cuál hay más?, ¿cuántos más?, ¿cuántos en total? Toca «Otro» y llena el gráfico.', {
						type: 'chart',
						chart: BARS1,
						table: {
							survey: 'granja',
							rows: [
								{ category: 0, count: 2 },
								{ category: 2, count: 6 },
								{ category: 3, count: 4 }
							]
						}
					}),
					ask(seed + 30, 'guided', 'fruta', BARS1, 'most'),
					ask(seed + 31, 'guided', 'granja', BARS1, 'difference'),
					ask(seed + 32, 'guided', 'tiempo', PICT1, 'total'),
					ask(seed + 33, 'independent', 'granja', PICT2, 'difference'),
					ask(seed + 34, 'independent', 'fruta', BARS2, 'total'),
					ask(seed + 35, 'independent', 'tiempo', PICT1, 'least', 4),
					ask(seed + 36, 'independent', 'fruta', BARS2, 'difference'),
					ask(seed + 37, 'independent', 'tiempo', PICT2, 'total'),
					ask(seed + 38, 'independent', 'granja', BARS1, 'most', 4),
					ask(seed + 39, 'paper', 'fruta', BARS1, 'total')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const survey = (s: number) => SURVEY_IDS[s % SURVEY_IDS.length];

const MIX: ((seed: number) => DataOrChartProblem)[] = [
	(s) => generateChartQuestion(s, survey(s), PICT1, 'how-many'),
	(s) => generateChartQuestion(s, survey(s), PICT2, 'how-many'),
	(s) => generateChartQuestion(s, survey(s), BARS1, 'how-many'),
	(s) => generateChartQuestion(s, survey(s), BARS2, 'how-many'),
	(s) => generateChartQuestion(s, survey(s), PICT2, 'most'),
	(s) => generateChartQuestion(s, survey(s), BARS1, 'least'),
	(s) => generateChartQuestion(s, survey(s), BARS1, 'difference'),
	(s) => generateChartQuestion(s, survey(s), PICT1, 'total')
];

/** Fresh problems for the E2 Unit Check-in (UI: Reto): each kind of chart and of question. */
export function checkInE2(seed = Date.now()): DataOrChartProblem[] {
	return checkInProblems(data, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const e2 = defineUnit({ activity: data, unit: unitE2, checkIn: checkInE2 });
