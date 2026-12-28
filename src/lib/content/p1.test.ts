import { describe, expect, it } from 'vitest';
import { pattern } from '$lib/activities/pattern/activity';
import { answerOf, consistentAnswers, numberTerms, sameTile, shapeSeries } from '$lib/math/patterns';
import { checkInP1, CHECK_IN_SIZE, unitP1 } from './p1';

describe('unitP1', () => {
	const unit = unitP1(42);
	const practice = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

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

	it('covers what comes next, what is missing, drawing a series, number series and their rule', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(
			new Set(['shape-next', 'shape-missing', 'shape-count', 'number-next', 'number-missing', 'rule'])
		);
		const steps = new Set(practice.flatMap((s) => ('step' in s.problem ? [s.problem.step] : [])));
		expect(steps).toEqual(new Set([2, 5, 10, -1, -2]));
	});

	it('has exactly one possible answer for every shape series, for many seeds', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const l of unitP1(seed).lessons)
				for (const s of l.steps) {
					if (s.kind !== 'practice') continue;
					const p = s.problem;
					if (p.type !== 'shape-next' && p.type !== 'shape-missing') continue;
					const fits = consistentAnswers(shapeSeries(p), p.type === 'shape-next' ? p.length : p.hole);
					expect(fits).toHaveLength(1);
					expect(sameTile(fits[0], p.options[answerOf(p)])).toBe(true);
				}
	});

	it('keeps number series and their answers within 0–100', () => {
		for (const { problem: p } of practice) {
			if (p.type !== 'number-next' && p.type !== 'number-missing' && p.type !== 'rule') continue;
			for (const t of numberTerms(p)) if (t !== null) expect(t >= 0 && t <= 100).toBe(true);
			if (p.type !== 'rule') expect(answerOf(p) >= 0 && answerOf(p) <= 100).toBe(true);
		}
	});

	it('shows the demo series inside 0–100', () => {
		for (const l of unit.lessons)
			for (const s of l.steps)
				if (s.kind === 'explore' && s.widget?.type === 'grow-numbers') {
					const last = s.widget.start + s.widget.step * (s.widget.total - 1);
					expect(last >= 0 && last <= 100).toBe(true);
				}
	});
});

describe('checkInP1', () => {
	it('mixes every problem type without repeats', () => {
		const ps = checkInP1(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(pattern.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type)).size).toBe(5);
	});
});
