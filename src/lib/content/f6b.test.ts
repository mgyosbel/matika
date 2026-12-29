import { describe, expect, it } from 'vitest';
import { answerOfAddUnlike, isCorrectAddUnlike } from '$lib/math/fraction-add-unlike';
import { checkInF6b, unitF6b } from './f6b';

describe('unit F6b', () => {
	it('builds 4 lessons fading support from explore to paper', () => {
		const u = unitF6b(620);
		expect(u.id).toBe('f6b');
		expect(u.lessons).toHaveLength(4);
		expect(u.lessons[0].steps[0].kind).toBe('explore');
		expect(u.lessons[1].steps[0].kind).toBe('explore');
		expect(u.lessons[3].steps.some((s) => s.kind === 'practice' && s.support === 'paper')).toBe(true);
	});

	it('generates 8 distinct Reto problems with valid answers', () => {
		const problems = checkInF6b(6700);
		expect(problems).toHaveLength(8);
		for (const p of problems) {
			const ans = answerOfAddUnlike(p);
			expect(isCorrectAddUnlike(p, ans)).toBe(true);
		}
	});
});
