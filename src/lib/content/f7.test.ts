import { describe, expect, it } from 'vitest';
import { mixedNumbers } from '$lib/activities/mixed-numbers/activity';
import { answerOfMixed, isCorrectMixed } from '$lib/math/mixed-numbers';
import { checkInF7, unitF7 } from './f7';

describe('Unit F7 content', () => {
	it('builds 4 lessons fading support from explore to paper', () => {
		const u = unitF7(710);
		expect(u.id).toBe('f7');
		expect(u.lessons).toHaveLength(4);
		expect(u.lessons[0].steps[0].kind).toBe('explore');
		expect(u.lessons[3].steps.some((s) => s.kind === 'practice' && s.support === 'paper')).toBe(true);

		for (const lesson of u.lessons) {
			for (const step of lesson.steps) {
				if (step.kind === 'practice') {
					const ans = answerOfMixed(step.problem);
					expect(isCorrectMixed(step.problem, ans)).toBe(true);
					expect(mixedNumbers.worked(step.problem).length).toBeGreaterThan(10);
				}
			}
		}
	});

	it('generates 8 distinct check-in problems', () => {
		const problems = checkInF7(7700);
		expect(problems).toHaveLength(8);
		const keys = new Set(problems.map((p) => mixedNumbers.key(p)));
		expect(keys.size).toBe(8);
	});
});
