import { describe, expect, it } from 'vitest';
import { fdp } from '$lib/activities/fdp/activity';
import { checkInF15, f15, unitF15 } from './f15';

describe('Unit F15 content', () => {
	it('has 4 lessons that fade support to paper', () => {
		const unit = unitF15(0);
		expect(unit.id).toBe('f15');
		expect(unit.lessons.length).toBe(4);
		const lastStep = unit.lessons[3].steps.at(-1);
		expect(lastStep?.kind).toBe('practice');
		if (lastStep?.kind === 'practice') {
			expect(lastStep.support).toBe('paper');
		}
	});

	it('produces valid practice steps and check-in problems', () => {
		const unit = unitF15(0);
		for (const lesson of unit.lessons) {
			for (const step of lesson.steps) {
				if (step.kind === 'practice') {
					expect(fdp.isCorrect(step.problem, step.problem.correct)).toBe(true);
				}
			}
		}
		const checkIn = checkInF15(0);
		expect(checkIn.length).toBe(8);
		for (const p of checkIn) {
			expect(fdp.isCorrect(p, p.correct)).toBe(true);
		}
		expect(f15.unit(0).id).toBe('f15');
	});
});
