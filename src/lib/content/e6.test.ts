import { describe, expect, it } from 'vitest';
import { graphs } from '$lib/activities/graphs/activity';
import { unitE6, e6 } from './e6';

describe('Unit E6 · Gráficos de líneas y de sectores', () => {
	it('builds 4 lessons that fade support', () => {
		const unit = unitE6(42);
		expect(unit.id).toBe('e6');
		expect(unit.lessons.length).toBe(4);
		for (const lesson of unit.lessons) {
			expect(lesson.steps.length).toBeGreaterThanOrEqual(5);
			const last = lesson.steps[lesson.steps.length - 1];
			expect(last.kind).toBe('practice');
			if (last.kind === 'practice') {
				expect(last.support).toBe('paper');
			}
		}
	});

	it('produces 10 unique check-in problems with valid activity keys', () => {
		const problems = e6.checkIn!(100);
		expect(problems.length).toBe(10);
		const keys = new Set(problems.map((p) => graphs.key(p as Parameters<typeof graphs.key>[0])));
		expect(keys.size).toBe(10);
	});
});
