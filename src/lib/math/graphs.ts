import { between, pick, rng } from './random';

export const GRAPH_MISTAKES = [
	'graphs:wrong-point',
	'graphs:off-by-step',
	'graphs:peak-low-swapped',
	'graphs:added-not-difference',
	'graphs:wrong-trend',
	'graphs:wrong-sector',
	'graphs:not-complement-100',
	'graphs:wrong-fraction',
	'graphs:percent-not-amount',
	'graphs:amount-not-percent'
] as const;

export type GraphMistake = (typeof GRAPH_MISTAKES)[number];

export type LineSeries = {
	title: string;
	unit: string;
	unitShort: string;
	labels: string[];
	values: number[];
	yMax: number;
	yStep: number;
};

export type PieSector = {
	label: string;
	percent: number;
	color: string;
};

export type PieChartData = {
	title: string;
	sectors: PieSector[];
};

export type LineValueProblem = {
	kind: 'line-value';
	series: LineSeries;
	pointIndex: number;
};

export type LinePeakProblem = {
	kind: 'line-peak';
	series: LineSeries;
	choices: string[];
};

export type LineLowProblem = {
	kind: 'line-low';
	series: LineSeries;
	choices: string[];
};

export type LineChangeProblem = {
	kind: 'line-change';
	series: LineSeries;
	fromIndex: number;
	toIndex: number;
};

export type LineTrendProblem = {
	kind: 'line-trend';
	series: LineSeries;
	fromIndex: number;
	toIndex: number;
	choices: string[];
};

export type PiePercentProblem = {
	kind: 'pie-percent';
	chart: PieChartData;
	sectorIndex: number;
};

export type PieMissingProblem = {
	kind: 'pie-missing';
	chart: PieChartData;
	missingIndex: number;
};

export type PieFractionProblem = {
	kind: 'pie-fraction';
	chart: PieChartData;
	sectorIndex: number;
	choices: string[];
};

export type PieAmountProblem = {
	kind: 'pie-amount';
	chart: PieChartData;
	sectorIndex: number;
	total: number;
	totalNoun: string;
};

export type PieMostProblem = {
	kind: 'pie-most';
	chart: PieChartData;
	choices: string[];
};

export type GraphProblem =
	| LineValueProblem
	| LinePeakProblem
	| LineLowProblem
	| LineChangeProblem
	| LineTrendProblem
	| PiePercentProblem
	| PieMissingProblem
	| PieFractionProblem
	| PieAmountProblem
	| PieMostProblem;

export const isLineProblem = (p: GraphProblem): p is LineValueProblem | LinePeakProblem | LineLowProblem | LineChangeProblem | LineTrendProblem =>
	p.kind.startsWith('line-');

export const isChoiceProblem = (p: GraphProblem): p is LinePeakProblem | LineLowProblem | LineTrendProblem | PieFractionProblem | PieMostProblem =>
	'choices' in p;

const LINE_CONTEXTS: Array<{
	title: string;
	unit: string;
	unitShort: string;
	labels: string[];
	yMax: number;
	yStep: number;
	minVal: number;
	maxVal: number;
}> = [
	{
		title: 'Temperatura de la semana',
		unit: 'grados',
		unitShort: '°C',
		labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
		yMax: 30,
		yStep: 5,
		minVal: 10,
		maxVal: 30
	},
	{
		title: 'Libros leídos por mes',
		unit: 'libros',
		unitShort: 'libros',
		labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May'],
		yMax: 20,
		yStep: 2,
		minVal: 4,
		maxVal: 18
	},
	{
		title: 'Visitantes del parque',
		unit: 'visitantes',
		unitShort: 'pers.',
		labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
		yMax: 50,
		yStep: 10,
		minVal: 10,
		maxVal: 50
	},
	{
		title: 'Altura de la planta',
		unit: 'centímetros',
		unitShort: 'cm',
		labels: ['S1', 'S2', 'S3', 'S4', 'S5'],
		yMax: 25,
		yStep: 5,
		minVal: 5,
		maxVal: 25
	},
	{
		title: 'Lluvia recogida',
		unit: 'litros',
		unitShort: 'L',
		labels: ['Sep', 'Oct', 'Nov', 'Dic', 'Ene'],
		yMax: 40,
		yStep: 10,
		minVal: 10,
		maxVal: 40
	}
];

function makeSeries(r: () => number, uniqueExtrema = true): LineSeries {
	const ctx = pick(r, LINE_CONTEXTS);
	const steps: number[] = [];
	for (let v = ctx.minVal; v <= ctx.maxVal; v += ctx.yStep) steps.push(v);
	const values: number[] = ctx.labels.map(() => pick(r, steps));

	if (uniqueExtrema && steps.length >= 3) {
		const maxVal = Math.max(...values);
		const minVal = Math.min(...values);
		if (maxVal === minVal) {
			values[0] = steps[0];
			values[values.length - 1] = steps[steps.length - 1];
		}
		// Ensure unique max: strictly lower every duplicate below max
		const curMax = Math.max(...values);
		const maxIdxs = values.map((v, i) => (v === curMax ? i : -1)).filter((i) => i >= 0);
		if (maxIdxs.length > 1) {
			const lower = steps.filter((s) => s < curMax);
			for (let k = 1; k < maxIdxs.length; k++) {
				if (lower.length > 0) values[maxIdxs[k]] = lower[Math.max(0, lower.length - 1 - (k % lower.length))];
			}
		}
		// Ensure unique min: strictly raise every duplicate above min (and below curMax)
		const curMin = Math.min(...values);
		const minIdxs = values.map((v, i) => (v === curMin ? i : -1)).filter((i) => i >= 0);
		if (minIdxs.length > 1) {
			const mid = steps.filter((s) => s > curMin && s < Math.max(...values));
			for (let k = 1; k < minIdxs.length; k++) {
				if (mid.length > 0) values[minIdxs[k]] = mid[k % mid.length];
			}
		}
	}

	return {
		title: ctx.title,
		unit: ctx.unit,
		unitShort: ctx.unitShort,
		labels: [...ctx.labels],
		values,
		yMax: ctx.yMax,
		yStep: ctx.yStep
	};
}

const PIE_COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444'];

const PIE_TEMPLATES: Array<{ title: string; labels: string[]; totalNoun: string; totals: number[] }> = [
	{
		title: 'Fruta favorita',
		labels: ['Manzana', 'Plátano', 'Fresa', 'Naranja'],
		totalNoun: 'alumnos',
		totals: [20, 40, 100]
	},
	{
		title: 'Deporte elegido',
		labels: ['Fútbol', 'Baloncesto', 'Natación', 'Tenis'],
		totalNoun: 'niños',
		totals: [20, 40, 100]
	},
	{
		title: 'Cómo vamos al cole',
		labels: ['A pie', 'Bici', 'Autobús', 'Coche'],
		totalNoun: 'alumnos',
		totals: [40, 60, 100]
	},
	{
		title: 'Mascotas de la clase',
		labels: ['Perro', 'Gato', 'Pez', 'Tortuga'],
		totalNoun: 'familias',
		totals: [20, 40, 100]
	}
];

const PIE_SPLITS: number[][] = [
	[50, 25, 25],
	[50, 30, 20],
	[40, 35, 25],
	[50, 20, 20, 10],
	[40, 30, 20, 10],
	[45, 25, 20, 10]
];

const FRIENDLY_SPLITS: number[][] = [
	[50, 25, 25],
	[50, 20, 20, 10],
	[40, 30, 20, 10],
	[60, 20, 20]
];

const FRACTION_BY_PERCENT: Record<number, string> = {
	10: '1/10',
	20: '1/5',
	25: '1/4',
	30: '3/10',
	40: '2/5',
	50: '1/2',
	60: '3/5',
	75: '3/4'
};

function makePie(r: () => number, splits = PIE_SPLITS): { chart: PieChartData; totalNoun: string; totals: number[] } {
	const tpl = pick(r, PIE_TEMPLATES);
	const split = pick(r, splits);
	const sectors: PieSector[] = split.map((percent, i) => ({
		label: tpl.labels[i],
		percent,
		color: PIE_COLORS[i % PIE_COLORS.length]
	}));
	return {
		chart: { title: tpl.title, sectors },
		totalNoun: tpl.totalNoun,
		totals: tpl.totals
	};
}

export function generateLineValue(seed: number): LineValueProblem {
	const r = rng(seed);
	const series = makeSeries(r, false);
	const pointIndex = between(r, 0, series.labels.length - 1);
	return { kind: 'line-value', series, pointIndex };
}

export function generateLinePeak(seed: number): LinePeakProblem {
	const r = rng(seed);
	const series = makeSeries(r, true);
	return { kind: 'line-peak', series, choices: [...series.labels] };
}

export function generateLineLow(seed: number): LineLowProblem {
	const r = rng(seed);
	const series = makeSeries(r, true);
	return { kind: 'line-low', series, choices: [...series.labels] };
}

export function generateLineChange(seed: number): LineChangeProblem {
	const r = rng(seed);
	const series = makeSeries(r, true);
	const fromIndex = between(r, 0, series.labels.length - 2);
	let toIndex = between(r, fromIndex + 1, series.labels.length - 1);
	if (series.values[fromIndex] === series.values[toIndex]) {
		const alt = series.values.findIndex((v, i) => i !== fromIndex && v !== series.values[fromIndex]);
		if (alt >= 0) toIndex = alt;
	}
	return {
		kind: 'line-change',
		series,
		fromIndex: Math.min(fromIndex, toIndex),
		toIndex: Math.max(fromIndex, toIndex)
	};
}

export function generateLineTrend(seed: number): LineTrendProblem {
	const r = rng(seed);
	const series = makeSeries(r, false);
	const fromIndex = between(r, 0, series.labels.length - 2);
	const toIndex = between(r, fromIndex + 1, series.labels.length - 1);
	return {
		kind: 'line-trend',
		series,
		fromIndex,
		toIndex,
		choices: ['Sube', 'Baja', 'Se mantiene igual']
	};
}

export function generatePiePercent(seed: number): PiePercentProblem {
	const r = rng(seed);
	const { chart } = makePie(r);
	const sectorIndex = between(r, 0, chart.sectors.length - 1);
	return { kind: 'pie-percent', chart, sectorIndex };
}

export function generatePieMissing(seed: number): PieMissingProblem {
	const r = rng(seed);
	const { chart } = makePie(r);
	const missingIndex = between(r, 0, chart.sectors.length - 1);
	return { kind: 'pie-missing', chart, missingIndex };
}

export function generatePieFraction(seed: number): PieFractionProblem {
	const r = rng(seed);
	const { chart } = makePie(r, FRIENDLY_SPLITS);
	const candidates = chart.sectors.map((s, i) => (FRACTION_BY_PERCENT[s.percent] ? i : -1)).filter((i) => i >= 0);
	const sectorIndex = pick(r, candidates);
	const rightFrac = FRACTION_BY_PERCENT[chart.sectors[sectorIndex].percent];
	const pool = ['1/2', '1/4', '1/5', '1/10', '2/5', '3/5', '3/10'].filter((f) => f !== rightFrac);
	const choices = [rightFrac, pool[0], pool[1]].sort();
	return { kind: 'pie-fraction', chart, sectorIndex, choices };
}

export function generatePieAmount(seed: number): PieAmountProblem {
	const r = rng(seed);
	const { chart, totalNoun } = makePie(r, FRIENDLY_SPLITS);
	const total = pick(r, [20, 40, 100]);
	const valid = chart.sectors.map((s, i) => (Number.isInteger((total * s.percent) / 100) ? i : -1)).filter((i) => i >= 0);
	const sectorIndex = pick(r, valid);
	return { kind: 'pie-amount', chart, sectorIndex, total, totalNoun };
}

export function generatePieMost(seed: number): PieMostProblem {
	const r = rng(seed);
	const { chart } = makePie(r, [
		[50, 25, 25],
		[50, 30, 20],
		[40, 35, 25],
		[50, 20, 20, 10],
		[40, 30, 20, 10]
	]);
	return { kind: 'pie-most', chart, choices: chart.sectors.map((s) => s.label) };
}

export function answerOf(p: GraphProblem): number {
	switch (p.kind) {
		case 'line-value':
			return p.series.values[p.pointIndex];
		case 'line-peak':
			return p.series.values.indexOf(Math.max(...p.series.values));
		case 'line-low':
			return p.series.values.indexOf(Math.min(...p.series.values));
		case 'line-change':
			return Math.abs(p.series.values[p.toIndex] - p.series.values[p.fromIndex]);
		case 'line-trend': {
			const diff = p.series.values[p.toIndex] - p.series.values[p.fromIndex];
			return diff > 0 ? 0 : diff < 0 ? 1 : 2;
		}
		case 'pie-percent':
			return p.chart.sectors[p.sectorIndex].percent;
		case 'pie-missing':
			return p.chart.sectors[p.missingIndex].percent;
		case 'pie-fraction': {
			const rightFrac = FRACTION_BY_PERCENT[p.chart.sectors[p.sectorIndex].percent];
			return p.choices.indexOf(rightFrac);
		}
		case 'pie-amount':
			return (p.total * p.chart.sectors[p.sectorIndex].percent) / 100;
		case 'pie-most': {
			const maxP = Math.max(...p.chart.sectors.map((s) => s.percent));
			return p.chart.sectors.findIndex((s) => s.percent === maxP);
		}
	}
}

export const isCorrectGraph = (p: GraphProblem, answer: number): boolean => answer === answerOf(p);

export function diagnoseGraph(p: GraphProblem, answer: number): GraphMistake | null {
	if (isCorrectGraph(p, answer)) return null;
	switch (p.kind) {
		case 'line-value': {
			const right = answerOf(p);
			if (Math.abs(answer - right) === p.series.yStep) return 'graphs:off-by-step';
			if (p.series.values.some((v, i) => i !== p.pointIndex && v === answer)) return 'graphs:wrong-point';
			return null;
		}
		case 'line-peak': {
			const minIdx = p.series.values.indexOf(Math.min(...p.series.values));
			if (answer === minIdx) return 'graphs:peak-low-swapped';
			return 'graphs:wrong-point';
		}
		case 'line-low': {
			const maxIdx = p.series.values.indexOf(Math.max(...p.series.values));
			if (answer === maxIdx) return 'graphs:peak-low-swapped';
			return 'graphs:wrong-point';
		}
		case 'line-change': {
			const a = p.series.values[p.fromIndex];
			const b = p.series.values[p.toIndex];
			if (answer === a + b) return 'graphs:added-not-difference';
			if (Math.abs(answer - Math.abs(b - a)) === p.series.yStep) return 'graphs:off-by-step';
			return null;
		}
		case 'line-trend':
			return 'graphs:wrong-trend';
		case 'pie-percent': {
			if (p.chart.sectors.some((s, i) => i !== p.sectorIndex && s.percent === answer)) return 'graphs:wrong-sector';
			return null;
		}
		case 'pie-missing': {
			const right = answerOf(p);
			if (answer === 100 - right) return 'graphs:not-complement-100';
			return null;
		}
		case 'pie-fraction':
			return 'graphs:wrong-fraction';
		case 'pie-amount': {
			const pct = p.chart.sectors[p.sectorIndex].percent;
			if (answer === pct) return 'graphs:percent-not-amount';
			return null;
		}
		case 'pie-most':
			return 'graphs:wrong-sector';
	}
}
