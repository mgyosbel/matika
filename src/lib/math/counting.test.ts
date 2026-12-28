import { describe, expect, it } from 'vitest';
import {
	answerOf,
	crossesTen,
	diagnoseCount,
	EVEN,
	generateChart,
	generateNeighbour,
	generateObjects,
	generateParity,
	generateSkip,
	ODD,
	sequence,
	type CountProblem
} from './counting';

const seeds = Array.from({ length: 300 }, (_, i) => i * 7 + 1);

describe('answerOf', () => {
	it('is the count, the hole, the neighbour, the missing term or the parity', () => {
		expect(answerOf({ type: 'objects', count: 34, thing: 'canica' })).toBe(34);
		expect(answerOf({ type: 'chart', target: 57 })).toBe(57);
		expect(answerOf({ type: 'neighbour', n: 39, dir: 'after' })).toBe(40);
		expect(answerOf({ type: 'neighbour', n: 40, dir: 'before' })).toBe(39);
		expect(answerOf({ type: 'skip', start: 5, step: 5, length: 5, hole: 2 })).toBe(15);
		expect(answerOf({ type: 'parity', n: 14 })).toBe(EVEN);
		expect(answerOf({ type: 'parity', n: 7 })).toBe(ODD);
	});
});

describe('sequence', () => {
	it('lists the terms with a null hole', () => {
		expect(sequence({ type: 'skip', start: 20, step: 10, length: 5, hole: 3 })).toEqual([20, 30, 40, null, 60]);
	});
});

describe('crossesTen', () => {
	it('is true when the answer starts a new ten, or ends one going back', () => {
		expect(crossesTen({ type: 'neighbour', n: 39, dir: 'after' })).toBe(true);
		expect(crossesTen({ type: 'neighbour', n: 40, dir: 'before' })).toBe(true);
		expect(crossesTen({ type: 'neighbour', n: 34, dir: 'after' })).toBe(false);
		expect(crossesTen({ type: 'chart', target: 60 })).toBe(true);
	});
});

describe('diagnoseCount', () => {
	const d = (p: CountProblem, a: number) => diagnoseCount(p, a);

	it('spots a skipped or double-counted object', () => {
		const p: CountProblem = { type: 'objects', count: 27, thing: 'canica' };
		expect(d(p, 26)).toBe('count:off-by-one');
		expect(d(p, 28)).toBe('count:off-by-one');
	});

	it('spots a whole ten miscounted', () => {
		expect(d({ type: 'objects', count: 27, thing: 'cromo' }, 37)).toBe('count:off-by-ten');
		expect(d({ type: 'chart', target: 46 }, 36)).toBe('count:off-by-ten');
	});

	it('spots a slip when crossing a ten (39 → 30, 310 or 50)', () => {
		const p: CountProblem = { type: 'neighbour', n: 39, dir: 'after' };
		expect(d(p, 30)).toBe('count:ten-crossing');
		expect(d(p, 310)).toBe('count:ten-crossing');
		expect(d(p, 50)).toBe('count:ten-crossing');
		const q: CountProblem = { type: 'neighbour', n: 40, dir: 'before' };
		expect(d(q, 30)).toBe('count:ten-crossing');
		expect(d(q, 49)).toBe('count:ten-crossing');
	});

	it('spots before and after mixed up', () => {
		expect(d({ type: 'neighbour', n: 52, dir: 'after' }, 51)).toBe('count:wrong-direction');
		expect(d({ type: 'neighbour', n: 52, dir: 'before' }, 53)).toBe('count:wrong-direction');
	});

	it('spots counting by ones in a skip-count series', () => {
		const p: CountProblem = { type: 'skip', start: 5, step: 5, length: 5, hole: 2 };
		expect(d(p, 11)).toBe('count:skip-step');
		expect(d(p, 19)).toBe('count:skip-step');
	});

	it('counts an answer exactly one step off as off-by-one', () => {
		const p: CountProblem = { type: 'skip', start: 5, step: 5, length: 5, hole: 2 };
		expect(d(p, 20)).toBe('count:off-by-one');
		expect(d(p, 10)).toBe('count:off-by-one');
	});

	it('counts a hidden ten in the chart answered ±10 as off-by-ten, not a ten-crossing', () => {
		expect(d({ type: 'chart', target: 40 }, 30)).toBe('count:off-by-ten');
		expect(d({ type: 'chart', target: 40 }, 50)).toBe('count:off-by-ten');
		expect(d({ type: 'chart', target: 40 }, 310)).toBe('count:ten-crossing');
	});

	it('spots even and odd swapped', () => {
		expect(d({ type: 'parity', n: 7 }, EVEN)).toBe('count:parity-swap');
	});

	it('falls back to unknown', () => {
		expect(d({ type: 'objects', count: 27, thing: 'canica' }, 12)).toBe('count:unknown');
	});
});

describe('generators', () => {
	it('objects: counts within range', () => {
		for (const s of seeds) {
			const p = generateObjects(s, 21, 60);
			expect(p.count).toBeGreaterThanOrEqual(21);
			expect(p.count).toBeLessThanOrEqual(60);
		}
	});

	it('chart: targets inside the chart, crossing a ten when asked', () => {
		for (const s of seeds) {
			const p = generateChart(s);
			expect(p.target).toBeGreaterThanOrEqual(2);
			expect(p.target).toBeLessThanOrEqual(99);
			expect(generateChart(s, true).target % 10).toBe(0);
		}
	});

	it('neighbour: stays within 1–100 and crosses a ten when asked', () => {
		for (const s of seeds) {
			const p = generateNeighbour(s, true);
			expect(crossesTen(p)).toBe(true);
			expect(answerOf(p)).toBeGreaterThanOrEqual(1);
			expect(answerOf(p)).toBeLessThanOrEqual(100);
		}
	});

	it('skip: series of the step, ending at most at 100, with a hole not at the start', () => {
		for (const s of seeds)
			for (const step of [2, 5, 10] as const) {
				const p = generateSkip(s, step);
				expect(p.step).toBe(step);
				expect(p.start % step).toBe(0);
				expect(p.hole).toBeGreaterThan(0);
				expect(p.hole).toBeLessThan(p.length);
				expect(p.start + step * (p.length - 1)).toBeLessThanOrEqual(100);
			}
	});

	it('skip: a count by 2 can start on an odd number', () => {
		for (const s of seeds) {
			const p = generateSkip(s, 2, true);
			expect(p.start % 2).toBe(1);
			expect(p.start + 2 * (p.length - 1)).toBeLessThanOrEqual(100);
		}
	});

	it('parity: within range and both kinds appear', () => {
		const ns = seeds.map((s) => generateParity(s, 20).n);
		expect(Math.min(...ns)).toBeGreaterThanOrEqual(1);
		expect(Math.max(...ns)).toBeLessThanOrEqual(20);
		expect(new Set(ns.map((n) => n % 2)).size).toBe(2);
	});

	it('is deterministic for a seed', () => {
		expect(generateSkip(9, 5)).toEqual(generateSkip(9, 5));
		expect(generateObjects(9, 1, 99)).toEqual(generateObjects(9, 1, 99));
	});
});
