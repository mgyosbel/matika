import { describe, expect, it } from 'vitest';
import { sexagesimal } from '$lib/activities/sexagesimal/activity';
import { CHECK_IN_SIZE, checkInM13, unitM13 } from './m13';

describe('Unit M13: Sistema sexagesimal', () => {
	it('builds 3 lessons fading support with explore, guided, independent and paper steps', () => {
		const u = unitM13(42);
		expect(u.id).toBe('m13');
		expect(u.lessons).toHaveLength(3);
		for (const lesson of u.lessons) {
			const supports = new Set(lesson.steps.filter((s) => s.kind === 'practice').map((s) => s.support));
			expect(supports.has('guided')).toBe(true);
			expect(supports.has('independent')).toBe(true);
			expect(supports.has('paper')).toBe(true);
		}
	});

	it('produces a valid refuerzo for every practice step', () => {
		const u = unitM13(7);
		for (const lesson of u.lessons) {
			for (const step of lesson.steps) {
				if (step.kind === 'practice') {
					expect(sexagesimal.refuerzo?.(step.problem)).not.toBeNull();
				}
			}
		}
	});

	it('generates 8 distinct check-in problems', () => {
		const problems = checkInM13(99);
		expect(problems).toHaveLength(CHECK_IN_SIZE);
		const keys = new Set(problems.map((p) => sexagesimal.key(p)));
		expect(keys.size).toBe(CHECK_IN_SIZE);
	});
});
