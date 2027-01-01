import type { Activity, Step } from '$lib/engine/types';
import {
	answerOf,
	DATA_MISTAKES,
	diagnoseData,
	isCorrectData,
	tallyGroups,
	SURVEYS,
	type Category,
	type DataMistake,
	type DataProblem,
	type DataTable,
	type SurveyId
} from '$lib/math/data';
import { diagnoseChart, isChartProblem, isCorrectChart, type ChartProblem } from '$lib/math/charts';
import { chartQuestion, hintChart, refuerzoChart, workedChart, type ChartDemo } from './charts';

/** Demo Widgets: objects sorted one at a time into a tally table, or tally marks drawn one at a time. */
export type DataDemo = { type: 'build'; survey: SurveyId; items: number[] } | { type: 'tally'; total: number } | ChartDemo;

/** Any problem of the data Activity: E1's tally problems, or E2's pictograms and bar charts. */
export type DataOrChartProblem = DataProblem | ChartProblem;

export type DataStep = Step<DataProblem, DataDemo>;
export type DataOrChartStep = Step<DataOrChartProblem, DataDemo>;

const cat = (survey: SurveyId, i: number): Category => SURVEYS[survey].categories[i];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** "1 pera", "12 días de sol". */
export const categoryCount = (survey: SurveyId, i: number, n: number) => `${n} ${n === 1 ? cat(survey, i).one : cat(survey, i).many}`;
const marks = (n: number) => (n === 1 ? '1 palote' : `${n} palotes`);
const how = (feminine: boolean) => (feminine ? 'Cuántas' : 'Cuántos');
const article = (c: Category) => (c.feminine ? 'las' : 'los');

/** The question the Learner answers, shown and read aloud. */
export function question(p: DataOrChartProblem): string {
	if (isChartProblem(p)) return p.type === 'chart' ? question(p.question) : chartQuestion(p);
	switch (p.type) {
		case 'tally-read':
			return '¿Cuántos palotes hay?';
		case 'sort-count': {
			const c = cat(p.survey, p.target);
			return `¿${how(c.feminine)} ${c.many} ${SURVEYS[p.survey].verb}?`;
		}
		case 'how-many': {
			const t = p.table.survey;
			const c = cat(t, p.table.rows[p.row].category);
			return `¿${how(c.feminine)} ${c.many} ${SURVEYS[t].verb}?`;
		}
		case 'most':
		case 'least':
			return SURVEYS[p.table.survey][p.type];
		case 'difference': {
			const t = p.table.survey;
			const [a, b] = [cat(t, p.table.rows[p.a].category), cat(t, p.table.rows[p.b].category)];
			return `¿${how(a.feminine)} ${a.many} más que ${b.many} ${SURVEYS[t].verb}?`;
		}
		case 'total': {
			const t = SURVEYS[p.table.survey];
			return `¿${how(t.feminine)} ${t.many} ${t.verb} en total?`;
		}
	}
}

/** "Hay 2 grupos de 5 y 1 palote suelto: 5, 10, 11". */
function readTally(n: number): string {
	const { fives, loose } = tallyGroups(n);
	const parts = [];
	if (fives) parts.push(fives === 1 ? '1 grupo de 5' : `${fives} grupos de 5`);
	if (loose) parts.push(loose === 1 ? '1 palote suelto' : `${loose} palotes sueltos`);
	const seq = [...Array.from({ length: fives }, (_, i) => 5 * (i + 1)), ...Array.from({ length: loose }, (_, i) => 5 * fives + i + 1)];
	return `hay ${parts.join(' y ')}: ${seq.join(', ')}`;
}

const rowOf = (t: DataTable, row: number) => ({ c: cat(t.survey, t.rows[row].category), n: t.rows[row].count, i: t.rows[row].category });

function hintFor(p: DataProblem, mistake: DataMistake): string {
	const more = p.type === 'difference' && rowOf(p.table, p.a).c.feminine ? 'cuántas más' : 'cuántos más';
	switch (mistake) {
		case 'data:miscount-five':
			return 'Cada grupo tachado son 5 palotes: 4 de pie y 1 que los cruza. Cuenta los grupos de 5 en 5 y luego sigue con los sueltos.';
		case 'data:wrong-row':
			if (p.type === 'sort-count') {
				const c = cat(p.survey, p.target);
				return `Ese número es el de otro grupo. Cuenta solo ${article(c)} ${c.many}.`;
			}
			if (p.type === 'how-many') {
				const { c } = rowOf(p.table, p.row);
				return `Ese número es el de otra fila. Busca la fila de ${article(c)} ${c.many} y cuenta sus palotes.`;
			}
			break;
		case 'data:more-less-swapped':
			return p.type === 'least'
				? 'Esa es la fila que tiene más palotes. Busca la que tiene menos.'
				: 'Esa es la fila que tiene menos palotes. Busca la que tiene más.';
		case 'data:total-not-difference':
			return `Ese es el número de las dos filas juntas. Para saber ${more}, empareja los palotes de las dos filas, uno con uno, y cuenta los que sobran.`;
		case 'data:one-row':
			return `Ese es el número de una sola fila. Para saber ${more}, empareja los palotes de las dos filas, uno con uno, y cuenta los que sobran.`;
		case 'data:missed-row':
			return 'Ese número no cuenta todas las filas. «En total» es juntar todas las filas: cuenta los palotes de cada fila, sin dejarte ninguna.';
		case 'data:difference-not-total':
			return '«En total» es juntar, no comparar. Cuenta los palotes de todas las filas, sin dejarte ninguna.';
		case 'data:off-by-one':
			if (p.type === 'sort-count') {
				const c = cat(p.survey, p.target);
				const each = c.feminine ? 'una a una, sin saltarte ninguna' : 'uno a uno, sin saltarte ninguno';
				return `Casi. Señala ${article(c)} ${c.many} con el dedo, ${each}.`;
			}
			if (p.type === 'difference') return 'Casi. Empareja los palotes de las dos filas, uno con uno, y cuenta con cuidado los que sobran.';
			if (p.type === 'total') return 'Casi. Cuenta otra vez los palotes de todas las filas, tocando cada uno una sola vez.';
			return 'Casi. Cuenta otra vez, tocando cada palote una sola vez. Los grupos tachados son de 5.';
	}
	switch (p.type) {
		case 'sort-count': {
			const c = cat(p.survey, p.target);
			return `Busca solo ${article(c)} ${c.many} y ${c.feminine ? 'señálalas' : 'señálalos'} con el dedo mientras cuentas.`;
		}
		case 'tally-read':
			return 'Cuenta los grupos tachados de 5 en 5 y luego sigue con los palotes sueltos.';
		case 'how-many': {
			const { c } = rowOf(p.table, p.row);
			return `Busca la fila de ${article(c)} ${c.many}. Cuenta sus grupos de 5 en 5 y luego los sueltos.`;
		}
		case 'most':
			return 'Cuenta los palotes de cada fila y compara: ¿cuál tiene más?';
		case 'least':
			return 'Cuenta los palotes de cada fila y compara: ¿cuál tiene menos?';
		case 'difference':
			return 'Empareja los palotes de las dos filas, uno con uno. Los que sobran son los que hay de más.';
		case 'total':
			return '«En total» es juntar todas las filas. Cuenta los palotes de todas, sin dejarte ninguna.';
	}
}

export function workedData(p: DataProblem): string {
	const c = answerOf(p);
	switch (p.type) {
		case 'tally-read':
			return `${cap(readTally(c))}. Son ${marks(c)}.`;
		case 'sort-count': {
			const k = cat(p.survey, p.target);
			const seq = Array.from({ length: c }, (_, i) => i + 1).join(', ');
			return `Contamos solo ${article(k)} ${k.many}: ${seq}. ${cap(SURVEYS[p.survey].verb)} ${categoryCount(p.survey, p.target, c)}.`;
		}
		case 'how-many': {
			const t = p.table.survey;
			const { c: k, i } = rowOf(p.table, p.row);
			return `En la fila de ${k.many} ${readTally(c)}. ${cap(SURVEYS[t].verb)} ${categoryCount(t, i, c)}.`;
		}
		case 'most':
		case 'least': {
			const t = p.table.survey;
			const { c: k, n } = rowOf(p.table, c);
			const word = p.type === 'most' ? 'más' : 'menos';
			return `La fila de ${k.many} es la que tiene ${word} palotes: ${n}. ${cap(SURVEYS[t].verb)} ${word} ${k.many}.`;
		}
		case 'difference': {
			const t = p.table.survey;
			const a = rowOf(p.table, p.a);
			const b = rowOf(p.table, p.b);
			const one = a.c.feminine ? 'una' : 'un';
			const left = `${c === 1 ? 'sobra' : 'sobran'} ${categoryCount(t, a.i, c)}`;
			return `${cap(SURVEYS[t].verb)} ${categoryCount(t, a.i, a.n)} y ${categoryCount(t, b.i, b.n)}. Si emparejas cada ${b.c.one} con ${one} ${a.c.one}, ${left}: ${a.n} − ${b.n} = ${c}.`;
		}
		case 'total': {
			const t = SURVEYS[p.table.survey];
			return `Juntamos todas las filas: ${p.table.rows.map((r) => r.count).join(' + ')} = ${c}. ${cap(t.verb)} ${c} ${c === 1 ? t.one : t.many} en total.`;
		}
	}
}

/** The objects behind a table, row by row, for a demo that sorts them again. */
const itemsOf = (t: DataTable) => t.rows.flatMap((r) => Array(r.count).fill(r.category) as number[]);

/**
 * Collecting data (E1): sorting and counting, tally marks and questions about a tally table; and (E2) the same
 * questions about pictograms and bar charts, and building them. Answers are counts or row indexes. No written work.
 */
export const data: Activity<DataOrChartProblem, DataDemo, null> = {
	id: 'data',
	mistakes: DATA_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: (p, answer) => (isChartProblem(p) ? isCorrectChart(p, answer) : isCorrectData(p, answer)),
	diagnose: (p, { answer }) => (isChartProblem(p) ? diagnoseChart(p, answer) : diagnoseData(p, answer)),
	hint: (p, mistake) => (isChartProblem(p) ? hintChart(p, mistake as DataMistake) : hintFor(p, mistake as DataMistake)),
	worked: (p) => (isChartProblem(p) ? workedChart(p) : workedData(p)),
	demoNeedsDone: () => true,
	refuerzo(p) {
		if (isChartProblem(p)) return refuerzoChart(p);
		if (p.type === 'tally-read')
			return {
				kind: 'explore',
				text: 'Toca «Otro palote». Cada quinto palote cruza a los otros cuatro: así se ven los grupos de 5.',
				widget: { type: 'tally', total: p.count }
			};
		const survey = p.type === 'sort-count' ? p.survey : p.table.survey;
		const items = p.type === 'sort-count' ? p.items : itemsOf(p.table);
		return { kind: 'explore', text: 'Toca «Otro» y pon cada cosa en su fila con un palote.', widget: { type: 'build', survey, items } };
	},
	checkInText: 'Mira bien y responde.'
};
