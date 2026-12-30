import { describe, expect, it } from 'vitest';
import { decimals } from '$lib/activities/decimals/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { checkInF8, unitF8 } from './f8';

describe('Unit F8 (Décimas y centésimas)', () => {
	it('has prerequisites f2 and n5 in the catalogue', () => {
		expect(prerequisites('f8')).toEqual([
			{ unit: 'f2', mastered: false },
			{ unit: 'n5', mastered: false }
		]);
	});

	it('has 4 lessons fading support with a paper step', () => {
		const u = unitF8(0);
		expect(u.id).toBe('f8');
		expect(u.lessons).toHaveLength(4);
		const allSteps = u.lessons.flatMap((l) => l.steps);
		const practices = allSteps.filter((s) => s.kind === 'practice');
		expect(practices.some((s) => s.support === 'guided')).toBe(true);
		expect(practices.some((s) => s.support === 'independent')).toBe(true);
		expect(practices.some((s) => s.support === 'paper')).toBe(true);
	});

	it('produces valid Refuerzos and hints for every practice step', () => {
		const u = unitF8(0);
		for (const lesson of u.lessons) {
			for (const step of lesson.steps) {
				if (step.kind === 'practice') {
					expect(decimals.refuerzo?.(step.problem)).toBeTruthy();
					expect(decimals.worked(step.problem).length).toBeGreaterThan(0);
					for (const m of decimals.mistakes) {
						expect(decimals.hint(step.problem, m, step.support).length).toBeGreaterThan(0);
					}
				}
			}
		}
	});

	it('builds an 8-problem check-in without repeats', () => {
		const list = checkInF8(42);
		expect(list).toHaveLength(8);
		const keys = list.map((p) => decimals.key(p));
		expect(new Set(keys).size).toBe(8);
	});
});
