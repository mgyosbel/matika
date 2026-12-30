import { describe, expect, it } from 'vitest';
import { compareDecimals } from '$lib/activities/compare-decimals/activity';
import { checkInF9, f9, unitF9 } from './f9';

describe('Unit F9: Comparar y redondear decimales', () => {
	it('has 4 lessons that fade support to paper', () => {
		const u = unitF9(0);
		expect(u.id).toBe('f9');
		expect(u.lessons).toHaveLength(4);
		const lastSteps = u.lessons[u.lessons.length - 1].steps;
		const last = lastSteps[lastSteps.length - 1];
		expect(last.kind).toBe('practice');
		if (last.kind === 'practice') {
			expect(last.support).toBe('paper');
		}
	});

	it('produces valid check-in problems', () => {
		const problems = checkInF9(42);
		expect(problems).toHaveLength(8);
		for (const p of problems) {
			expect(compareDecimals.key(p).length).toBeGreaterThan(0);
		}
	});

	it('exports a valid BuiltUnit', () => {
		expect(f9.activity.id).toBe('compare-decimals');
		expect(f9.checkIn).toBeDefined();
	});
});
