import { describe, expect, it } from 'vitest';
import {
	angleBetween,
	answerOf,
	CLOSURES,
	diagnoseLines,
	cornerMark,
	drawOptions,
	generateClosure,
	generateDraw,
	GRID_SECANT_MIN,
	pairClue,
	shapeCorners,
	generateGridPair,
	generateKind,
	generateObject,
	generatePair,
	generatePick,
	generateShape,
	isCorrectLines,
	LINE_KINDS,
	LINE_OBJECTS,
	meetPoint,
	RELATIONS,
	relationOf,
	segmentsMeet,
	segmentGap,
	sidesOf,
	type Pair,
	type Relation
} from './lines';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const dir = ([x1, y1, x2, y2]: number[]) => Math.atan2(y2 - y1, x2 - x1);
const mod180 = (deg: number) => ((deg % 180) + 180) % 180;

function checkTruth(p: Pair) {
	const deg = angleBetween(p.a, p.b);
	if (p.rel === 'paralelas') {
		expect(mod180(((dir(p.a) - dir(p.b)) * 180) / Math.PI) % 180 < 1e-6 || mod180(((dir(p.a) - dir(p.b)) * 180) / Math.PI) > 180 - 1e-6).toBe(true);
		expect(segmentGap(p.a, p.b)).toBeGreaterThanOrEqual(30);
	} else if (p.rel === 'perpendiculares') {
		expect(Math.abs(deg - 90)).toBeLessThan(0.5);
		expect(segmentsMeet(p.a, p.b)).toBe(true);
	} else {
		expect(deg).toBeGreaterThanOrEqual(20);
		expect(Math.abs(deg - 90)).toBeGreaterThanOrEqual(20);
		if (!segmentsMeet(p.a, p.b)) expect(segmentGap(p.a, p.b)).toBeGreaterThanOrEqual(15);
	}
	for (const s of [p.a, p.b]) for (const c of s) expect(Math.abs(c)).toBeLessThanOrEqual(100);
	expect(relationOf(p.a, p.b)).toBe(p.rel);
}

describe('pairs of lines: geometric truth', () => {
	it('parallels share a direction, perpendiculars meet at 90°, secants are clearly neither', () => {
		for (const s of SEEDS) for (const rel of RELATIONS) checkTruth(generatePair(s, rel).pair);
	});

	it('turns pairs in many orientations, not only level or upright', () => {
		const angles = new Set(SEEDS.map((s) => Math.round(mod180((dir(generatePair(s, 'perpendiculares').pair.a) * 180) / Math.PI) / 15)));
		expect(angles.size).toBeGreaterThanOrEqual(10);
	});

	it('draws some secants that only meet when extended, inside the picture', () => {
		const apart = SEEDS.map((s) => generatePair(s, 'secantes').pair).filter((p) => !segmentsMeet(p.a, p.b));
		expect(apart.length).toBeGreaterThan(30);
		for (const p of apart) for (const c of meetPoint(p.a, p.b)!) expect(Math.abs(c)).toBeLessThanOrEqual(100);
	});

	it('draws squared-paper pairs on the grid, true as well', () => {
		for (const s of SEEDS) {
			const { pair } = generateGridPair(s);
			checkTruth(pair);
			for (const seg of [pair.a, pair.b]) for (const c of seg) expect(Number.isInteger(c / 20)).toBe(true);
		}
	});

	it('never mistakes a short secant pair for a parallel one', () => {
		const a: [number, number, number, number] = [-80, 0, -20, 0];
		const b: [number, number, number, number] = [20, 10, 80, 60];
		expect(relationOf(a, b)).toBe('secantes');
	});
});

describe('sides of shapes', () => {
	it('marks sides that are truly parallel, perpendicular or secant', () => {
		for (const s of SEEDS) {
			const p = generateShape(s);
			const pts = sidesOf(p.shape);
			const [i, j] = p.sides;
			const n = pts.length;
			const seg = (k: number) => [...pts[k], ...pts[(k + 1) % n]] as [number, number, number, number];
			expect(relationOf(seg(i), seg(j))).toBe(RELATIONS[answerOf(p)]);
		}
	});
});

describe('answers and mistakes', () => {
	it('answers by index and never repeats an option', () => {
		for (const s of SEEDS) {
			const k = generateKind(s);
			expect(LINE_KINDS[answerOf(k)]).toBe(k.line.kind);
			const c = generateClosure(s);
			expect(CLOSURES[answerOf(c)]).toBe(c.line.closed ? 'cerrada' : 'abierta');
			const pk = generatePick(s);
			expect(new Set(pk.pairs.map((p) => p.rel)).size).toBe(3);
			expect(pk.pairs[answerOf(pk)].rel).toBe(pk.target);
		}
	});

	it('diagnoses "perpendicular means upright", "crossing is perpendicular" and short segments', () => {
		const perp: Pair = { a: [-60, -60, 60, 60], b: [-60, 60, 60, -60], rel: 'perpendiculares' };
		expect(diagnoseLines({ type: 'pair', pair: perp }, RELATIONS.indexOf('secantes'))).toBe('lines:vertical');
		const upright: Pair = { a: [0, -80, 0, 80], b: [-60, -30, 60, 30], rel: 'secantes' };
		expect(diagnoseLines({ type: 'pair', pair: upright }, RELATIONS.indexOf('perpendiculares'))).toBe('lines:vertical');
		const tilted: Pair = { a: [-60, -60, 60, 60], b: [-80, 10, 80, -10], rel: 'secantes' };
		expect(diagnoseLines({ type: 'pair', pair: tilted }, RELATIONS.indexOf('perpendiculares'))).toBe('lines:crossing');
		const apart: Pair = { a: [-80, 0, -20, 0], b: [20, 10, 80, 60], rel: 'secantes' };
		expect(diagnoseLines({ type: 'pair', pair: apart }, RELATIONS.indexOf('paralelas'))).toBe('lines:short-segments');
		expect(isCorrectLines({ type: 'pair', pair: apart }, RELATIONS.indexOf('secantes'))).toBe(true);
	});

	it('knows every everyday object', () => {
		for (const s of SEEDS) {
			const p = generateObject(s);
			expect(RELATIONS[answerOf(p)]).toBe(LINE_OBJECTS[p.object].rel as Relation);
		}
	});
});

describe('squared-paper secants', () => {
	it('keep at least 30° from parallel and from perpendicular', () => {
		expect(GRID_SECANT_MIN).toBe(30);
		for (const s of Array.from({ length: 1000 }, (_, i) => i + 1)) {
			const { pair } = generateGridPair(s, 'secantes');
			const t = angleBetween(pair.a, pair.b);
			expect(t).toBeGreaterThanOrEqual(30 - 1e-9);
			expect(t).toBeLessThanOrEqual(60 + 1e-9);
		}
	});
});

describe('drawing a parallel on squared paper', () => {
	it('puts the dot a whole number of squares from a level or upright line, inside the paper', () => {
		for (const s of SEEDS) {
			const p = generateDraw(s);
			const [x1, y1, x2, y2] = p.line;
			expect(x1 === x2 || y1 === y2).toBe(true);
			const dist = x1 === x2 ? Math.abs(p.dot[0] - x1) : Math.abs(p.dot[1] - y1);
			expect(dist).toBe(20 * p.gap);
			for (const c of [...p.line, ...p.dot]) expect(Math.abs(c)).toBeLessThanOrEqual(80);
			expect(answerOf(p)).toBe(p.gap);
			expect(drawOptions(p).filter((n) => isCorrectLines(p, n))).toEqual([p.gap]);
			expect(diagnoseLines(p, p.gap + 1)).toBe('lines:gap');
		}
	});
});

describe('clues', () => {
	const len = (s: number[]) => Math.hypot(s[2] - s[0], s[3] - s[1]);
	it('ties parallels with two equal crossings, square to both lines', () => {
		for (const s of SEEDS) {
			const p = generatePair(s, 'paralelas').pair;
			const { ties } = pairClue(p);
			expect(ties).toHaveLength(2);
			expect(Math.abs(len(ties[0]) - len(ties[1]))).toBeLessThan(1e-6);
			for (const t of ties) expect(relationOf(t as [number, number, number, number], p.a)).toBe('perpendiculares');
		}
	});

	it('marks the square corner where perpendiculars meet', () => {
		for (const s of SEEDS) {
			const p = generatePair(s, 'perpendiculares').pair;
			const [q0, q1, q2] = pairClue(p).corner!;
			const m = meetPoint(p.a, p.b)!;
			expect(Math.hypot(q0[0] - m[0], q0[1] - m[1])).toBeCloseTo(16);
			expect(Math.hypot(q2[0] - m[0], q2[1] - m[1])).toBeCloseTo(16);
			expect(relationOf([...q0, ...q1], [...q1, ...q2])).toBe('perpendiculares');
		}
	});

	it('extends secants that do not touch up to where they meet', () => {
		for (const s of SEEDS) {
			const p = generatePair(s, 'secantes').pair;
			const { extensions } = pairClue(p);
			if (segmentsMeet(p.a, p.b)) expect(extensions).toEqual([]);
			else {
				const m = meetPoint(p.a, p.b)!;
				for (const e of extensions) {
					expect(e[2]).toBeCloseTo(m[0]);
					expect(e[3]).toBeCloseTo(m[1]);
				}
			}
		}
	});

	it('marks four square corners on rectangles and squares, none on a rhombus', () => {
		expect(shapeCorners({ kind: 'rectangulo', rot: 30 })).toHaveLength(4);
		expect(shapeCorners({ kind: 'rombo', rot: 30 })).toHaveLength(0);
		expect(cornerMark([0, 0], [1, 0], [0, 1], 10)).toEqual([
			[10, 0],
			[10, 10],
			[0, 10]
		]);
	});
});
