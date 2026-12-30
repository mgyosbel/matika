import { describe, expect, it } from 'vitest';
import { equivalentFractionsActivity } from '$lib/activities/equivalent-fractions/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { checkInF5, f5, unitF5 } from './f5';

describe('Unit F5: Fracciones equivalentes', () => {
	it('is registered with prerequisites f3 and x13', () => {
		expect(prerequisites('f5')).toEqual([
			{ unit: 'f3', mastered: false },
			{ unit: 'x13', mastered: false }
		]);
		expect(f5.activity.id).toBe('equivalent-fractions');
		expect(f5.checkIn).toBeDefined();
	});

	it('builds 3 lessons fading support including paper steps', () => {
		const u = unitF5(42);
		expect(u.id).toBe('f5');
		expect(u.lessons).toHaveLength(3);
		const allSteps = u.lessons.flatMap((l) => l.steps);
		expect(allSteps.some((s) => s.kind === 'explore')).toBe(true);
		expect(allSteps.some((s) => s.kind === 'practice' && s.support === 'guided')).toBe(true);
		expect(allSteps.some((s) => s.kind === 'practice' && s.support === 'independent')).toBe(true);
		expect(allSteps.some((s) => s.kind === 'practice' && s.support === 'paper')).toBe(true);
	});

	it('never uses ÷ or «dividimos por» in text or worked explanations', () => {
		const u = unitF5(7);
		for (const lesson of u.lessons) {
			for (const step of lesson.steps) {
				expect(step.text).not.toMatch(/÷|dividimos por/i);
				if (step.kind === 'practice') {
					expect(equivalentFractionsActivity.worked(step.problem)).not.toMatch(/÷|dividimos por/i);
				}
			}
		}
	});

	it('generates 8 distinct check-in problems', () => {
		const probs = checkInF5(99);
		expect(probs).toHaveLength(8);
		const keys = new Set(probs.map((p) => equivalentFractionsActivity.key(p)));
		expect(keys.size).toBe(8);
	});
});
