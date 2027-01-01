import { describe, expect, it } from 'vitest';
import {
	answerOf,
	cellsOf,
	diagnosePerimeter,
	generateEqual,
	generateGrid,
	generateMissing,
	generateRuler,
	generateWalk,
	generateWord,
	isRect,
	isSquare,
	lShape,
	offered,
	PERIMETER_MISTAKES,
	PRECEDENCE,
	perimeter,
	rect,
	ringOf,
	shapeSeed,
	sides,
	unitEdges,
	wordValue,
	type PerimeterProblem
} from './perimeter';

describe('shapes', () => {
	it('measures every side from the drawn vertices', () => {
		expect(sides(rect(5, 3))).toEqual([5, 3, 5, 3]);
		expect(perimeter(rect(5, 3))).toBe(16);
		// 6 × 4 with a 2 × 1 bite out of the top-right corner.
		const l = lShape(6, 4, 2, 1);
		expect(sides(l)).toEqual([4, 1, 2, 3, 6, 4]);
		expect(perimeter(l)).toBe(20);
	});

	it('counts a grid shape by its unit edges on the outline, never by its cells', () => {
		const l = lShape(6, 4, 2, 1);
		expect(cellsOf(l)).toHaveLength(22);
		// Unit edges between a shape cell and a cell outside it.
		expect(unitEdges(l)).toBe(perimeter(l));
		expect(unitEdges(rect(3, 3))).toBe(12);
	});

	it('counts the cells round the outside, corners included', () => {
		expect(ringOf(rect(5, 3))).toBe(16 + 4);
		// The two cells above the bite touch no square of the shape.
		expect(ringOf(lShape(6, 4, 2, 1))).toBe(20 + 4);
		expect(ringOf(lShape(6, 4, 3, 2))).toBe(20 + 4);
	});
});

const S = 'independent' as const;

describe('diagnosis', () => {
	it('ids are prefixed and unique', () => {
		for (const m of PERIMETER_MISTAKES) expect(m.startsWith('perimeter:')).toBe(true);
		expect(new Set(PERIMETER_MISTAKES).size).toBe(PERIMETER_MISTAKES.length);
	});

	const walk: PerimeterProblem = { type: 'walk', pts: rect(5, 3), unit: 'cm' };
	it('finds a side missed or counted twice, half the sides and one side', () => {
		expect(diagnosePerimeter(walk, 11)).toBe('perimeter:side-missed');
		expect(diagnosePerimeter(walk, 13)).toBe('perimeter:side-missed');
		expect(diagnosePerimeter(walk, 21)).toBe('perimeter:side-twice');
		expect(diagnosePerimeter(walk, 8)).toBe('perimeter:half');
		expect(diagnosePerimeter(walk, 5)).toBe('perimeter:one-side');
		expect(diagnosePerimeter(walk, 40)).toBe('perimeter:unknown');
	});

	it('counts the squares inside (area) or round the outside (corners) on a grid', () => {
		const g: PerimeterProblem = { type: 'grid', pts: rect(5, 3) };
		expect(diagnosePerimeter(g, 15)).toBe('perimeter:area');
		expect(diagnosePerimeter(g, 20)).toBe('perimeter:corners');
	});

	it('area beats side-missed, and corners beat side-twice, when they coincide on a grid', () => {
		// A 3 × 3 square: 9 squares inside, and 12 − 3 = 9.
		const sq: PerimeterProblem = { type: 'grid', pts: rect(3, 3) };
		expect(diagnosePerimeter(sq, 9)).toBe('perimeter:area');
		// A 4 × 2 rectangle: 12 + 4 corners = 16 = 12 + 4, a long side twice.
		const r: PerimeterProblem = { type: 'grid', pts: rect(4, 2) };
		expect(diagnosePerimeter(r, 16)).toBe('perimeter:corners');
		expect(PRECEDENCE.indexOf('perimeter:area')).toBeLessThan(PRECEDENCE.indexOf('perimeter:side-missed'));
		expect(PRECEDENCE.indexOf('perimeter:corners')).toBeLessThan(PRECEDENCE.indexOf('perimeter:side-twice'));
	});

	it('only counts area on squared paper, where the squares are drawn', () => {
		// A labelled 3 cm square: 9 is three sides, not 3 × 3 (multiplication comes later).
		expect(diagnosePerimeter({ type: 'equal', side: 3, unit: 'cm' }, 9)).toBe('perimeter:side-missed');
	});

	it('finds a missing side added on instead of taken away', () => {
		const p: PerimeterProblem = { type: 'missing', pts: rect(6, 4), unit: 'cm', hide: 1 };
		expect(answerOf(p)).toBe(4);
		expect(diagnosePerimeter(p, 16)).toBe('perimeter:missing-sum');
		expect(diagnosePerimeter(p, 20)).toBe('perimeter:missing-total');
	});

	it('finds mixed units and half-and-mixed-units in a word problem', () => {
		const p: PerimeterProblem = { type: 'word', story: 'valla', pts: rect(6, 4), unit: 'm' };
		expect(answerOf(p)).toBe(wordValue(20, 'm'));
		expect(diagnosePerimeter(p, wordValue(20, 'cm'))).toBe('perimeter:mixed-units');
		expect(diagnosePerimeter(p, wordValue(10, 'm'))).toBe('perimeter:half');
		expect(diagnosePerimeter(p, wordValue(10, 'cm'))).toBe('perimeter:half-and-mixed-units');
	});

	it('provides shape checks and deterministic seeds from vertices', () => {
		expect(isRect(rect(5, 3))).toBe(true);
		expect(isSquare(rect(5, 3))).toBe(false);
		expect(isSquare(rect(4, 4))).toBe(true);
		expect(isRect(lShape(6, 4, 2, 1))).toBe(false);
		expect(isSquare(lShape(6, 4, 2, 1))).toBe(false);

		expect(shapeSeed(rect(5, 3))).toBe(shapeSeed(rect(5, 3)));
		expect(shapeSeed(rect(5, 3))).not.toBe(shapeSeed(rect(6, 3)));
		expect(shapeSeed(rect(5, 3))).not.toBe(shapeSeed(rect(3, 5)));
	});
});

describe('generators', () => {
	const seeds = Array.from({ length: 300 }, (_, i) => i * 7 + 1);
	const all = seeds.flatMap((s) => [
		generateWalk(s),
		generateWalk(s, true),
		generateRuler(s),
		generateGrid(s),
		generateEqual(s),
		generateMissing(s),
		generateWord(s)
	]);

	it('keeps perimeters within S4 range and sides at least 1', () => {
		for (const p of all) {
			if (p.type === 'equal') expect(4 * p.side).toBeLessThanOrEqual(60);
			else {
				expect(perimeter(p.pts)).toBeLessThanOrEqual(60);
				for (const s of sides(p.pts)) expect(s).toBeGreaterThanOrEqual(1);
			}
		}
	});

	it('offers word problems the same 4 options every time, the answer once', () => {
		for (const p of all.filter((p) => p.type === 'word')) {
			const o = offered(p);
			expect(o).toHaveLength(4);
			expect(new Set(o).size).toBe(4);
			expect(o.filter((v) => v === answerOf(p))).toHaveLength(1);
			for (const v of o) if (v !== answerOf(p)) expect(diagnosePerimeter(p, v)).not.toBe('perimeter:unknown');
		}
	});

	it('never diagnoses the right answer as a mistake', () => {
		for (const p of all) expect(diagnosePerimeter(p, answerOf(p))).toBe('perimeter:unknown');
	});
});
