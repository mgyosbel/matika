import { describe, expect, it } from 'vitest';
import {
	answerOfChart,
	axisTicks,
	axisTop,
	diagnoseChart,
	generateBuildBar,
	generateBuildPictogram,
	generateChartQuestion,
	iconsOf,
	type ChartProblem
} from './charts';
import { SURVEY_IDS, type DataTable } from './data';

const fruit: DataTable = {
	survey: 'fruta',
	rows: [
		{ category: 0, count: 7 },
		{ category: 1, count: 4 },
		{ category: 2, count: 10 }
	]
};
const pict2 = { kind: 'pictogram', scale: 2 } as const;
const pict1 = { kind: 'pictogram', scale: 1 } as const;
const bars = { kind: 'bars', labels: 1 } as const;

describe('iconsOf', () => {
	it('draws one icon per thing when 1 icon = 1', () => {
		expect(iconsOf(5, 1)).toEqual({ whole: 5, half: false });
	});
	it('draws a half icon for 1 when 1 icon = 2', () => {
		expect(iconsOf(7, 2)).toEqual({ whole: 3, half: true });
		expect(iconsOf(8, 2)).toEqual({ whole: 4, half: false });
		expect(iconsOf(1, 2)).toEqual({ whole: 0, half: true });
	});
});

describe('bar chart axis', () => {
	it('starts at 0 and reaches the tallest bar', () => {
		for (const labels of [1, 2] as const)
			for (let max = 1; max <= 16; max++) {
				const top = axisTop(max, labels);
				expect(top).toBeGreaterThanOrEqual(max);
				expect(top % labels).toBe(0);
				const ticks = axisTicks(top, labels);
				expect(ticks[0]).toBe(0);
				expect(ticks.at(-1)).toBe(top);
			}
	});
	it('labels every line, or every other line', () => {
		expect(axisTicks(5, 1)).toEqual([0, 1, 2, 3, 4, 5]);
		expect(axisTicks(8, 2)).toEqual([0, 2, 4, 6, 8]);
	});
});

describe('answerOfChart', () => {
	it('answers a question about a chart like the same question about its table', () => {
		expect(answerOfChart({ type: 'chart', chart: pict2, question: { type: 'how-many', table: fruit, row: 0 } })).toBe(7);
		expect(answerOfChart({ type: 'chart', chart: bars, question: { type: 'total', table: fruit } })).toBe(21);
		expect(answerOfChart({ type: 'chart', chart: bars, question: { type: 'least', table: fruit } })).toBe(1);
	});
	it('counts icons to draw when building a pictogram', () => {
		const even: DataTable = {
			survey: 'fruta',
			rows: [
				{ category: 0, count: 6 },
				{ category: 1, count: 4 }
			]
		};
		expect(answerOfChart({ type: 'build-pictogram', scale: 2, table: even, row: 0 })).toBe(3);
		expect(answerOfChart({ type: 'build-pictogram', scale: 1, table: even, row: 1 })).toBe(4);
		expect(answerOfChart({ type: 'build-bar', table: fruit, row: 2 })).toBe(10);
	});
});

describe('diagnoseChart', () => {
	const read2 = (row: number): ChartProblem => ({ type: 'chart', chart: pict2, question: { type: 'how-many', table: fruit, row } });
	it('spots counting icons instead of things when 1 icon = 2', () => {
		expect(diagnoseChart(read2(0), 4)).toBe('data:counted-icons');
		expect(diagnoseChart(read2(2), 5)).toBe('data:counted-icons');
		expect(diagnoseChart({ type: 'chart', chart: pict2, question: { type: 'total', table: fruit } }, 11)).toBe('data:counted-icons');
	});
	it('spots a half icon read as 2 or left out', () => {
		expect(diagnoseChart(read2(0), 8)).toBe('data:half-as-whole');
		expect(diagnoseChart(read2(0), 6)).toBe('data:missed-half');
	});
	it('spots reading a bar against the wrong gridline', () => {
		const p: ChartProblem = { type: 'chart', chart: bars, question: { type: 'how-many', table: fruit, row: 0 } };
		expect(diagnoseChart(p, 8)).toBe('data:wrong-gridline');
		expect(diagnoseChart(p, 6)).toBe('data:wrong-gridline');
		expect(diagnoseChart(p, 4)).toBe('data:wrong-row');
		expect(diagnoseChart({ type: 'build-bar', table: fruit, row: 0 }, 6)).toBe('data:wrong-gridline');
		expect(diagnoseChart({ type: 'chart', chart: bars, question: { type: 'difference', table: fruit, a: 2, b: 1 } }, 5)).toBe('data:wrong-gridline');
		expect(diagnoseChart({ type: 'chart', chart: bars, question: { type: 'difference', table: fruit, a: 2, b: 1 } }, 7)).toBe('data:wrong-gridline');
		expect(diagnoseChart({ type: 'chart', chart: bars, question: { type: 'total', table: fruit } }, 20)).toBe('data:wrong-gridline');
		expect(diagnoseChart({ type: 'chart', chart: bars, question: { type: 'total', table: fruit } }, 22)).toBe('data:wrong-gridline');
	});
	it('keeps the table mistakes: más/menos swapped, total vs difference', () => {
		expect(diagnoseChart({ type: 'chart', chart: bars, question: { type: 'most', table: fruit } }, 1)).toBe('data:more-less-swapped');
		expect(diagnoseChart({ type: 'chart', chart: pict1, question: { type: 'difference', table: fruit, a: 2, b: 1 } }, 14)).toBe('data:total-not-difference');
		expect(diagnoseChart({ type: 'chart', chart: bars, question: { type: 'total', table: fruit } }, 6)).toBe('data:difference-not-total');
	});
	it('never reports tally mistakes on a chart', () => {
		for (let a = 0; a < 40; a++)
			expect(
				diagnoseChart({ type: 'chart', chart: pict1, question: { type: 'how-many', table: { survey: 'fruta', rows: [{ category: 0, count: 8 }] }, row: 0 } }, a)
			).not.toBe('data:miscount-five');
	});
	it('spots one icon per thing when building with 1 icon = 2', () => {
		const even: DataTable = {
			survey: 'fruta',
			rows: [
				{ category: 0, count: 6 },
				{ category: 1, count: 4 }
			]
		};
		expect(diagnoseChart({ type: 'build-pictogram', scale: 2, table: even, row: 0 }, 6)).toBe('data:one-icon-each');
		expect(diagnoseChart({ type: 'build-pictogram', scale: 2, table: even, row: 0 }, 2)).toBe('data:wrong-row');
	});
});

describe('generators', () => {
	it('keep pictogram rows short enough to draw and give distinct counts', () => {
		const bad: unknown[] = [];
		for (let seed = 0; seed < 200; seed++)
			for (const survey of SURVEY_IDS)
				for (const chart of [pict1, pict2, bars, { kind: 'bars', labels: 2 } as const])
					for (const type of ['how-many', 'most', 'least', 'difference', 'total'] as const) {
						const p = generateChartQuestion(seed, survey, chart, type);
						const cs = p.question.table.rows.map((r) => r.count);
						const ok =
							new Set(cs).size === cs.length &&
							cs.every((c) => c >= 1) &&
							(chart.kind === 'pictogram' ? cs.every((c) => iconsOf(c, chart.scale).whole <= 7) : Math.max(...cs) <= (chart.labels === 1 ? 10 : 16)) &&
							(p.question.type !== 'difference' || answerOfChart(p) > 0) &&
							(p.question.type !== 'total' || answerOfChart(p) <= 30);
						if (!ok) bad.push({ seed, survey, chart, type, counts: cs });
					}
		expect(bad).toEqual([]);
	});
	it('gives at least one half icon when reading 1 icon = 2', () => {
		for (let seed = 0; seed < 200; seed++) {
			const p = generateChartQuestion(seed, 'fruta', pict2, 'how-many');
			expect(p.question.table.rows.some((r) => r.count % 2 === 1)).toBe(true);
		}
	});
	it('builds pictograms of 1 icon = 2 from even counts only', () => {
		for (let seed = 0; seed < 200; seed++) {
			const p = generateBuildPictogram(seed, 'granja', 2);
			for (const r of p.table.rows) expect(r.count % 2).toBe(0);
			expect(answerOfChart(p)).toBeLessThanOrEqual(7);
		}
	});
	it('builds bars that fit the axis', () => {
		for (let seed = 0; seed < 200; seed++) {
			const p = generateBuildBar(seed, 'tiempo');
			expect(Math.max(...p.table.rows.map((r) => r.count))).toBeLessThanOrEqual(10);
		}
	});
});
