import { describe, expect, it } from 'vitest';
import { unitS7a } from './s7a';
import { regroupingColumns } from '$lib/math/subtraction';

describe('unitS7a', () => {
	const unit = unitS7a(42);

	it('has 3 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(3);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson: explore → guided → independent → paper', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(new Set(ranks)).toEqual(new Set([0, 1, 2, 3]));
		}
	});

	it('every practice problem needs Regrouping and never crosses a zero', () => {
		for (const l of unit.lessons)
			for (const s of l.steps) {
				const p = s.kind === 'practice' ? s.problem : s.widget.type === 'none' ? null : s.widget;
				if (!p) continue;
				expect(p.minuend - p.subtrahend).toBeGreaterThan(0);
				expect(regroupingColumns(p.minuend, p.subtrahend).length).toBeGreaterThan(0);
				expect(String(p.minuend)).not.toContain('0');
			}
	});
});
