import { describe, expect, it } from 'vitest';
import { CHECK_IN_SIZE, checkInS7b, unitS7b } from './s7b';
import { BUILT } from './built';
import { expectedReduced } from '$lib/math/subtraction';

/** Some 0 of the minuend must lend: Chained regrouping. */
const crossesZero = (m: number, s: number) =>
	[...expectedReduced(m, s).keys()].some((place) => Math.floor(m / 10 ** place) % 10 === 0);

describe('unitS7b', () => {
	const unit = unitS7b(42);

	it('has 2 Lessons of 8–15 Steps', () => {
		expect(unit.id).toBe('s7b');
		expect(unit.lessons.map((l) => l.id)).toEqual(['s7b-l1', 's7b-l2']);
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

	it('every problem crosses a zero, one zero first and then two', () => {
		const [l1, l2] = unit.lessons.map((l) =>
			l.steps.map((s) => (s.kind === 'practice' ? s.problem : s.widget!)).filter(Boolean)
		);
		for (const p of [...l1, ...l2]) expect(crossesZero(p.minuend, p.subtrahend)).toBe(true);
		for (const p of l1) expect(p.minuend).toBeLessThan(1000);
		for (const p of l2) expect(p.minuend).toBeGreaterThanOrEqual(1000);
		expect(l1).toContainEqual(expect.objectContaining({ minuend: 403, subtrahend: 158 }));
		expect(l2).toContainEqual(expect.objectContaining({ minuend: 1000, subtrahend: 267 }));
		expect(l2).toContainEqual(expect.objectContaining({ minuend: 5004, subtrahend: 1386 }));
	});

	it('shows blocks breaking a hundred into tens, then a ten into units', () => {
		const l1 = unit.lessons[0].steps;
		expect(l1[0]).toMatchObject({ kind: 'explore', widget: { type: 'blocks', minuend: 403, subtrahend: 158 } });
	});
});

describe('checkInS7b', () => {
	it('has 6–8 distinct problems crossing one or two zeros', () => {
		const ps = checkInS7b(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => `${p.minuend}-${p.subtrahend}`)).size).toBe(ps.length);
		for (const p of ps) expect(crossesZero(p.minuend, p.subtrahend)).toBe(true);
		expect(ps.some((p) => p.minuend < 1000)).toBe(true);
		expect(ps.some((p) => p.minuend >= 1000)).toBe(true);
	});

	it('generates fresh problems per seed', () => {
		expect(checkInS7b(1)).not.toEqual(checkInS7b(2));
	});

	it('is tracked with a Reto, like S6', () => {
		expect(BUILT.s7b).toMatchObject({ tracked: true });
		expect(BUILT.s7b.checkIn).toBeTypeOf('function');
	});
});
