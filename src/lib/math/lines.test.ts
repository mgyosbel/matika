import { describe, expect, it } from 'vitest';
import {
	angleBetween,
	answerOf,
	CLOSURES,
	diagnoseLines,
	generateClosure,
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
