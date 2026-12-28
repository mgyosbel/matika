import { describe, expect, it } from 'vitest';
import { calendar, options, question } from '$lib/activities/calendar/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { answerOf, CALENDAR_MISTAKES, optionsOf, type CalendarProblem } from '$lib/math/calendar';
import { BUILT } from './built';
import { checkInM5, CHECK_IN_SIZE, unitM5 } from './m5';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practiceOf = (seed: number) => unitM5(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

/** Every wrong answer worth trying: the other options, or numbers near the answer. */
const wrongs = (p: CalendarProblem) => {
	const o = optionsOf(p);
	const c = answerOf(p);
	return o ? o.filter((v) => v !== c) : [c - 2, c - 1, c + 1, c + 2].filter((n) => n >= 0);
};

describe('unitM5', () => {
	const unit = unitM5(42);

	it('is built on the calendar Activity', () => {
		expect(BUILT.m5.activity).toBe(calendar);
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
			expect(new Set(ranks)).toEqual(new Set([0, 1, 2, 3]));
		}
	});

	it('covers every problem kind', () => {
		expect(new Set(practiceOf(42).map((s) => s.problem.type))).toEqual(
			new Set(['weekday', 'week-first', 'week-position', 'month-shift', 'month-position', 'month-days', 'season', 'grid-weekday', 'grid-count', 'date-shift'])
		);
	});

	it('asks, explains and hints every problem truthfully, at every support level, for many seeds', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const s of practiceOf(seed)) {
				const p = s.problem;
				expect(calendar.isCorrect(p, answerOf(p))).toBe(true);
				expect(question(p)).toMatch(/\?$/);
				for (const t of [s.text, question(p), calendar.worked(p)]) {
					expect(t).not.toMatch(/undefined|NaN|\b1 días\b|\bel la\b/);
					expect(t).not.toMatch(EMOJI);
				}
				for (const w of wrongs(p)) {
					const m = calendar.diagnose(p, { support: s.support, work: null, answer: w });
					expect(CALENDAR_MISTAKES).toContain(m);
					for (const support of SUPPORTS) {
						const h = calendar.hint(p, m, support);
						expect(h).not.toMatch(/undefined|NaN|\b1 días\b/);
						expect(h).not.toMatch(EMOJI);
					}
				}
			}
	});

	it('offers each answer once, never as a wrong option, with lowercase names', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const s of practiceOf(seed)) {
				const o = options(s.problem);
				if (!o) continue;
				expect(new Set(o.map((x) => x.label)).size).toBe(o.length);
				expect(o.filter((x) => x.value === answerOf(s.problem))).toHaveLength(1);
				for (const x of o) expect(x.label).toBe(x.label.toLowerCase());
			}
	});

	it('does not depend on the real date', () => {
		expect(unitM5(5)).toEqual(unitM5(5));
		expect(checkInM5(5)).toEqual(checkInM5(5));
	});

	it('needs N1 Completed', () => {
		expect(prerequisites('m5')).toEqual([{ unit: 'n1', mastered: false }]);
	});

	it('is built with a Reto', () => {
		expect(BUILT.m5.unit(1).id).toBe('m5');
		expect(BUILT.m5.checkIn).toBeTypeOf('function');
	});
});

describe('checkInM5', () => {
	it('mixes problem kinds without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInM5(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(calendar.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(6);
		}
	});
});
