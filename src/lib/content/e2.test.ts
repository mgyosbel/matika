import { describe, expect, it } from 'vitest';
import { data, question } from '$lib/activities/data/activity';
import { answerOfChart, isChartProblem } from '$lib/math/charts';
import { DATA_MISTAKES } from '$lib/math/data';
import { BUILT } from './built';
import { checkInE2, CHECK_IN_SIZE, unitE2 } from './e2';

describe('unitE2', () => {
	const unit = unitE2(42);
	const practice = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

	it('is built', () => {
		expect(BUILT.e2.activity).toBe(data);
	});

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore to paper', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			for (const r of [1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('only uses charts, and covers reading and building both kinds and every question', () => {
		const ps = practice.map((s) => s.problem);
		for (const p of ps) expect(isChartProblem(p)).toBe(true);
		const kinds = new Set(
			ps.map((p) => (p.type === 'chart' ? `${p.chart.kind}:${p.question.type}` : p.type === 'build-pictogram' ? `build:${p.scale}` : p.type))
		);
		for (const k of [
			'pictogram:how-many',
			'bars:how-many',
			'build:1',
			'build:2',
			'build-bar',
			'pictogram:total',
			'bars:difference',
			'bars:most',
			'pictogram:least'
		])
			expect(kinds).toContain(k);
		expect(ps.some((p) => p.type === 'chart' && p.chart.kind === 'pictogram' && p.chart.scale === 2)).toBe(true);
		expect(ps.some((p) => p.type === 'chart' && p.chart.kind === 'bars' && p.chart.labels === 2)).toBe(true);
	});

	it('asks, answers and explains every problem, with hints at every Support level, for many seeds', () => {
		for (let seed = 0; seed < 40; seed++)
			for (const l of unitE2(seed).lessons)
				for (const s of l.steps) {
					expect(s.text).not.toMatch(/\p{Extended_Pictographic}/u);
					if (s.kind !== 'practice') continue;
					const p = s.problem;
					expect(isChartProblem(p) && data.isCorrect(p, answerOfChart(p))).toBe(true);
					expect(question(p)).toMatch(/^¿.*\?$/);
					expect(data.worked(p)).not.toMatch(/undefined|NaN/);
					for (const m of DATA_MISTAKES) expect(data.hint(p, m, s.support)).not.toMatch(/undefined|palotes sueltos|grupos? de 5/);
				}
	});

	it('only builds pictograms of 1 icon = 2 from even counts', () => {
		for (let seed = 0; seed < 40; seed++)
			for (const l of unitE2(seed).lessons)
				for (const s of l.steps)
					if (s.kind === 'practice' && s.problem.type === 'build-pictogram' && s.problem.scale === 2)
						for (const r of s.problem.table.rows) expect(r.count % 2).toBe(0);
	});
});

describe('checkInE2', () => {
	it('mixes charts and questions without repeats', () => {
		const ps = checkInE2(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(data.key)).size).toBe(CHECK_IN_SIZE);
		const charts = ps.flatMap((p) => (p.type === 'chart' ? [`${p.chart.kind}`] : []));
		expect(new Set(charts)).toEqual(new Set(['pictogram', 'bars']));
	});
});
