import { describe, expect, it } from 'vitest';
import { isValidDataset, type StatsSummaryProblem } from '$lib/math/stats-summary';
import { e3, unitE3 } from './e3';

describe('E3: Media, moda y rango', () => {
	it('has 3 lessons fading from explore to paper', () => {
		const u = unitE3(1);
		expect(u.id).toBe('e3');
		expect(u.lessons).toHaveLength(3);
		for (const lesson of u.lessons) {
			expect(lesson.steps[0].kind).toBe('explore');
			const supports = lesson.steps.filter((s) => s.kind === 'practice').map((s) => s.support);
			expect(supports).toContain('guided');
			expect(supports).toContain('independent');
			expect(supports.at(-1)).toBe('paper');
			for (const step of lesson.steps) {
				if (step.kind === 'practice') {
					expect(isValidDataset(step.problem.values)).toBe(true);
				}
			}
		}
	});

	it('produces valid check-in problems', () => {
		const problems = e3.checkIn!(7) as StatsSummaryProblem[];
		expect(problems).toHaveLength(6);
		for (const p of problems) {
			expect(isValidDataset(p.values)).toBe(true);
		}
	});
});
