import { describe, expect, it } from 'vitest';
import { proportionality } from '$lib/activities/proportionality/activity';
import { checkInF13, f13, unitF13 } from './f13';

describe('Unit F13 (Proporcionalidad)', () => {
	it('has 4 lessons with fading support', () => {
		const u = unitF13(0);
		expect(u.id).toBe('f13');
		expect(u.lessons).toHaveLength(4);
		const lastLesson = u.lessons[3];
		expect(lastLesson.steps.some((s) => s.kind === 'practice' && s.support === 'paper')).toBe(true);
	});

	it('every practice problem has a valid correct choice index', () => {
		const u = unitF13(0);
		for (const lesson of u.lessons) {
			for (const step of lesson.steps) {
				if (step.kind === 'practice') {
					const p = step.problem;
					expect(p.correct).toBeGreaterThanOrEqual(0);
					expect(p.correct).toBeLessThan(p.choices.length);
					expect(proportionality.isCorrect(p, p.correct)).toBe(true);
				}
			}
		}
	});

	it('checkInF13 returns 8 valid problems', () => {
		const probs = checkInF13(42);
		expect(probs).toHaveLength(8);
		for (const p of probs) {
			expect(proportionality.isCorrect(p, p.correct)).toBe(true);
		}
	});

	it('exports defined unit metadata', () => {
		expect(f13.unit(0).id).toBe('f13');
		expect(f13.activity.id).toBe('proportionality');
	});
});
