import { describe, expect, it } from 'vitest';
import { counting } from '$lib/activities/counting/activity';
import { answerOf, crossesTen } from '$lib/math/counting';
import { checkInN1, CHECK_IN_SIZE, unitN1 } from './n1';

describe('unitN1', () => {
	const unit = unitN1(42);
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

	it('keeps every answer within 1–100', () => {
		for (const s of practice) {
			const a = answerOf(s.problem);
			if (s.problem.type !== 'parity') expect(a).toBeGreaterThanOrEqual(1);
			expect(a).toBeLessThanOrEqual(100);
		}
	});

	it('keeps loose objects to count to about 70', () => {
		for (const s of practice) if (s.problem.type === 'objects') expect(s.problem.count).toBeLessThanOrEqual(70);
	});

	it('counts by 2 from an odd number at least once', () => {
		expect(practice.some((s) => s.problem.type === 'skip' && s.problem.step === 2 && s.problem.start % 2 === 1)).toBe(true);
	});

	it('practises crossing a ten (39 → 40)', () => {
		expect(practice.some((s) => s.problem.type !== 'objects' && crossesTen(s.problem))).toBe(true);
	});

	it('covers counting, the chart, skip counting by 2, 5 and 10, and even and odd', () => {
		const types = new Set(practice.map((s) => s.problem.type));
		expect(types).toEqual(new Set(['objects', 'chart', 'neighbour', 'skip', 'parity']));
		const steps = new Set(practice.flatMap((s) => (s.problem.type === 'skip' ? [s.problem.step] : [])));
		expect(steps).toEqual(new Set([2, 5, 10]));
	});
});

describe('checkInN1', () => {
	it('mixes every problem type without repeats', () => {
		const ps = checkInN1(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(counting.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(4);
	});
});
