import { describe, expect, it } from 'vitest';
import { longDivision } from '$lib/activities/long-division/activity';
import { encodeLongDivAnswer } from '$lib/math/long-division';
import { CHECK_IN_SIZE, checkInX10, unitX10 } from './x10';

describe('unitX10', () => {
	it('has 5 lessons fading support', () => {
		const unit = unitX10(42);
		expect(unit.id).toBe('x10');
		expect(unit.lessons).toHaveLength(5);
		for (const lesson of unit.lessons) {
			expect(lesson.steps.length).toBeGreaterThanOrEqual(4);
			expect(lesson.steps[0].kind).toBe('explore');
		}
	});

	it('generates valid Check-in problems with prueba in answerText', () => {
		const problems = checkInX10(123);
		expect(problems).toHaveLength(CHECK_IN_SIZE);
		for (const p of problems) {
			const q = Math.floor(p.dividend / p.divisor);
			const r = p.dividend % p.divisor;
			const ans = encodeLongDivAnswer(q, r);
			expect(longDivision.isCorrect(p, ans)).toBe(true);
			expect(longDivision.worked(p)).toContain(`Prueba: ${q}\u00a0×\u00a0${p.divisor}\u00a0+\u00a0${r}\u00a0=\u00a0${p.dividend}`);
		}
	});
});
