import { describe, expect, it } from 'vitest';
import { question, spokenText } from '$lib/activities/surface/activity';
import type { SurfaceProblem } from '$lib/math/surface';
import { m12, unitM12 } from './m12';

describe('M12 Superficie content', () => {
	it('builds unit with three lessons fading support from guided to paper', () => {
		const unit = unitM12(1234);
		expect(unit.id).toBe('m12');
		expect(unit.lessons.length).toBe(3);

		const allSupports = unit.lessons.flatMap((l) => l.steps.filter((s) => s.kind === 'practice').map((s) => s.support));
		expect(allSupports).toContain('guided');
		expect(allSupports).toContain('independent');
		expect(allSupports).toContain('paper');
	});

	it('produces valid Reto problems via checkIn', () => {
		expect(m12.checkIn).toBeDefined();
		const problems = m12.checkIn!(42) as SurfaceProblem[];
		expect(problems.length).toBe(6);
		for (const p of problems) {
			expect(question(p).length).toBeGreaterThan(5);
			expect(spokenText(p)).not.toContain('÷');
		}
	});
});
