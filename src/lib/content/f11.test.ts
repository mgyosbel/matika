import { describe, expect, it } from 'vitest';
import { resultOfDecimalMulDiv } from '$lib/math/decimal-mul-div';
import { checkInF11, unitF11 } from './f11';

describe('Unit F11 content', () => {
	const u = unitF11(1);

	it('has 4 lessons that fade support', () => {
		expect(u.id).toBe('f11');
		expect(u.lessons).toHaveLength(4);
		for (const lesson of u.lessons) {
			expect(lesson.steps.length).toBeGreaterThanOrEqual(4);
			for (const step of lesson.steps) {
				if (step.kind === 'practice') {
					const expected = resultOfDecimalMulDiv(step.problem);
					expect(step.problem.choices[step.problem.correct]).toBe(expected);
					expect(new Set(step.problem.choices).size).toBe(step.problem.choices.length);
				}
			}
		}
	});

	it('produces valid Reto problems via checkIn', () => {
		const checkIn = checkInF11(42);
		expect(checkIn.length).toBeGreaterThan(0);
		for (const p of checkIn) {
			const expected = resultOfDecimalMulDiv(p);
			expect(p.choices[p.correct]).toBe(expected);
		}
	});
});
