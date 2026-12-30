import { describe, expect, it } from 'vitest';
import {
	answerOf,
	diagnoseGraph,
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
	GRAPH_MISTAKES,
	isCorrectGraph,
	type GraphMistake
} from './graphs';

const validMistakes = new Set<string>(GRAPH_MISTAKES);

describe('graphs math', () => {
	it('has uniquely prefixed mistake ids', () => {
		expect(GRAPH_MISTAKES.length).toBe(validMistakes.size);
		for (const id of GRAPH_MISTAKES) {
			expect(id.startsWith('graphs:')).toBe(true);
		}
	});

	it('generates line-value problems with valid answer and diagnosis', () => {
		for (let seed = 1; seed <= 20; seed++) {
			const p = generateLineValue(seed);
			expect(p.kind).toBe('line-value');
			expect(p.series.labels.length).toBeGreaterThanOrEqual(5);
			expect(p.series.labels.length).toBe(p.series.values.length);
			const ans = answerOf(p);
			expect(isCorrectGraph(p, ans)).toBe(true);
			expect(isCorrectGraph(p, ans + 1)).toBe(false);
			expect(diagnoseGraph(p, ans + p.series.yStep)).toBe('graphs:off-by-step');
			const otherIdx = (p.pointIndex + 1) % p.series.values.length;
			if (p.series.values[otherIdx] !== ans) {
				const d = diagnoseGraph(p, p.series.values[otherIdx]);
				expect(d === null || validMistakes.has(d)).toBe(true);
			}
		}
	});

	it('generates line-peak and line-low with unique extremum', () => {
		for (let seed = 1; seed <= 20; seed++) {
			const peak = generateLinePeak(seed);
			const maxVal = Math.max(...peak.series.values);
			expect(peak.series.values.filter((v) => v === maxVal).length).toBe(1);
			const peakAns = answerOf(peak);
			expect(isCorrectGraph(peak, peakAns)).toBe(true);

			const minIdx = peak.series.values.indexOf(Math.min(...peak.series.values));
			if (minIdx !== peakAns) {
				expect(diagnoseGraph(peak, minIdx)).toBe('graphs:peak-low-swapped');
			}

			const low = generateLineLow(seed);
			const minVal = Math.min(...low.series.values);
			expect(low.series.values.filter((v) => v === minVal).length).toBe(1);
			const lowAns = answerOf(low);
			expect(isCorrectGraph(low, lowAns)).toBe(true);

			const maxIdx = low.series.values.indexOf(Math.max(...low.series.values));
			if (maxIdx !== lowAns) {
				expect(diagnoseGraph(low, maxIdx)).toBe('graphs:peak-low-swapped');
			}
		}
	});

	it('generates line-change with positive difference and sum diagnosis', () => {
		for (let seed = 1; seed <= 20; seed++) {
			const p = generateLineChange(seed);
			const a = p.series.values[p.fromIndex];
			const b = p.series.values[p.toIndex];
			expect(a).not.toBe(b);
			const ans = answerOf(p);
			expect(ans).toBe(Math.abs(b - a));
			expect(isCorrectGraph(p, ans)).toBe(true);
			expect(diagnoseGraph(p, a + b)).toBe('graphs:added-not-difference');
		}
	});

	it('generates line-trend with 3 choices (sube, baja, igual)', () => {
		for (let seed = 1; seed <= 20; seed++) {
			const p = generateLineTrend(seed);
			expect(p.choices.length).toBe(3);
			const ans = answerOf(p);
			expect(isCorrectGraph(p, ans)).toBe(true);
			const wrong = (ans + 1) % 3;
			expect(diagnoseGraph(p, wrong)).toBe('graphs:wrong-trend');
		}
	});

	it('generates pie-percent and pie-missing summing to 100', () => {
		for (let seed = 1; seed <= 20; seed++) {
			const pp = generatePiePercent(seed);
			const sum1 = pp.chart.sectors.reduce((s, x) => s + x.percent, 0);
			expect(sum1).toBe(100);
			const ans1 = answerOf(pp);
			expect(isCorrectGraph(pp, ans1)).toBe(true);

			const pm = generatePieMissing(seed);
			const sum2 = pm.chart.sectors.reduce((s, x) => s + x.percent, 0);
			expect(sum2).toBe(100);
			const ans2 = answerOf(pm);
			expect(ans2).toBe(pm.chart.sectors[pm.missingIndex].percent);
			expect(isCorrectGraph(pm, ans2)).toBe(true);
			const otherSum = 100 - ans2;
			if (otherSum !== ans2) {
				expect(diagnoseGraph(pm, otherSum)).toBe('graphs:not-complement-100');
			}
		}
	});

	it('generates pie-fraction with valid fraction choices', () => {
		for (let seed = 1; seed <= 20; seed++) {
			const p = generatePieFraction(seed);
			const sum = p.chart.sectors.reduce((s, x) => s + x.percent, 0);
			expect(sum).toBe(100);
			expect(p.choices.length).toBeGreaterThanOrEqual(3);
			const ans = answerOf(p);
			expect(isCorrectGraph(p, ans)).toBe(true);
			const wrong = (ans + 1) % p.choices.length;
			expect(diagnoseGraph(p, wrong)).toBe('graphs:wrong-fraction');
		}
	});

	it('generates pie-amount with integer answer and percent-not-amount diagnosis', () => {
		for (let seed = 1; seed <= 20; seed++) {
			const p = generatePieAmount(seed);
			const pct = p.chart.sectors[p.sectorIndex].percent;
			const ans = answerOf(p);
			expect(Number.isInteger(ans)).toBe(true);
			expect(ans).toBe((p.total * pct) / 100);
			expect(isCorrectGraph(p, ans)).toBe(true);
			if (pct !== ans) {
				const d: GraphMistake | null = diagnoseGraph(p, pct);
				expect(d).toBe('graphs:percent-not-amount');
			}
		}
	});

	it('generates pie-most with unique largest sector', () => {
		for (let seed = 1; seed <= 20; seed++) {
			const p = generatePieMost(seed);
			const maxP = Math.max(...p.chart.sectors.map((s) => s.percent));
			expect(p.chart.sectors.filter((s) => s.percent === maxP).length).toBe(1);
			const ans = answerOf(p);
			expect(isCorrectGraph(p, ans)).toBe(true);
			const wrong = (ans + 1) % p.chart.sectors.length;
			expect(diagnoseGraph(p, wrong)).toBe('graphs:wrong-sector');
		}
	});
});
