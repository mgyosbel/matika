import { describe, expect, it } from 'vitest';
import { resultOfDecimalAddSub } from '$lib/math/decimal-add-sub';
import { checkInF10, unitF10 } from './f10';

describe('Unit F10 content', () => {
	const u = unitF10(1);

	it('has 4 lessons that fade support', () => {
		expect(u.id).toBe('f10');
		expect(u.lessons).toHaveLength(4);
		for (const lesson of u.lessons) {
			expect(lesson.steps.length).toBeGreaterThanOrEqual(4);
			for (const step of lesson.steps) {
				if (step.kind === 'practice') {
					const expected = resultOfDecimalAddSub(step.problem);
					expect(step.problem.choices[step.problem.correct]).toBe(expected);
					expect(new Set(step.problem.choices).size).toBe(step.problem.choices.length);
				}
			}
		}
	});

	it('produces valid Reto problems via checkIn', () => {
		const checkIn = checkInF10(42);
		expect(checkIn.length).toBeGreaterThan(0);
		for (const p of checkIn) {
			const expected = resultOfDecimalAddSub(p);
			expect(p.choices[p.correct]).toBe(expected);
		}
	});
});
