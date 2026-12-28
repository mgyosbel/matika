import { describe, expect, it } from 'vitest';
import {
	addends,
	answerOf,
	diagnoseAdd,
	generateBond,
	generateCountOn,
	generateJoin,
	generateStory,
	generateSum,
	generateTeenSum,
	generateMakeTen,
	generateDouble,
	makeTen,
	STORIES,
	storyText,
	type AddProblem
} from './addition';

const seeds = Array.from({ length: 300 }, (_, i) => i * 7 + 1);

describe('answerOf', () => {
	it('is the sum, or the missing part of a bond', () => {
		expect(answerOf({ type: 'join', a: 3, b: 2, thing: 'canica' })).toBe(5);
		expect(answerOf({ type: 'count-on', a: 2, b: 6 })).toBe(8);
		expect(answerOf({ type: 'sum', a: 4, b: 5 })).toBe(9);
		expect(answerOf({ type: 'turn', a: 3, b: 5 })).toBe(8);
		expect(answerOf({ type: 'story', a: 4, b: 3, story: 0 })).toBe(7);
		expect(answerOf({ type: 'bond', part: 3, whole: 10 })).toBe(7);
	});
});

describe('addends', () => {
	it('puts the bigger number first, to count on from it', () => {
		expect(addends({ type: 'count-on', a: 2, b: 6 })).toEqual([6, 2]);
		expect(addends({ type: 'sum', a: 7, b: 1 })).toEqual([7, 1]);
		expect(addends({ type: 'bond', part: 3, whole: 10 })).toEqual([3, 7]);
	});
});

describe('diagnoseAdd', () => {
	const p = (type: 'join' | 'count-on' | 'sum', a: number, b: number): AddProblem =>
		type === 'join' ? { type, a, b, thing: 'canica' } : { type, a, b };

	it('spots counting all one off', () => {
		expect(diagnoseAdd(p('join', 4, 3), 6)).toBe('add:off-by-one');
		expect(diagnoseAdd(p('join', 4, 3), 8)).toBe('add:off-by-one');
	});

	it('spots counting the first addend again when counting on', () => {
		expect(diagnoseAdd(p('count-on', 6, 3), 8)).toBe('add:recount-first');
		expect(diagnoseAdd(p('count-on', 2, 5), 6)).toBe('add:recount-first');
		expect(diagnoseAdd(p('count-on', 2, 5), 8)).toBe('add:off-by-one');
	});

	it('calls one less off-by-one when the child was not asked to count on', () => {
		expect(diagnoseAdd(p('sum', 2, 5), 6)).toBe('add:off-by-one');
		expect(diagnoseAdd({ type: 'story', a: 2, b: 5, story: 0 }, 6)).toBe('add:off-by-one');
		expect(diagnoseAdd({ type: 'turn', a: 2, b: 5 }, 6)).toBe('add:off-by-one');
	});

	it('spots taking away instead of adding', () => {
		expect(diagnoseAdd(p('sum', 7, 2), 5)).toBe('add:subtracted');
		expect(diagnoseAdd({ type: 'story', a: 2, b: 8, story: 1 }, 6)).toBe('add:subtracted');
	});

	it('spots a mixed-up bond of 10', () => {
		const b: AddProblem = { type: 'bond', part: 3, whole: 10 };
		expect(diagnoseAdd(b, 3)).toBe('add:bond-mix');
		expect(diagnoseAdd(b, 6)).toBe('add:bond-mix');
		expect(diagnoseAdd(b, 8)).toBe('add:bond-mix');
		expect(diagnoseAdd(b, 13)).toBe('add:unknown');
	});

	it('leaves other wrong bond answers unknown', () => {
		const b: AddProblem = { type: 'bond', part: 3, whole: 10 };
		for (const x of [0, 1, 4, 5, 9, 10]) expect(diagnoseAdd(b, x)).toBe('add:unknown');
	});

	it('is unknown otherwise', () => {
		expect(diagnoseAdd(p('sum', 4, 4), 2)).toBe('add:unknown');
		expect(diagnoseAdd(p('sum', 4, 4), 1)).toBe('add:unknown');
	});
});

describe('generators', () => {
	it('keep every sum within 2–10 with addends of at least 1', () => {
		for (const s of seeds)
			for (const q of [generateJoin(s), generateSum(s), generateCountOn(s), generateStory(s)]) {
				expect(q.a).toBeGreaterThanOrEqual(1);
				expect(q.b).toBeGreaterThanOrEqual(1);
				expect(q.a + q.b).toBeLessThanOrEqual(10);
			}
	});

	it('respect a smaller maximum', () => {
		for (const s of seeds) {
			const q = generateJoin(s, 5);
			expect(q.a + q.b).toBeLessThanOrEqual(5);
		}
	});

	it('count on by 1, 2 or 3 from a bigger number, sometimes written small first', () => {
		const qs = seeds.map((s) => generateCountOn(s));
		for (const q of qs) {
			expect(Math.min(q.a, q.b)).toBeLessThanOrEqual(3);
			expect(Math.max(q.a, q.b)).toBeGreaterThanOrEqual(4);
		}
		expect(qs.some((q) => q.a < q.b)).toBe(true);
		expect(qs.some((q) => q.a > q.b)).toBe(true);
		expect(qs.every((q) => q.a < q.b)).toBe(false);
		expect(generateCountOn(5, 'big-first').a).toBeGreaterThan(generateCountOn(5, 'big-first').b);
		expect(generateCountOn(5, 'small-first').a).toBeLessThan(generateCountOn(5, 'small-first').b);
	});

	it('make bonds of 10 with a part from 1 to 9', () => {
		const parts = new Set(seeds.map((s) => generateBond(s).part));
		expect(parts).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]));
	});

	it('use every story', () => {
		expect(new Set(seeds.map((s) => generateStory(s).story)).size).toBe(STORIES.length);
	});

	it('are stable for a seed', () => {
		expect(generateSum(9)).toEqual(generateSum(9));
	});
});

describe('storyText', () => {
	it('fills the numbers in, with singular and plural', () => {
		for (let i = 0; i < STORIES.length; i++) {
			const t = storyText({ type: 'story', a: 3, b: 4, story: i });
			expect(t).toContain('3');
			expect(t).toContain('4');
			expect(t).toMatch(/\?$/);
			expect(t).not.toMatch(/€|euro|céntimo/);
		}
		expect(storyText({ type: 'story', a: 1, b: 1, story: 0 })).not.toMatch(/\b1 \w+s\b/);
	});
});

describe('to 20 (S3)', () => {
	it('counts on within 20 when given a bigger max, and stays within 10 by default', () => {
		for (const s of seeds) {
			const p = generateCountOn(s, undefined, 20);
			expect(answerOf(p)).toBeLessThanOrEqual(20);
			expect(generateCountOn(s)).toEqual(generateCountOn(s, undefined, 10));
		}
		expect(seeds.some((s) => answerOf(generateCountOn(s, undefined, 20)) > 10)).toBe(true);
		for (const s of seeds) expect(addends(generateCountOn(s, undefined, 20, 10))[0]).toBeGreaterThanOrEqual(10);
	});

	it('adds to a teen number without crossing the ten', () => {
		for (const s of seeds) {
			const p = generateTeenSum(s);
			const [big, small] = addends(p);
			expect(big).toBeGreaterThanOrEqual(10);
			expect(small).toBeGreaterThanOrEqual(1);
			expect((big % 10) + small).toBeLessThanOrEqual(9);
		}
	});

	it('makes ten: a one-digit sum that crosses the ten, never a double, either way round', () => {
		const ps = seeds.map(generateMakeTen);
		for (const p of ps) {
			expect(p.a).toBeLessThanOrEqual(9);
			expect(p.b).toBeLessThanOrEqual(9);
			expect(p.a).not.toBe(p.b);
			expect(answerOf(p)).toBeGreaterThanOrEqual(11);
			expect(answerOf(p)).toBeLessThanOrEqual(18);
		}
		expect(ps.some((p) => p.a < p.b)).toBe(true);
		expect(ps.some((p) => p.a > p.b)).toBe(true);
	});

	it('splits the smaller addend to complete the ten from the bigger', () => {
		expect(makeTen({ a: 8, b: 5 })).toEqual({ big: 8, small: 5, need: 2, rest: 3 });
		expect(makeTen({ a: 5, b: 8 })).toEqual({ big: 8, small: 5, need: 2, rest: 3 });
	});

	it('gives doubles and near-doubles up to 9 + 9 / 9 + 10', () => {
		const ps = seeds.map((s) => generateDouble(s, s % 2 === 0));
		for (const p of ps) {
			expect(Math.abs(p.a - p.b)).toBe(p.near ? 1 : 0);
			expect(Math.min(p.a, p.b)).toBeGreaterThanOrEqual(2);
			expect(answerOf(p)).toBeLessThanOrEqual(19);
		}
		expect(ps.some((p) => p.near && p.a > p.b)).toBe(true);
		expect(ps.some((p) => p.near && p.a < p.b)).toBe(true);
	});

	it('diagnoses ignoring the ten, the wrong split, off by one and mixed-up doubles', () => {
		const p: AddProblem = { type: 'make-ten', a: 8, b: 5 };
		expect(diagnoseAdd(p, 3)).toBe('add:ignored-ten');
		expect(diagnoseAdd(p, 15)).toBe('add:wrong-split');
		expect(diagnoseAdd(p, 18)).toBe('add:wrong-split');
		expect(diagnoseAdd(p, 12)).toBe('add:off-by-one');
		expect(diagnoseAdd(p, 14)).toBe('add:off-by-one');
		expect(diagnoseAdd(p, 7)).toBe('add:unknown');
		const near: AddProblem = { type: 'double', a: 6, b: 7, near: true };
		expect(diagnoseAdd(near, 12)).toBe('add:double-mix');
		expect(diagnoseAdd(near, 14)).toBe('add:double-mix');
		expect(diagnoseAdd(near, 1)).toBe('add:subtracted');
		const double: AddProblem = { type: 'double', a: 6, b: 6, near: false };
		expect(diagnoseAdd(double, 6)).toBe('add:double-mix');
		expect(diagnoseAdd(double, 11)).toBe('add:off-by-one');
	});

	it('keeps word problems within 20 with a bigger max', () => {
		for (const s of seeds) expect(answerOf(generateStory(s, 20))).toBeLessThanOrEqual(20);
	});
});
