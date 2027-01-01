import { between, rng } from './random';
import { answerOf, diagnoseData, makeTable, shuffle, type DataMistake, type DataProblem, type DataTable, type SurveyId } from './data';

/** Pictograms and bar charts (E2): the same tables as E1, drawn as rows of icons or as bars on a squared grid. */

/**
 * How a table is drawn: a pictogram where each icon stands for `scale` things (a half icon is 1 when
 * 1 icon = 2), or a vertical bar chart whose axis starts at 0 with a gridline at every 1 and a number on every `labels` lines.
 */
export type Chart = { kind: 'pictogram'; scale: 1 | 2 } | { kind: 'bars'; labels: 1 | 2 };

/** E1's questions about a table: how many, most, least, difference, total. */
export type TableQuestion = Extract<DataProblem, { table: DataTable }>;
export type TableQuestionType = TableQuestion['type'];

export type ChartProblem =
	/** A question about a table drawn as `chart`. */
	| { type: 'chart'; chart: Chart; question: TableQuestion }
	/** From a tally table: how many icons go in row `row` of a pictogram where 1 icon = `scale`? */
	| { type: 'build-pictogram'; scale: 1 | 2; table: DataTable; row: number }
	/** From a tally table: up to which gridline does the bar of row `row` go? */
	| { type: 'build-bar'; table: DataTable; row: number };

export const isChartProblem = (p: DataProblem | ChartProblem): p is ChartProblem =>
	p.type === 'chart' || p.type === 'build-pictogram' || p.type === 'build-bar';

/** The icons that draw `n` things: whole icons and, when 1 icon = 2 and `n` is odd, a half icon. */
export const iconsOf = (n: number, scale: 1 | 2) => ({ whole: Math.floor(n / scale), half: n % scale === 1 });

/** The top of a bar chart's axis: the tallest bar rounded up to a labelled line, at least 5. */
export const axisTop = (max: number, labels: 1 | 2) => Math.ceil(Math.max(5, max) / labels) * labels;

/** The numbers written on the axis, from 0. */
export const axisTicks = (top: number, labels: 1 | 2) => Array.from({ length: top / labels + 1 }, (_, i) => i * labels);

export function answerOfChart(p: ChartProblem): number {
	switch (p.type) {
		case 'chart':
			return answerOf(p.question);
		case 'build-pictogram':
			return p.table.rows[p.row].count / p.scale;
		case 'build-bar':
			return p.table.rows[p.row].count;
	}
}

export const isCorrectChart = (p: ChartProblem, answer: number) => answer === answerOfChart(p);

const mapCounts = (t: DataTable, f: (n: number) => number): DataTable => ({ ...t, rows: t.rows.map((r) => ({ ...r, count: f(r.count) })) });
const COUNTS: TableQuestionType[] = ['how-many', 'difference', 'total'];

export function diagnoseChart(p: ChartProblem, answer: number): DataMistake {
	const c = answerOfChart(p);
	if (answer === c) return 'data:unknown';
	const otherRow = (t: DataTable, row: number, f = (n: number) => n) => t.rows.some((r, i) => i !== row && f(r.count) === answer);
	switch (p.type) {
		case 'build-pictogram':
			if (p.scale === 2 && answer === p.table.rows[p.row].count) return 'data:one-icon-each';
			if (otherRow(p.table, p.row, (n) => n / p.scale)) return 'data:wrong-row';
			return Math.abs(answer - c) === 1 ? 'data:off-by-one' : 'data:unknown';
		case 'build-bar':
			if (otherRow(p.table, p.row)) return 'data:wrong-row';
			return Math.abs(answer - c) === 1 ? 'data:wrong-gridline' : 'data:unknown';
		case 'chart': {
			const q = p.question;
			if (p.chart.kind === 'pictogram' && p.chart.scale === 2 && COUNTS.includes(q.type)) {
				const as = (f: (n: number) => number) => answerOf({ ...q, table: mapCounts(q.table, f) } as TableQuestion);
				if (answer === as((n) => Math.ceil(n / 2))) return 'data:counted-icons';
				if (answer === as((n) => 2 * Math.ceil(n / 2))) return 'data:half-as-whole';
				if (answer === as((n) => 2 * Math.floor(n / 2))) return 'data:missed-half';
			}
			if (p.chart.kind === 'bars' && q.type === 'how-many') {
				if (otherRow(q.table, q.row)) return 'data:wrong-row';
				if (Math.abs(answer - c) === 1) return 'data:wrong-gridline';
			}
			const m = diagnoseData(q, answer);
			if (p.chart.kind === 'bars' && COUNTS.includes(q.type) && (m === 'data:off-by-one' || (m === 'data:miscount-five' && Math.abs(answer - c) === 1)))
				return 'data:wrong-gridline';
			if (m !== 'data:miscount-five') return m;
			return Math.abs(answer - c) === 1 ? 'data:off-by-one' : 'data:unknown';
		}
	}
}

/** The counts a chart can draw: at most 7 icons in a row, at most 10 (or 16 when labelled every 2) on an axis. */
function range(chart: Chart): [number, number] {
	if (chart.kind === 'pictogram') return chart.scale === 1 ? [1, 7] : [1, 14];
	return chart.labels === 1 ? [1, 10] : [2, 16];
}

/** A question about a table of `size` rows drawn as `chart`. Totals stay within 30; pictograms of 1 icon = 2 have a half icon. */
export function generateChartQuestion(
	seed: number,
	survey: SurveyId,
	chart: Chart,
	type: TableQuestionType,
	size = 3
): Extract<ChartProblem, { type: 'chart' }> {
	const r = rng(seed);
	let [lo, hi] = range(chart);
	if (type === 'total') hi = Math.min(hi, Math.floor(30 / size));
	let t = makeTable(r, survey, size, lo, hi);
	while (chart.kind === 'pictogram' && chart.scale === 2 && t.rows.every((row) => row.count % 2 === 0)) t = makeTable(r, survey, size, lo, hi);
	const pick = () => between(r, 0, size - 1);
	let question: TableQuestion;
	if (type === 'how-many') question = { type, table: t, row: pick() };
	else if (type === 'difference') {
		const [b, a] = shuffle(
			r,
			t.rows.map((_, i) => i)
		)
			.slice(0, 2)
			.sort((x, y) => t.rows[x].count - t.rows[y].count);
		question = { type, table: t, a, b };
	} else question = { type, table: t };
	return { type: 'chart', chart, question };
}

/** A tally table to draw as a pictogram, one row at a time; with 1 icon = 2 every count is even, so no half icons. */
export function generateBuildPictogram(seed: number, survey: SurveyId, scale: 1 | 2, size = 3): Extract<ChartProblem, { type: 'build-pictogram' }> {
	const r = rng(seed);
	const t = makeTable(r, survey, size, 1, 7);
	return { type: 'build-pictogram', scale, table: mapCounts(t, (n) => n * scale), row: between(r, 0, size - 1) };
}

/** A tally table to draw as a bar chart labelled at every line. */
export function generateBuildBar(seed: number, survey: SurveyId, size = 3): Extract<ChartProblem, { type: 'build-bar' }> {
	const r = rng(seed);
	return { type: 'build-bar', table: makeTable(r, survey, size, 1, 10), row: between(r, 0, size - 1) };
}
