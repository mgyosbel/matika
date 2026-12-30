import { describe, expect, it } from 'vitest';
import { checkInM11, unitM11 } from './m11';

describe('Unit M11: Medidas con decimales', () => {
	const unit = unitM11(42);

	it('has 4 lessons covering length, mass/capacity, money and word problems', () => {
		expect(unit.id).toBe('m11');
		expect(unit.lessons).toHaveLength(4);
		expect(unit.lessons.map((l) => l.id)).toEqual(['m11-l1', 'm11-l2', 'm11-l3', 'm11-l4']);
	});

	it('fades support from guided to independent to paper in every lesson', () => {
		for (const lesson of unit.lessons) {
			const supports = lesson.steps.filter((s) => s.kind === 'practice').map((s) => s.support);
			expect(supports).toContain('guided');
			expect(supports).toContain('independent');
			expect(supports).toContain('paper');
			expect(supports[supports.length - 1]).toBe('paper');
		}
	});

	it('generates a check-in with valid problems', () => {
		const problems = checkInM11(99);
		expect(problems.length).toBeGreaterThanOrEqual(6);
		for (const p of problems) {
			expect(p.options).toHaveLength(4);
			expect(p.correct).toBeGreaterThanOrEqual(0);
			expect(p.correct).toBeLessThan(4);
		}
	});
});
