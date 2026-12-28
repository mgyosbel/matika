import { describe, expect, it } from 'vitest';
import { data, question } from '$lib/activities/data/activity';
import { answerOf } from '$lib/math/data';
import { checkInE1, CHECK_IN_SIZE, unitE1 } from './e1';

describe('unitE1', () => {
	const unit = unitE1(42);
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

	it('covers sorting, tallies, reading a table and every kind of question', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['sort-count', 'tally-read', 'how-many', 'most', 'least', 'difference', 'total']));
	});

	it('gives guided tallies at least one full group of 5', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const s of unitE1(seed).lessons[1].steps)
				if (s.kind === 'practice' && s.support === 'guided' && s.problem.type === 'tally-read') expect(s.problem.count).toBeGreaterThanOrEqual(6);
	});

	it('asks and explains every problem, for many seeds', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const l of unitE1(seed).lessons)
				for (const s of l.steps) {
					if (s.kind !== 'practice') continue;
					expect(data.isCorrect(s.problem, answerOf(s.problem))).toBe(true);
					expect(question(s.problem)).toMatch(/^¿.*\?$/);
					expect(data.worked(s.problem)).not.toContain('undefined');
				}
	});
});

describe('checkInE1', () => {
	it('mixes every question kind without repeats', () => {
		const ps = checkInE1(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(data.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type)).size).toBe(7);
	});
});
