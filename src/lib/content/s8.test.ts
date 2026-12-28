import { describe, expect, it } from 'vitest';
import { mental } from '$lib/activities/mental/activity';
import { answerOf, jumpsOf } from '$lib/math/mental';
import { prerequisites } from '$lib/curriculum/catalogue';
import { BUILT } from './built';
import { checkInS8, CHECK_IN_SIZE, unitS8 } from './s8';

const EMOJI = /\p{Extended_Pictographic}/u;

describe('unitS8', () => {
	const unit = unitS8(42);
	const steps = unit.lessons.flatMap((l) => l.steps);
	const practice = steps.flatMap((s) => (s.kind === 'practice' ? [s] : []));

	it('is built on the mental Activity', () => {
		expect(BUILT.s8.activity).toBe(mental);
	});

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
			expect(new Set(ranks)).toEqual(new Set([0, 1, 2, 3]));
		}
	});

	it('practises every strategy, adding and subtracting', () => {
		const types = new Set(practice.map((s) => s.problem.type));
		expect(types).toEqual(new Set(['tens', 'bridge', 'compensate', 'double', 'half', 'split', 'difference']));
		for (const t of ['tens', 'bridge', 'compensate', 'split'])
			for (const op of ['+', '-'])
				expect(practice.some((s) => s.problem.type === t && 'op' in s.problem && s.problem.op === op)).toBe(true);
	});

	it('states each demo truthfully: every number it lands on and its answer', () => {
		for (const s of steps)
			if (s.kind === 'explore' && s.widget) {
				expect(s.text).toContain(String(answerOf(s.widget)));
				for (const j of jumpsOf(s.widget)) if (j.to !== 0 && s.widget.type !== 'double' && s.widget.type !== 'half') expect(s.text).toContain(String(j.to));
			}
	});

	it('asks for a strategy on paper in a Paper Step', () => {
		expect(steps.some((s) => s.kind === 'practice' && s.support === 'paper' && /explica/.test(s.text))).toBe(true);
	});

	it('keeps answers within 1–100 and the text emoji-free', () => {
		for (const s of practice) {
			expect(answerOf(s.problem)).toBeGreaterThanOrEqual(1);
			expect(answerOf(s.problem)).toBeLessThanOrEqual(100);
		}
		for (const s of steps) expect(s.text).not.toMatch(EMOJI);
	});

	it('is locked behind S4 in the catalogue', () => {
		expect(prerequisites('s8')).toEqual([{ unit: 's4', mastered: false }]);
	});
});

describe('checkInS8', () => {
	it('is built and tracked with a Reto', () => {
		expect(BUILT.s8.unit(1).id).toBe('s8');
		expect(BUILT.s8.checkIn).toBeTypeOf('function');
	});

	it('mixes the strategies without repeats', () => {
		for (const seed of [1, 7, 99]) {
			const ps = checkInS8(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(mental.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(5);
		}
	});
});
