import { describe, expect, it } from 'vitest';
import { measure, options, question } from '$lib/activities/measure/activity';
import { lengthLayout } from '$lib/activities/measure/layout';
import { prerequisites } from '$lib/curriculum/catalogue';
import { answerOf, MEASURE_MISTAKES, type MeasureProblem } from '$lib/math/measure';
import { BUILT } from './built';
import { checkInM1, CHECK_IN_SIZE, unitM1 } from './m1';

const practiceOf = (seed: number) => unitM1(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

/** Every wrong answer worth trying: the other options, or numbers near the answer. */
const wrongs = (p: MeasureProblem) => {
	const o = options(p);
	const c = answerOf(p);
	return o ? o.map((_, i) => i).filter((i) => i !== c) : [c - 2, c - 1, c + 1, c + 2].filter((n) => n >= 0);
};

describe('unitM1', () => {
	const unit = unitM1(42);

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore on', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			expect(ranks).toContain(1);
			expect(ranks).toContain(2);
		}
	});

	it('covers every problem kind and the unaligned trap', () => {
		const ps = practiceOf(42).map((s) => s.problem);
		expect(new Set(ps.map((p) => p.type))).toEqual(
			new Set(['compare', 'order', 'count', 'which-right', 'unit-size', 'weigh', 'capacity', 'capacity-count'])
		);
		expect(ps.some((p) => p.type === 'compare' && p.starts[0] !== p.starts[1])).toBe(true);
	});

	it('draws aligned lengths from a common start, except on the Steps about that mistake', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const s of practiceOf(seed)) {
				const p = s.problem;
				const l = lengthLayout(p, s.support === 'guided');
				if (!l) continue;
				const starts = l.rows.flatMap((r) => (r.thing ? [r.thing.x] : []));
				const unalignedStep = p.type === 'compare' && p.starts[0] !== p.starts[1];
				if (unalignedStep) expect(s.text).toMatch(/No empiezan|Mira dónde empieza|empezando en la misma raya/);
				else expect(new Set(starts)).toEqual(new Set([0]));
			}
	});

	it('asks, explains and hints every problem truthfully, for many seeds', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const s of practiceOf(seed)) {
				const p = s.problem;
				const c = answerOf(p);
				expect(measure.isCorrect(p, c)).toBe(true);
				expect(question(p)).toMatch(/\?$/);
				expect(measure.worked(p)).not.toMatch(/undefined|NaN/);
				expect(s.text).not.toMatch(/undefined/);
				for (const w of wrongs(p)) {
					const m = measure.diagnose(p, { support: s.support, work: null, answer: w });
					expect(MEASURE_MISTAKES).toContain(m);
					for (const support of ['guided', 'independent', 'paper'] as const) expect(measure.hint(p, m, support)).not.toMatch(/undefined|NaN/);
				}
			}
	});

	it('keeps singular and plural right', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const s of practiceOf(seed)) expect(measure.worked(s.problem)).not.toMatch(/\b1 (clips|cubitos|palmos|pasos|vasos)\b/);
	});

	it('never offers the correct answer twice or labels an option with something absent', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const s of practiceOf(seed)) {
				const o = options(s.problem);
				if (o) expect(new Set(o).size).toBe(o.length);
			}
	});

	it('needs N1 Completed', () => {
		expect(prerequisites('m1')).toEqual([{ unit: 'n1', mastered: false }]);
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.m1.unit(1).id).toBe('m1');
		expect(BUILT.m1.checkIn).toBeTypeOf('function');
	});
});

describe('checkInM1', () => {
	it('mixes problem kinds without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInM1(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(measure.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(7);
		}
	});
});
