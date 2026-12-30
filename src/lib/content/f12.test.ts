import { describe, expect, it } from 'vitest';
import { percentages } from '$lib/activities/percentages/activity';
import { answerOfPercentage, diagnosePercentage, isCorrectPercentage } from '$lib/math/percentages';
import { checkInF12, f12, unitF12 } from './f12';

describe('Unit F12: Porcentajes', () => {
	const u = unitF12(0);

	it('has id f12 and 4 lessons', () => {
		expect(u.id).toBe('f12');
		expect(f12.unit(0).id).toBe('f12');
		expect(u.lessons).toHaveLength(4);
	});

	it('every practice step accepts its answer and has a valid refuerzo', () => {
		for (const lesson of u.lessons) {
			for (const step of lesson.steps) {
				if (step.kind === 'practice') {
					const ans = answerOfPercentage(step.problem);
					expect(isCorrectPercentage(step.problem, ans)).toBe(true);
					const ref = percentages.refuerzo?.(step.problem);
					expect(ref?.kind).toBe('explore');
				}
			}
		}
	});

	it('checkInF12 generates 8 valid problems with diagnosable wrong answers', () => {
		const probs = checkInF12(1);
		expect(probs).toHaveLength(8);
		for (const p of probs) {
			const ans = answerOfPercentage(p);
			expect(isCorrectPercentage(p, ans)).toBe(true);
			const wrong = p.choices.findIndex((_, i) => i !== ans);
			expect(wrong).toBeGreaterThanOrEqual(0);
			const mistake = diagnosePercentage(p, wrong);
			expect(mistake.startsWith('percentages:')).toBe(true);
		}
	});
});
