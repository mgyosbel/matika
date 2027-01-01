import { describe, expect, it } from 'vitest';
import {
	answerOf,
	compareOptions,
	decodeOrder,
	diagnoseCompare,
	encodeOrder,
	EQ,
	generateBetween,
	generateCompare,
	generateLine,
	generateNeighbour,
	generateOrder,
	GT,
	lineStart,
	LT,
	signOf,
	sorted,
	type CompareProblem
} from './compare';

const seeds = Array.from({ length: 200 }, (_, i) => i * 7 + 3);
const tens = (n: number) => Math.floor(n / 10);

describe('signs', () => {
	it('maps > < = to 0 1 2', () => {
		expect([GT, LT, EQ]).toEqual([0, 1, 2]);
		expect(signOf(31, 29)).toBe(GT);
		expect(signOf(29, 31)).toBe(LT);
		expect(signOf(45, 45)).toBe(EQ);
	});
});

describe('order encoding', () => {
	it('encodes tapped positions (1-based) as digits', () => {
		expect(encodeOrder([2, 0, 1])).toBe(312);
		expect(decodeOrder(312, 3)).toEqual([2, 0, 1]);
	});

	it('rejects answers that are not a full order of the items', () => {
		expect(decodeOrder(11, 2)).toBeNull();
		expect(decodeOrder(12, 3)).toBeNull();
		expect(decodeOrder(140, 3)).toBeNull();
	});

	it('sorts item positions up and down', () => {
		expect(sorted([45, 12, 38], 'up')).toEqual([1, 2, 0]);
		expect(sorted([45, 12, 38], 'down')).toEqual([0, 2, 1]);
	});
});

describe('answerOf', () => {
	it('answers every problem type', () => {
		expect(answerOf({ type: 'compare', a: 29, b: 31, show: 'digits', signs: true })).toBe(LT);
		expect(answerOf({ type: 'order', items: [45, 12, 38], dir: 'up' })).toBe(231);
		expect(answerOf({ type: 'line', from: 40, step: 1, at: 3 })).toBe(43);
		expect(answerOf({ type: 'line', from: 0, step: 10, at: 7 })).toBe(70);
		expect(answerOf({ type: 'neighbour', n: 39, dir: 'after' })).toBe(40);
		expect(answerOf({ type: 'neighbour', n: 40, dir: 'before' })).toBe(39);
		expect(answerOf({ type: 'between', a: 56 })).toBe(57);
	});
});

describe('diagnoseCompare', () => {
	const cmp = (a: number, b: number, signs = true): CompareProblem => ({ type: 'compare', a, b, show: 'digits', signs });

	it('spots comparing the units before the tens (29 vs 31)', () => {
		expect(diagnoseCompare(cmp(29, 31), GT)).toBe('compare:units-first');
		expect(diagnoseCompare(cmp(29, 31, false), GT)).toBe('compare:units-first');
		expect(diagnoseCompare(cmp(52, 48), LT)).toBe('compare:units-first');
	});

	it('spots a reversed sign when the units do not explain it', () => {
		expect(diagnoseCompare(cmp(42, 47), GT)).toBe('compare:sign-reversed');
		expect(diagnoseCompare(cmp(65, 31), LT)).toBe('compare:sign-reversed');
	});

	it('does not call a pick between two numbers a sign mistake', () => {
		expect(diagnoseCompare(cmp(42, 47, false), GT)).toBe('compare:unknown');
	});

	it('leaves = and wrong signs on equal numbers unknown', () => {
		expect(diagnoseCompare(cmp(42, 47), EQ)).toBe('compare:unknown');
		expect(diagnoseCompare(cmp(42, 42), GT)).toBe('compare:unknown');
	});

	it('spots a descending order when ascending was asked, and back', () => {
		const p: CompareProblem = { type: 'order', items: [45, 12, 38], dir: 'up' };
		expect(diagnoseCompare(p, 132)).toBe('compare:order-reversed');
		expect(diagnoseCompare({ ...p, dir: 'down' }, 231)).toBe('compare:order-reversed');
	});

	it('spots ordering by the units', () => {
		// by value: 19, 31, 42; by units: 31 (1), 42 (2), 19 (9)
		const p: CompareProblem = { type: 'order', items: [42, 31, 19], dir: 'up' };
		expect(answerOf(p)).toBe(321);
		expect(diagnoseCompare(p, 213)).toBe('compare:units-first');
	});

	it('spots one tick off on the number line', () => {
		expect(diagnoseCompare({ type: 'line', from: 40, step: 1, at: 3 }, 44)).toBe('compare:one-tick-off');
		expect(diagnoseCompare({ type: 'line', from: 0, step: 10, at: 7 }, 60)).toBe('compare:one-tick-off');
		expect(diagnoseCompare({ type: 'line', from: 0, step: 10, at: 7 }, 71)).toBe('compare:unknown');
	});

	it('spots before and after swapped', () => {
		expect(diagnoseCompare({ type: 'neighbour', n: 45, dir: 'after' }, 44)).toBe('compare:wrong-direction');
		expect(diagnoseCompare({ type: 'neighbour', n: 45, dir: 'before' }, 46)).toBe('compare:wrong-direction');
		expect(diagnoseCompare({ type: 'between', a: 45 }, 45)).toBe('compare:unknown');
	});
});

describe('generators', () => {
	it('compare: different tens, same tens, the units trap and equal', () => {
		for (const s of seeds) {
			const d = generateCompare(s, 'tens', 'digits', true);
			expect(tens(d.a)).not.toBe(tens(d.b));
			const u = generateCompare(s, 'units', 'digits', true);
			expect(tens(u.a)).toBe(tens(u.b));
			expect(u.a).not.toBe(u.b);
			const t = generateCompare(s, 'trap', 'blocks', false);
			expect(tens(t.a)).not.toBe(tens(t.b));
			expect(Math.sign(t.a - t.b)).not.toBe(Math.sign((t.a % 10) - (t.b % 10)));
			expect(t.a % 10).not.toBe(t.b % 10);
			const e = generateCompare(s, 'equal', 'digits', true);
			expect(e.a).toBe(e.b);
			for (const p of [d, u, t, e]) {
				expect(p.a).toBeGreaterThanOrEqual(10);
				expect(p.b).toBeLessThanOrEqual(99);
			}
		}
	});

	it('order: distinct numbers whose order is not already given, with a tens trap', () => {
		for (const s of seeds)
			for (const n of [3, 4]) {
				const p = generateOrder(s, n, s % 2 ? 'up' : 'down');
				expect(new Set(p.items).size).toBe(n);
				expect(sorted(p.items, p.dir)).not.toEqual(p.items.map((_, i) => i));
				const byUnits = new Set(p.items.map((x) => x % 10));
				expect(byUnits.size).toBe(n);
				const units = encodeOrder(
					sorted(
						p.items.map((x) => x % 10),
						p.dir
					)
				);
				expect(units).not.toBe(answerOf(p));
				expect(units).not.toBe(encodeOrder(sorted(p.items, p.dir === 'up' ? 'down' : 'up')));
			}
	});

	it('line: the hole is an inner tick and stays within 0–100', () => {
		for (const s of seeds)
			for (const step of [1, 10] as const) {
				const p = generateLine(s, step);
				expect(p.at).toBeGreaterThanOrEqual(1);
				expect(p.at).toBeLessThanOrEqual(9);
				expect(p.from + 10 * step).toBeLessThanOrEqual(100);
			}
	});

	it('neighbour and between stay within 10–99', () => {
		for (const s of seeds) {
			const n = generateNeighbour(s, s % 3 === 0);
			expect(answerOf(n)).toBeGreaterThanOrEqual(10);
			expect(answerOf(n)).toBeLessThanOrEqual(99);
			const b = generateBetween(s);
			expect(b.a).toBeGreaterThanOrEqual(10);
			expect(b.a + 2).toBeLessThanOrEqual(99);
		}
	});
});

describe('lineStart', () => {
	it('starts at a ten unless the numbers cross into the next one', () => {
		expect(lineStart(45, 46)).toBe(40);
		expect(lineStart(39, 40)).toBe(30);
		expect(lineStart(19, 21)).toBe(11);
	});
});

describe('compareOptions', () => {
	it('offers each sign once, or the two numbers when picking', () => {
		expect(compareOptions({ type: 'compare', a: 29, b: 31, show: 'digits', signs: true }).map((o) => o.value)).toEqual([GT, LT, EQ]);
		expect(compareOptions({ type: 'compare', a: 29, b: 31, show: 'digits', signs: false })).toEqual([
			{ label: '29', value: GT },
			{ label: '31', value: LT }
		]);
	});
});
