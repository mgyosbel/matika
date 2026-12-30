import { describe, expect, it } from 'vitest';
import { probability } from '$lib/activities/probability/activity';
import { answerOf } from '$lib/math/probability';
import { CHECK_IN_SIZE, checkInE5, unitE5 } from './e5';

describe('E5 · Más o menos probable', () => {
	it('builds 3 lessons that fade support', () => {
		const u = unitE5(42);
		expect(u.id).toBe('e5');
		expect(u.lessons).toHaveLength(3);
		for (const lesson of u.lessons) {
			const practices = lesson.steps.filter((s) => s.kind === 'practice');
			expect(practices.length).toBeGreaterThanOrEqual(4);
			for (const s of practices) {
				expect(probability.isCorrect(s.problem, answerOf(s.problem))).toBe(true);
			}
		}
	});

	it('builds a valid check-in of unique problems', () => {
		const problems = checkInE5(123);
		expect(problems).toHaveLength(CHECK_IN_SIZE);
		const keys = new Set(problems.map((p) => probability.key(p)));
		expect(keys.size).toBe(CHECK_IN_SIZE);
		for (const p of problems) {
			expect(probability.isCorrect(p, answerOf(p))).toBe(true);
		}
	});
});
