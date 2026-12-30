import { describe, expect, it } from 'vitest';
import { multiplyKey } from '$lib/math/fraction-multiply';
import { checkInF14, unitF14 } from './f14';

describe('unitF14', () => {
	it('builds four lessons with explore, guided, independent, and paper steps', () => {
		const u = unitF14(1410);
		expect(u.id).toBe('f14');
		expect(u.lessons).toHaveLength(4);
		expect(u.lessons[0].steps[0].kind).toBe('explore');
		expect(u.lessons[1].steps[0].kind).toBe('explore');
		const supports = u.lessons
			.flatMap((l) => l.steps)
			.filter((s) => s.kind === 'practice')
			.map((s) => s.support);
		expect(supports).toContain('guided');
		expect(supports).toContain('independent');
		expect(supports).toContain('paper');
	});

	it('produces 8 distinct check-in problems', () => {
		const problems = checkInF14(14600);
		expect(problems).toHaveLength(8);
		const keys = new Set(problems.map(multiplyKey));
		expect(keys.size).toBe(8);
	});
});
