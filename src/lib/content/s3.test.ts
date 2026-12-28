import { describe, expect, it } from 'vitest';
import { to20 } from '$lib/activities/to20/activity';
import { unitStatuses } from '$lib/curriculum/status';
import type { UnitMastery } from '$lib/progress/mastery';
import { answerOf as addAnswer, storyText as addStory } from '$lib/math/addition';
import { answerOf as subAnswer, storyText as subStory } from '$lib/math/subtraction10';
import { BUILT } from './built';
import { checkInS3, CHECK_IN_SIZE, unitS3 } from './s3';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;

describe('unitS3', () => {
	const unit = unitS3(42);
	const practice = (seed: number) =>
		unitS3(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

	it('has 5 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(5);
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

	it('keeps every answer and number within 20, with positive results', () => {
		for (let seed = 1; seed < 60; seed++)
			for (const s of practice(seed)) {
				const c = s.problem.op === 'add' ? addAnswer(s.problem.problem) : subAnswer(s.problem.problem);
				expect(c).toBeGreaterThanOrEqual(1);
				expect(c).toBeLessThanOrEqual(20);
				if (s.problem.op === 'sub') expect(s.problem.problem.a).toBeLessThanOrEqual(20);
			}
	});

	it('goes to 20 → making ten → doubles → crossing back → fact families and word problems', () => {
		const kinds = unit.lessons.map(
			(l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [`${s.problem.op}:${s.problem.problem.type}`] : [])))
		);
		expect(kinds[0]).toEqual(new Set(['add:sum', 'add:count-on']));
		expect(kinds[1]).toEqual(new Set(['add:make-ten']));
		expect(kinds[2]).toEqual(new Set(['add:double']));
		expect(kinds[3]).toEqual(new Set(['sub:cross', 'sub:back']));
		expect(kinds[4]).toEqual(new Set(['sub:family', 'add:story', 'sub:story']));
	});

	it('teaches doubles and near-doubles, and crosses the ten in every making-ten and crossing-back Step', () => {
		for (let seed = 1; seed < 60; seed++)
			for (const s of practice(seed)) {
				const p = s.problem.problem;
				if (p.type === 'make-ten') expect(p.a + p.b).toBeGreaterThan(10);
				if (p.type === 'cross' || p.type === 'family') expect(p.a).toBeGreaterThan(10);
			}
		expect(practice(42).some((s) => s.problem.problem.type === 'double' && s.problem.problem.near)).toBe(true);
		expect(practice(42).some((s) => s.problem.problem.type === 'double' && !s.problem.problem.near)).toBe(true);
	});

	it('uses no emoji, no misconception about = and true singulars in every text, hint and worked example', () => {
		const texts: string[] = [];
		for (let seed = 1; seed < 30; seed++)
			for (const l of unitS3(seed).lessons)
				for (const s of l.steps) {
					texts.push(s.text);
					if (s.kind === 'practice') {
						texts.push(to20.worked(s.problem));
						const p = s.problem;
						if (p.op === 'add' && p.problem.type === 'story') texts.push(addStory(p.problem));
						if (p.op === 'sub' && p.problem.type === 'story') texts.push(subStory(p.problem));
						const muts = s.problem.op === 'add' ? BUILT.s1.activity.mistakes : BUILT.s2.activity.mistakes;
						for (const m of muts) for (const sup of SUPPORTS) texts.push(to20.hint(s.problem, m, sup));
					}
				}
		for (const t of texts) {
			expect(t).not.toMatch(/\p{Extended_Pictographic}/u);
			expect(t).not.toMatch(/=\s*(dice|da) cuánto|después del =/);
			expect(t).not.toMatch(/\b1 (saltos|canicas|cromos|niños|palomas|churros|goles|croquetas|gorriones)\b/);
			expect(t).not.toMatch(/quedan 1\b/);
		}
	}, 30_000);
});

describe('checkInS3', () => {
	it('mixes adding and subtracting to 20 without repeats', () => {
		const ps = checkInS3(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(to20.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => `${p.op}:${p.problem.type}`)).size).toBeGreaterThanOrEqual(6);
	});
});

describe('S3 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });
	const built = new Set(['n1', 's1', 's2', 's3']);

	it('is built with a Reto and locked until S1 is Mastered and S2 Completed', () => {
		expect(BUILT.s3.activity).toBe(to20);
		expect(BUILT.s3.checkIn).toBeDefined();
		expect(unitStatuses(built, { n1: m('completed'), s1: m('completed'), s2: m('completed') }).s3).toBe('locked');
		expect(unitStatuses(built, { n1: m('completed'), s1: m('mastered'), s2: m('in-progress') }).s3).toBe('locked');
		expect(unitStatuses(built, { n1: m('completed'), s1: m('mastered'), s2: m('completed') }).s3).toBe('available');
	});
});
