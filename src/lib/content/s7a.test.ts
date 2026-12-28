import { describe, expect, it } from 'vitest';
import { CHECK_IN_SIZE, checkInS7a, unitS7a } from './s7a';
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
				const p = s.kind === 'practice' ? s.problem : (s.widget ?? null);
				if (!p) continue;
				expect(p.minuend - p.subtrahend).toBeGreaterThan(0);
				expect(regroupingColumns(p.minuend, p.subtrahend).length).toBeGreaterThan(0);
				expect(String(p.minuend)).not.toContain('0');
			}
	});
});

describe('checkInS7a', () => {
	it('has 6–8 distinct 3–4 digit problems, each needing Regrouping and never crossing a zero', () => {
		const ps = checkInS7a(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(CHECK_IN_SIZE).toBeGreaterThanOrEqual(6);
		expect(CHECK_IN_SIZE).toBeLessThanOrEqual(8);
		expect(new Set(ps.map((p) => `${p.minuend}-${p.subtrahend}`)).size).toBe(ps.length);
		for (const p of ps) {
			expect(p.minuend).toBeGreaterThanOrEqual(100);
			expect(p.minuend).toBeLessThan(10000);
			expect(regroupingColumns(p.minuend, p.subtrahend).length).toBeGreaterThan(0);
			expect(String(p.minuend)).not.toContain('0');
		}
	});
	it('mixes the three S7a templates', () => {
		const ps = checkInS7a(3);
		expect(ps.some((p) => p.minuend >= 1000)).toBe(true);
		expect(ps.some((p) => p.minuend < 1000 && regroupingColumns(p.minuend, p.subtrahend).length === 1)).toBe(true);
		expect(ps.some((p) => p.minuend < 1000 && regroupingColumns(p.minuend, p.subtrahend).length === 2)).toBe(true);
	});
	it('generates fresh problems per seed', () => {
		expect(checkInS7a(1)).not.toEqual(checkInS7a(2));
	});
});
