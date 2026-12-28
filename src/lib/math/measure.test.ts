import { describe, expect, it } from 'vitest';
import {
	answerOf,
	CONTAINERS,
	diagnoseMeasure,
	generateCapacity,
	generateCapacityCount,
	generateCompare,
	generateCount,
	generateOrder,
	generateUnitSize,
	generateWeigh,
	generateWhichRight,
	isCorrectMeasure,
	rowUnits,
	WEIGHTS,
	type MeasureProblem
} from './measure';

const SEEDS = Array.from({ length: 200 }, (_, i) => i);
const other = (p: MeasureProblem) => 1 - answerOf(p);

describe('compare', () => {
	it('aligned pairs start at a common baseline and differ by at least 2', () => {
		for (const s of SEEDS) {
			const p = generateCompare(s, 'length', s % 2 ? 'more' : 'less');
			expect(p.starts).toEqual([0, 0]);
			expect(Math.abs(p.sizes[0] - p.sizes[1])).toBeGreaterThanOrEqual(2);
			expect(p.things[0]).not.toBe(p.things[1]);
		}
	});

	it('answers the longer or the shorter', () => {
		const p: MeasureProblem = { type: 'compare', dim: 'length', things: ['lapiz', 'cinta'], sizes: [5, 8], starts: [0, 0], ask: 'more' };
		expect(answerOf(p)).toBe(1);
		expect(answerOf({ ...p, ask: 'less' })).toBe(0);
		expect(isCorrectMeasure(p, 1)).toBe(true);
	});

	it('diagnoses the swapped answer when aligned', () => {
		for (const s of SEEDS) {
			const p = generateCompare(s, 'height', 'more');
			expect(diagnoseMeasure(p, other(p))).toBe('measure:more-less-swapped');
		}
	});

	it('unaligned pairs: the shorter one sticks out further right', () => {
		for (const s of SEEDS) {
			const p = generateCompare(s, 'length', s % 2 ? 'more' : 'less', true);
			const ends = [p.starts[0] + p.sizes[0], p.starts[1] + p.sizes[1]];
			const shorter = p.sizes[0] < p.sizes[1] ? 0 : 1;
			expect(ends[shorter]).toBeGreaterThan(ends[1 - shorter]);
			expect(p.starts[0]).not.toBe(p.starts[1]);
			expect(Math.max(...ends)).toBeLessThanOrEqual(14);
			const longer = p.sizes[0] > p.sizes[1] ? 0 : 1;
			// Picking the shorter one, which sticks out, is the alignment mistake; picking the longer one when asked for the shorter is a swap.
			expect(diagnoseMeasure(p, other(p))).toBe(p.ask === 'more' ? 'measure:not-aligned' : 'measure:more-less-swapped');
			expect(other(p) === longer).toBe(p.ask === 'less');
		}
	});
});

describe('order', () => {
	it('three distinct sizes from a common start; longest, shortest or middle', () => {
		for (const s of SEEDS) {
			const p = generateOrder(s, (['more', 'less', 'middle'] as const)[s % 3]);
			expect(new Set(p.things).size).toBe(3);
			const sorted = [...p.sizes].sort((a, b) => a - b);
			expect(sorted[1] - sorted[0]).toBeGreaterThanOrEqual(2);
			expect(sorted[2] - sorted[1]).toBeGreaterThanOrEqual(2);
			const a = answerOf(p);
			expect(p.sizes[a]).toBe(sorted[p.ask === 'more' ? 2 : p.ask === 'less' ? 0 : 1]);
		}
	});

	it('picking the opposite end is swapped', () => {
		const p: MeasureProblem = { type: 'order', things: ['lapiz', 'cinta', 'serpiente'], sizes: [4, 9, 6], ask: 'more' };
		expect(diagnoseMeasure(p, 0)).toBe('measure:more-less-swapped');
		expect(diagnoseMeasure(p, 2)).toBe('measure:unknown');
		expect(diagnoseMeasure({ ...p, ask: 'less' }, 1)).toBe('measure:more-less-swapped');
	});
});

describe('count', () => {
	it('counts the units and diagnoses off by one', () => {
		for (const s of SEEDS) {
			const p = generateCount(s, 8);
			expect(p.size).toBeGreaterThanOrEqual(2);
			expect(p.size).toBeLessThanOrEqual(8);
			expect(answerOf(p)).toBe(p.size);
			expect(diagnoseMeasure(p, p.size + 1)).toBe('measure:off-by-one');
			expect(diagnoseMeasure(p, p.size + 3)).toBe('measure:unknown');
		}
	});
});

describe('which-right', () => {
	it('one row lays units end to end, the other with gaps (fewer) or overlaps (more)', () => {
		for (const s of SEEDS) {
			const p = generateWhichRight(s);
			const rows = [rowUnits(p, 0), rowUnits(p, 1)];
			const right = answerOf(p);
			expect(rows[right]).toBe(p.size);
			expect(rows[1 - right]).toBe(p.wrong === 'gaps' ? p.size - p.off : p.size + p.off);
			expect(p.off).toBeGreaterThanOrEqual(1);
			expect(diagnoseMeasure(p, 1 - right)).toBe('measure:gaps-overlaps');
		}
	});
});

describe('unit-size', () => {
	it('the smaller unit needs more of them', () => {
		for (const s of SEEDS) {
			const p = generateUnitSize(s, s % 2 ? 'more' : 'less');
			expect(p.units).toContain('cubito');
			expect(p.cubitos % 2).toBe(0);
			const small = p.units.indexOf('cubito');
			expect(answerOf(p)).toBe(p.ask === 'more' ? small : 1 - small);
			expect(diagnoseMeasure(p, other(p))).toBe('measure:bigger-unit-more');
		}
	});
});

describe('weigh', () => {
	it('the side that goes down is heavier; bigger-looking = heavier is diagnosed', () => {
		let misconception = 0;
		for (const s of SEEDS) {
			const p = generateWeigh(s, s % 2 ? 'more' : 'less');
			const [a, b] = p.things.map((t) => WEIGHTS[t]);
			expect(a.weight).not.toBe(b.weight);
			const heavier = a.weight > b.weight ? 0 : 1;
			expect(answerOf(p)).toBe(p.ask === 'more' ? heavier : 1 - heavier);
			const m = diagnoseMeasure(p, other(p));
			const bigLight = WEIGHTS[p.things[heavier]].look < WEIGHTS[p.things[1 - heavier]].look;
			expect(m).toBe(bigLight ? 'measure:bigger-heavier' : 'measure:more-less-swapped');
			if (bigLight) misconception++;
		}
		expect(misconception).toBeGreaterThan(30);
	});

	it('orders weights realistically: globo is the only big-but-light thing', () => {
		const ws = Object.entries(WEIGHTS);
		expect(new Set(ws.map(([, w]) => w.weight)).size).toBe(ws.length);
		const small = ws.filter(([, w]) => w.look === 1);
		for (const [id, w] of ws.filter(([, w]) => w.look === 3)) {
			if (id === 'globo') for (const [, x] of ws) expect(w.weight).toBeLessThanOrEqual(x.weight);
			else for (const [, x] of small) expect(w.weight).toBeGreaterThan(x.weight);
		}
		expect(WEIGHTS.pelota.weight).toBeGreaterThan(WEIGHTS.goma.weight);
	});

	it('can force a pair where the bigger-looking thing is lighter', () => {
		for (const s of SEEDS) {
			const p = generateWeigh(s, 'more', true);
			const [a, b] = p.things.map((t) => WEIGHTS[t]);
			expect(Math.sign(a.look - b.look)).toBe(-Math.sign(a.weight - b.weight));
		}
	});
});

describe('capacity', () => {
	it('compares by counting equal glasses; a wrong pick is the swapped answer', () => {
		for (const s of SEEDS) {
			const p = generateCapacity(s, s % 2 ? 'more' : 'less');
			expect(p.things[0]).not.toBe(p.things[1]);
			const more = p.glasses[0] > p.glasses[1] ? 0 : 1;
			expect(answerOf(p)).toBe(p.ask === 'more' ? more : 1 - more);
			expect(diagnoseMeasure(p, other(p))).toBe('measure:more-less-swapped');
		}
	});

	it('orders the containers realistically: botella < jarra < cubo, ranges disjoint', () => {
		expect(CONTAINERS.botella.hi).toBeLessThan(CONTAINERS.jarra.lo);
		expect(CONTAINERS.jarra.hi).toBeLessThan(CONTAINERS.cubo.lo);
		for (const s of SEEDS) {
			const p = generateCapacity(s, 'more');
			const order = ['botella', 'jarra', 'cubo'];
			const bigger = order.indexOf(p.things[0]) > order.indexOf(p.things[1]) ? 0 : 1;
			expect(p.glasses[bigger]).toBeGreaterThan(p.glasses[1 - bigger]);
		}
	});

	it('counts glasses', () => {
		for (const s of SEEDS) {
			const p = generateCapacityCount(s);
			expect(answerOf(p)).toBe(p.glasses);
			expect(diagnoseMeasure(p, p.glasses - 1)).toBe('measure:off-by-one');
		}
	});
});
