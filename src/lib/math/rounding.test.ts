import { describe, expect, it } from 'vitest';
import {
	answerOf,
	diagnoseRound,
	estimateAlternatives,
	generateEstimate,
	generateRound,
	neighbours,
	roundTo,
	roundOptions
} from './rounding';

describe('roundTo', () => {
	it('rounds to the nearest ten, 5 going up', () => {
		expect(roundTo(347, 10)).toBe(350);
		expect(roundTo(343, 10)).toBe(340);
		expect(roundTo(345, 10)).toBe(350);
		expect(roundTo(5, 10)).toBe(10);
	});
	it('rounds to the nearest hundred, looking at the tens only', () => {
		expect(roundTo(349, 100)).toBe(300);
		expect(roundTo(350, 100)).toBe(400);
		expect(roundTo(372, 100)).toBe(400);
	});
	it('gives the two neighbours', () => {
		expect(neighbours(347, 10)).toEqual([340, 350]);
		expect(neighbours(349, 100)).toEqual([300, 400]);
	});
});

describe('answerOf', () => {
	it('estimates with the rounded numbers', () => {
		expect(answerOf({ type: 'estimate', a: 38, b: 51, op: '+', to: 10 })).toBe(90);
		expect(answerOf({ type: 'estimate', a: 712, b: 289, op: '-', to: 100 })).toBe(400);
	});
});

describe('diagnoseRound', () => {
	it('spots the midpoint rounded down', () => {
		expect(diagnoseRound({ type: 'round', n: 345, to: 10 }, 340)).toBe('round:half-down');
		expect(diagnoseRound({ type: 'round', n: 450, to: 100 }, 400)).toBe('round:half-down');
	});
	it('spots the wrong neighbour, both ways', () => {
		expect(diagnoseRound({ type: 'round', n: 347, to: 10 }, 340)).toBe('round:wrong-side');
		expect(diagnoseRound({ type: 'round', n: 342, to: 10 }, 350)).toBe('round:wrong-side');
	});
	it('spots rounding to the other place', () => {
		expect(diagnoseRound({ type: 'round', n: 347, to: 10 }, 300)).toBe('round:wrong-place');
		expect(diagnoseRound({ type: 'round', n: 347, to: 100 }, 350)).toBe('round:wrong-place');
	});
	it('spots the exact result in an estimate', () => {
		expect(diagnoseRound({ type: 'estimate', a: 38, b: 51, op: '+', to: 10 }, 89)).toBe('round:exact');
	});
	it('spots a badly rounded number in an estimate', () => {
		expect(diagnoseRound({ type: 'estimate', a: 38, b: 51, op: '+', to: 10 }, 80)).toBe('round:estimate-rounding');
	});
	it('falls back to unknown', () => {
		expect(diagnoseRound({ type: 'round', n: 347, to: 10 }, 12)).toBe('round:unknown');
		expect(diagnoseRound({ type: 'estimate', a: 38, b: 51, op: '+', to: 10 }, 7)).toBe('round:unknown');
	});
});

describe('estimateAlternatives', () => {
	it('never includes the right estimate', () => {
		for (let s = 0; s < 200; s++) {
			const p = generateEstimate(s, s % 2 ? '+' : '-', s % 3 ? 10 : 100);
			expect(estimateAlternatives(p)).not.toContain(answerOf(p));
		}
	});
});

describe('generators', () => {
	it('round problems: never already round, rounded value below 1000', () => {
		for (let s = 0; s < 300; s++)
			for (const to of [10, 100] as const)
				for (const kind of to === 100 ? (['any', 'half', 'trap'] as const) : (['any', 'half'] as const)) {
					const p = generateRound(s, to, kind);
					expect(p.n % to).not.toBe(0);
					expect(p.n).toBeLessThanOrEqual(999);
					expect(answerOf(p)).toBeLessThan(1000);
					if (kind === 'half') expect(Math.floor((p.n % to) / (to / 10))).toBe(5);
					if (to === 10) expect(p.n).toBeGreaterThan(10);
				}
	});
	it('half problems sit exactly in the middle when rounding to ten', () => {
		for (let s = 0; s < 50; s++) expect(generateRound(s, 10, 'half').n % 10).toBe(5);
	});
	it('trap problems round to the hundred against the units digit', () => {
		for (let s = 0; s < 50; s++) {
			const p = generateRound(s, 100, 'trap');
			const units = p.n % 10;
			const tens = Math.floor(p.n / 10) % 10;
			expect((units >= 5) !== (tens >= 5)).toBe(true);
		}
	});
	it('estimates: the exact result differs, everything stays within 0–999', () => {
		for (let s = 0; s < 300; s++)
			for (const op of ['+', '-'] as const)
				for (const to of [10, 100] as const) {
					const p = generateEstimate(s, op, to);
					const exact = op === '+' ? p.a + p.b : p.a - p.b;
					expect(exact).not.toBe(answerOf(p));
					expect(exact).toBeGreaterThanOrEqual(2 * to);
					expect(answerOf(p)).toBeGreaterThanOrEqual(2 * to);
					expect(exact).toBeLessThanOrEqual(999);
					expect(answerOf(p)).toBeGreaterThan(0);
					expect(answerOf(p)).toBeLessThanOrEqual(999);
					expect(p.a % to).not.toBe(0);
					expect(p.b % to).not.toBe(0);
					if (to === 10) expect(p.a).toBeLessThan(100);
				}
	});
	it('throws instead of looping forever when no number fits', () => {
		expect(() => generateRound(1, 10, 'trap')).toThrow();
	});
	it('options are the two neighbours, the right one among them once', () => {
		const p = generateRound(3, 10, 'any');
		const opts = roundOptions(p).map((o) => o.value);
		expect(opts).toEqual(neighbours(p.n, 10));
		expect(opts.filter((v) => v === answerOf(p))).toHaveLength(1);
	});
});
