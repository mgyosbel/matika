import { describe, expect, it } from 'vitest';
import {
	answerOf,
	diagnosePolygons,
	generateAlso,
	generateCount,
	generateName,
	generatePolygonQ,
	generateQuad,
	generateRegular,
	generateTriAngles,
	generateTriSides,
	interiorAngles,
	isClearFigure,
	isConvex,
	isCorrectPolygons,
	isPolygon,
	isRegular,
	offered,
	quadNames,
	quadOf,
	randomQuad,
	randomTriangle,
	triAnglesOf,
	triSidesOf,
	TRI_PAIRS,
	QUADS,
	type Pt
} from './polygons';
import { rng } from './random';

const SQUARE: Pt[] = [
	[0, 0],
	[60, 0],
	[60, 60],
	[0, 60]
];
const RECT: Pt[] = [
	[0, 0],
	[100, 0],
	[100, 50],
	[0, 50]
];
const RHOMBUS: Pt[] = [
	[0, 0],
	[60, 0],
	[90, 52],
	[30, 52]
];
const DART: Pt[] = [
	[0, 0],
	[80, 40],
	[0, 80],
	[30, 40]
];

describe('facts from vertices', () => {
	it('measures inside angles, reflex at a dent', () => {
		expect(interiorAngles(SQUARE).map(Math.round)).toEqual([90, 90, 90, 90]);
		const dart = interiorAngles(DART);
		expect(dart.reduce((a, b) => a + b)).toBeCloseTo(360);
		expect(Math.max(...dart)).toBeGreaterThan(180);
		expect(isConvex(DART)).toBe(false);
		expect(isConvex(RECT)).toBe(true);
	});

	it('is regular only with equal sides AND equal angles', () => {
		expect(isRegular(SQUARE)).toBe(true);
		expect(isRegular(RHOMBUS)).toBe(false);
		expect(isRegular(RECT)).toBe(false);
	});

	it('knows a polygon is closed, straight and simple', () => {
		expect(isPolygon({ pts: SQUARE })).toBe(true);
		expect(isPolygon({ pts: SQUARE, open: true })).toBe(false);
		expect(isPolygon({ pts: SQUARE, curved: 1 })).toBe(false);
		expect(
			isPolygon({
				pts: [
					[0, 0],
					[60, 60],
					[60, 0],
					[0, 60]
				]
			})
		).toBe(false);
	});

	it('classes quadrilaterals inclusively for the square, like G2', () => {
		expect(quadOf(SQUARE)).toBe('cuadrado');
		expect(quadNames(SQUARE)).toEqual(['cuadrado', 'rectangulo', 'rombo']);
		expect(quadOf(RECT)).toBe('rectangulo');
		expect(quadOf(RHOMBUS)).toBe('rombo');
		expect(
			quadOf([
				[0, 0],
				[100, 0],
				[130, 50],
				[30, 50]
			])
		).toBe('romboide');
		expect(
			quadOf([
				[0, 0],
				[100, 0],
				[70, 50],
				[20, 50]
			])
		).toBe('trapecio');
		expect(quadOf(DART)).toBe('trapezoide');
	});

	it('classes triangles by sides and angles', () => {
		const r = rng(3);
		for (const [s, a] of TRI_PAIRS)
			for (let i = 0; i < 20; i++) {
				const t = randomTriangle(r, s, a);
				expect(triSidesOf(t.pts)).toBe(s);
				expect(triAnglesOf(t.pts)).toBe(a);
				expect(isClearFigure(t)).toBe(true);
			}
	});

	it('draws every quadrilateral kind as itself and clear', () => {
		const r = rng(5);
		for (const k of QUADS)
			for (let i = 0; i < 20; i++) {
				const q = randomQuad(r, k);
				expect(quadOf(q.pts)).toBe(k);
				expect(isClearFigure(q)).toBe(true);
			}
	});
});

const GENS = [
	(s: number) => generatePolygonQ(s),
	(s: number) => generateName(s, undefined, s % 2 === 0),
	(s: number) => generateCount(s, undefined, s % 2 === 0),
	(s: number) => generateRegular(s),
	(s: number) => generateTriSides(s),
	(s: number) => generateTriAngles(s),
	(s: number) => generateQuad(s),
	(s: number) => generateAlso(s)
];

describe('generators', () => {
	it('offer the answer, never two right options except true quadrilateral names', () => {
		for (const g of GENS)
			for (let s = 0; s < 150; s++) {
				const p = g(s);
				expect(isClearFigure(p.fig)).toBe(true);
				expect(offered(p)).toContain(answerOf(p));
				expect(offered(p).filter((a) => isCorrectPolygons(p, a))).toHaveLength(1);
				for (const a of offered(p)) if (!isCorrectPolygons(p, a)) expect(diagnosePolygons(p, a)).toMatch(/^polygons:/);
			}
	});

	it('shows dents when asked to count on concave shapes', () => {
		const concave = Array.from({ length: 50 }, (_, s) => generateCount(s, 'vertices', true)).filter((p) => !isConvex(p.fig.pts));
		expect(concave.length).toBe(50);
		expect(diagnosePolygons(concave[0], answerOf(concave[0]) - 1)).toBe('polygons:concave-count');
	});

	it('diagnoses regular = equal sides only', () => {
		expect(diagnosePolygons({ type: 'regular', fig: { pts: RHOMBUS } }, 1)).toBe('polygons:regular-sides');
		expect(diagnosePolygons({ type: 'regular', fig: { pts: RECT } }, 1)).toBe('polygons:regular-angles');
	});

	it('diagnoses a square not taken as a rectangle', () => {
		expect(diagnosePolygons({ type: 'also', fig: { pts: SQUARE }, name: 'rectangulo' }, 0)).toBe('polygons:square-also');
		expect(isCorrectPolygons({ type: 'quad', fig: { pts: SQUARE }, options: ['cuadrado', 'romboide', 'trapecio'] }, QUADS.indexOf('rectangulo'))).toBe(true);
	});
});
