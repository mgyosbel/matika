import { describe, expect, it } from 'vitest';
import {
	answerOf,
	corners,
	diagnoseShapes,
	generateCount,
	generateName,
	generateObject,
	generateOdd,
	isCorrectShapes,
	isTilted,
	OBJECTS,
	shapeCode,
	SHAPE_INFO,
	SHAPES,
	sidesOf,
	type ShapeDraw
} from './shapes';

const seeds = Array.from({ length: 200 }, (_, i) => i * 13 + 5);
const sq = (rot = 0): ShapeDraw => ({ kind: 'cuadrado', w: 1, h: 1, rot });

describe('sidesOf and corners', () => {
	it('gives each polygon its sides, and round shapes none', () => {
		expect(SHAPES.map(sidesOf)).toEqual([0, 0, 3, 4, 4, 4, 5, 6]);
	});

	it('draws as many corners as sides, inside the unit box', () => {
		for (const kind of SHAPES) {
			const pts = corners({ kind, w: 1, h: 0.7, rot: 30, skew: 0.4 });
			expect(pts).toHaveLength(sidesOf(kind));
			for (const [x, y] of pts) {
				expect(Math.abs(x)).toBeLessThanOrEqual(1.0001);
				expect(Math.abs(y)).toBeLessThanOrEqual(1.0001);
			}
		}
	});

	it('keeps a tilted square with four equal sides and right angles', () => {
		const [a, b, c] = corners(sq(45));
		const d = (p: number[], q: number[]) => Math.hypot(p[0] - q[0], p[1] - q[1]);
		expect(d(a, b)).toBeCloseTo(d(b, c));
		expect((a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1])).toBeCloseTo(0);
	});
});

describe('isTilted', () => {
	it('is true when the sides are not level', () => {
		expect(isTilted(sq(0))).toBe(false);
		expect(isTilted(sq(90))).toBe(false);
		expect(isTilted(sq(45))).toBe(true);
	});

	it('handles negative turns', () => {
		expect(isTilted(sq(-45))).toBe(true);
		expect(isTilted(sq(-90))).toBe(false);
		expect(isTilted(sq(-180))).toBe(false);
	});

	it('is only about squares', () => {
		expect(isTilted({ kind: 'rectangulo', w: 1, h: 0.5, rot: 30 })).toBe(false);
		expect(isTilted({ kind: 'rombo', w: 0.5, h: 1, rot: 20 })).toBe(false);
	});
});

describe('answerOf', () => {
	it('is the shape code, the count, or the odd position', () => {
		expect(answerOf({ type: 'name', shape: sq(), options: ['cuadrado', 'rectangulo'] })).toBe(shapeCode('cuadrado'));
		expect(answerOf({ type: 'count', shape: { kind: 'hexagono', w: 1, h: 1, rot: 0 }, what: 'vertices' })).toBe(6);
		expect(answerOf({ type: 'odd', shapes: [sq(), sq(20), { kind: 'rectangulo', w: 1, h: 0.5, rot: 0 }, sq()] })).toBe(2);
		expect(answerOf({ type: 'object', object: 'ceda', options: ['triangulo', 'circulo'] })).toBe(shapeCode('triangulo'));
	});
});

describe('diagnoseShapes', () => {
	const rect: ShapeDraw = { kind: 'rectangulo', w: 1, h: 0.5, rot: 0 };
	it('spots square and rectangle mixed up', () => {
		expect(diagnoseShapes({ type: 'name', shape: rect, options: [] }, shapeCode('cuadrado'))).toBe('shapes:square-rectangle');
		expect(diagnoseShapes({ type: 'odd', shapes: [sq(), sq(), rect, sq()] }, 0)).toBe('shapes:square-rectangle');
	});

	it('accepts a name that is also true: a square is a rectangle and a rombo', () => {
		for (const k of ['cuadrado', 'rectangulo', 'rombo'] as const)
			expect(isCorrectShapes({ type: 'name', shape: sq(45), options: [] }, shapeCode(k))).toBe(true);
		expect(isCorrectShapes({ type: 'name', shape: rect, options: [] }, shapeCode('cuadrado'))).toBe(false);
	});

	it('spots a tilted square picked as the odd one', () => {
		const tri: ShapeDraw = { kind: 'triangulo', w: 1, h: 1, rot: 0 };
		expect(diagnoseShapes({ type: 'odd', shapes: [sq(), sq(45), tri, sq()] }, 1)).toBe('shapes:tilted-square');
	});

	it('spots miscounted sides, and names one side off', () => {
		const hex: ShapeDraw = { kind: 'hexagono', w: 1, h: 1, rot: 0 };
		expect(diagnoseShapes({ type: 'count', shape: hex, what: 'lados' }, 5)).toBe('shapes:miscount');
		expect(diagnoseShapes({ type: 'count', shape: hex, what: 'lados' }, 7)).toBe('shapes:miscount');
		expect(diagnoseShapes({ type: 'name', shape: hex, options: [] }, shapeCode('pentagono'))).toBe('shapes:miscount');
		expect(diagnoseShapes({ type: 'count', shape: hex, what: 'lados' }, 2)).toBe('shapes:unknown');
	});
});

describe('generators', () => {
	it('name: offers the answer among 3–4 distinct options', () => {
		for (const s of seeds) {
			const p = generateName(s, ['cuadrado', 'rectangulo', 'triangulo']);
			expect(p.options).toContain(p.shape.kind);
			expect(new Set(p.options).size).toBe(p.options.length);
			expect(p.options.length).toBeGreaterThanOrEqual(3);
			expect(p.options.length).toBeLessThanOrEqual(4);
		}
	});

	it('name: tilts a square on request', () => {
		expect(isTilted(generateName(1, ['cuadrado'], { tilt: true }).shape)).toBe(true);
	});

	it('never offers as a wrong option a name that is also true of the shape', () => {
		for (const s of seeds) {
			for (const p of [generateName(s, [...SHAPES], { tilt: s % 2 === 0 }), generateName(s, ['cuadrado']), generateObject(s)]) {
				const kind = p.type === 'name' ? p.shape.kind : OBJECTS[p.object].shape;
				for (const k of SHAPE_INFO[kind].alsoIs) expect(p.options).not.toContain(k);
			}
		}
	});

	it('varies sizes, rotations and proportions; squares stay square, rectangles stay long', () => {
		const shapes = seeds.map((s) => generateName(s, [...SHAPES]).shape);
		expect(new Set(shapes.map((d) => d.rot)).size).toBeGreaterThan(3);
		for (const d of shapes) {
			const ratio = Math.max(d.w, d.h) / Math.min(d.w, d.h);
			if (['cuadrado', 'circulo', 'pentagono', 'hexagono'].includes(d.kind)) expect(ratio).toBe(1);
			if (['rectangulo', 'ovalo', 'rombo'].includes(d.kind)) expect(ratio).toBeGreaterThanOrEqual(1.5);
			expect(Math.max(d.w, d.h)).toBeGreaterThanOrEqual(0.6);
			expect(Math.max(d.w, d.h)).toBeLessThanOrEqual(1);
		}
	});

	it('count: only polygons', () => {
		for (const s of seeds) expect(sidesOf(generateCount(s, [...SHAPES]).shape.kind)).toBeGreaterThan(0);
	});

	it('odd: exactly one shape of another kind among 4', () => {
		for (const s of seeds) {
			const p = generateOdd(s);
			expect(p.shapes).toHaveLength(4);
			const odd = answerOf(p);
			const kinds = p.shapes.map((d) => d.kind);
			expect(kinds.filter((k) => k === kinds[odd])).toHaveLength(1);
			expect(new Set(kinds).size).toBe(2);
			const same = kinds[(odd + 1) % 4];
			expect(SHAPE_INFO[kinds[odd]].alsoIs).not.toContain(same);
		}
	});

	it('object: an everyday object with its shape among the options', () => {
		for (const s of seeds) {
			const p = generateObject(s);
			expect(p.options).toContain(OBJECTS[p.object].shape);
		}
	});
});
