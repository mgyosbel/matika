import { data, type DataDemo, type DataStep } from '$lib/activities/data/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateCompare,
	generateDifference,
	generateHowMany,
	generateSortCount,
	generateTallyRead,
	generateTotal,
	SURVEY_IDS,
	type DataProblem,
	type SurveyId
} from '$lib/math/data';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: DataProblem): DataStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: DataDemo): DataStep => ({ kind: 'explore', text, widget });

const SORT_TEXT: Record<Support, string> = {
	guided: 'Señala con el dedo cada dibujo que te preguntan y cuenta en voz alta.',
	independent: 'Cuenta solo lo que te preguntan.',
	paper: 'En tu cuaderno, haz una tabla con una fila para cada dibujo y pon un palote por cada uno. Luego responde.'
};
const sort = (seed: number, support: Support, survey: SurveyId, size = 3) => step(SORT_TEXT[support], support, generateSortCount(seed, survey, size));

const TALLY_TEXT: Record<Support, string> = {
	guided: 'Debajo de cada grupo tachado ves cuántos llevas. Sigue contando los sueltos.',
	independent: 'Cuenta los grupos de 5 en 5 y luego los sueltos.',
	paper: 'Copia estos palotes en tu cuaderno, en grupos de 5, y cuéntalos.'
};
/** Guided tallies have at least one full group, so there is a running count to read. */
const tally = (seed: number, support: Support, max: number) => step(TALLY_TEXT[support], support, generateTallyRead(seed, max, support === 'guided' ? 6 : 3));

const READ_TEXT: Record<Support, string> = {
	guided: 'Busca la fila y cuenta sus palotes. Debajo de cada grupo de 5, si lo hay, ves cuántos llevas.',
	independent: 'Busca la fila y cuenta sus palotes.',
	paper: 'Copia la tabla en tu cuaderno y escribe al lado de cada fila su número. Luego responde.'
};
const read = (seed: number, support: Support, survey: SurveyId, size = 3) => step(READ_TEXT[support], support, generateHowMany(seed, survey, size));

const COMPARE_TEXT: Record<Support, string> = {
	guided: 'Mira los números de cada fila y compáralos.',
	independent: 'Compara las filas.',
	paper: 'Compara las filas.'
};
const compare = (seed: number, support: Support, survey: SurveyId, type: 'most' | 'least', size = 3) =>
	step(COMPARE_TEXT[support], support, generateCompare(seed, survey, type, size));

const DIFF_TEXT: Record<Support, string> = {
	guided: 'Empareja los palotes de las dos filas, uno con uno. Cuenta los que sobran.',
	independent: 'Lee bien la pregunta.',
	paper: 'Lee bien la pregunta.'
};
const diff = (seed: number, support: Support, survey: SurveyId) => step(DIFF_TEXT[support], support, generateDifference(seed, survey));

const TOTAL_TEXT: Record<Support, string> = {
	guided: '«En total» es juntar todas las filas.',
	independent: 'Lee bien la pregunta.',
	paper: 'Copia la tabla en tu cuaderno, escribe el número de cada fila y responde.'
};
const total = (seed: number, support: Support, survey: SurveyId, size = 3) => step(TOTAL_TEXT[support], support, generateTotal(seed, survey, size));

/** Unit E1 · Recoger datos. Sorting and counting, tally marks, then reading and asking questions of a tally table. */
export function unitE1(seed = Date.now()): Unit<DataProblem, DataDemo> {
	return {
		id: 'e1',
		title: 'Recoger datos',
		lessons: [
			{
				id: 'e1-l1',
				title: 'Clasificar y contar',
				steps: [
					explore('En el recreo hay fruta. Toca «Otro» y mira cómo cada fruta va a su fila. Por cada fruta dibujamos un palote.', {
						type: 'build',
						survey: 'fruta',
						items: [0, 1, 0, 2, 1, 0, 2, 0]
					}),
					sort(seed + 1, 'guided', 'fruta'),
					sort(seed + 2, 'guided', 'granja'),
					sort(seed + 3, 'independent', 'fruta'),
					sort(seed + 4, 'independent', 'granja'),
					sort(seed + 5, 'independent', 'tiempo'),
					sort(seed + 6, 'independent', 'granja', 4),
					sort(seed + 7, 'paper', 'fruta')
				]
			},
			{
				id: 'e1-l2',
				title: 'Palotes',
				steps: [
					explore('Contamos con palotes. Toca «Otro palote». El quinto palote cruza a los otros cuatro: así hacemos grupos de 5.', {
						type: 'tally',
						total: 12
					}),
					tally(seed + 10, 'guided', 9),
					tally(seed + 11, 'guided', 14),
					tally(seed + 12, 'guided', 20),
					tally(seed + 13, 'independent', 9),
					tally(seed + 14, 'independent', 14),
					tally(seed + 15, 'independent', 20),
					tally(seed + 16, 'independent', 20),
					tally(seed + 17, 'paper', 20)
				]
			},
			{
				id: 'e1-l3',
				title: 'Leer una tabla',
				steps: [
					explore('Apuntamos el tiempo de cada día del mes. Toca «Otro» y mira cómo crece cada fila.', {
						type: 'build',
						survey: 'tiempo',
						items: [0, 0, 2, 1, 0, 2, 0, 0, 1, 0, 2, 0]
					}),
					read(seed + 20, 'guided', 'tiempo'),
					read(seed + 21, 'guided', 'granja'),
					read(seed + 22, 'independent', 'fruta'),
					read(seed + 23, 'independent', 'granja', 4),
					read(seed + 24, 'independent', 'tiempo', 4),
					compare(seed + 25, 'independent', 'fruta', 'most'),
					compare(seed + 26, 'independent', 'granja', 'least'),
					read(seed + 27, 'paper', 'fruta', 4)
				]
			},
			{
				id: 'e1-l4',
				title: 'Preguntas a una tabla',
				steps: [
					explore('Una tabla responde a muchas preguntas: ¿de cuál hay más?, ¿cuántos más?, ¿cuántos en total? Toca «Otro» y llena la tabla de la granja.', {
						type: 'build',
						survey: 'granja',
						items: [0, 2, 2, 1, 2, 0, 2, 1, 2]
					}),
					compare(seed + 30, 'guided', 'granja', 'most'),
					compare(seed + 31, 'guided', 'tiempo', 'least'),
					diff(seed + 32, 'guided', 'fruta'),
					total(seed + 33, 'guided', 'granja'),
					compare(seed + 34, 'independent', 'fruta', 'least', 4),
					diff(seed + 35, 'independent', 'granja'),
					total(seed + 36, 'independent', 'tiempo'),
					diff(seed + 37, 'independent', 'tiempo'),
					compare(seed + 38, 'independent', 'tiempo', 'most', 4),
					total(seed + 39, 'independent', 'fruta', 4),
					total(seed + 40, 'paper', 'granja')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const survey = (s: number) => SURVEY_IDS[s % SURVEY_IDS.length];

const MIX: ((seed: number) => DataProblem)[] = [
	(s) => generateSortCount(s, survey(s), 3),
	(s) => generateTallyRead(s, 20),
	(s) => generateHowMany(s, survey(s), 3),
	(s) => generateCompare(s, survey(s), 'most'),
	(s) => generateDifference(s, survey(s)),
	(s) => generateHowMany(s, survey(s), 4),
	(s) => generateCompare(s, survey(s), 'least'),
	(s) => generateTotal(s, survey(s), 3)
];

/** Fresh problems for the E1 Unit Check-in (UI: Reto): one of each question kind. */
export function checkInE1(seed = Date.now()): DataProblem[] {
	return checkInProblems<DataProblem>(data, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const e1 = defineUnit({ activity: data, unit: unitE1, checkIn: checkInE1 });
