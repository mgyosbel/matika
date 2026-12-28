import { describe, expect, it } from 'vitest';
import { subtraction10 } from '$lib/activities/sub10/activity';
import { answerOf } from '$lib/math/subtraction10';
import { unitS1 } from './s1';
import { checkInS2, CHECK_IN_SIZE, unitS2 } from './s2';

describe('unitS2', () => {
	const unit = unitS2(42);
	const practice = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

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

	it('keeps every subtraction within 10 with a positive result', () => {
		for (let seed = 1; seed < 50; seed++)
			for (const l of unitS2(seed).lessons)
				for (const s of l.steps)
					if (s.kind === 'practice') {
						expect(s.problem.a).toBeLessThanOrEqual(10);
						expect(answerOf(s.problem)).toBeGreaterThanOrEqual(1);
					}
	});

	it('goes take away → count back → signs → what is missing and fact families → word problems', () => {
		const kinds = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : []))));
		expect(kinds[0]).toEqual(new Set(['take']));
		expect(kinds[1]).toEqual(new Set(['back']));
		expect(kinds[2]).toEqual(new Set(['diff']));
		expect(kinds[3]).toEqual(new Set(['missing', 'family']));
		expect(kinds[4]).toEqual(new Set(['story', 'compare']));
	});

	it('matches the gender of the things in take-away Steps', () => {
		for (const s of practice)
			if (s.problem.type === 'take') expect(s.text).toContain(s.problem.thing === 'canica' ? 'Cuántas' : 'Cuántos');
	});

	it('names the right numbers in guided what-is-missing Steps', () => {
		for (const s of practice)
			if (s.problem.type === 'missing' && s.support === 'guided') expect(s.text).toContain(`al ${s.problem.b} para llegar a ${s.problem.a}`);
	});
});

describe('the = sign', () => {
	it('is taught as «igual a», never as where the answer goes, in S1 and S2', () => {
		const texts = [unitS1(1), unitS2(1)].flatMap((u) => u.lessons.flatMap((l) => l.steps.map((s) => s.text)));
		const equals = texts.filter((t) => t.includes('signo ='));
		expect(equals).toHaveLength(2);
		for (const t of equals) expect(t).toContain('significa «igual a»');
		for (const t of texts) expect(t).not.toMatch(/=\s*(dice|da) cuánto|después del =/);
	});
});

describe('checkInS2', () => {
	it('mixes problem types without repeats', () => {
		const ps = checkInS2(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(subtraction10.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(5);
	});
});
