import { kindOf, measure, type AngleKind, type Pt } from './angles';
import { between, rng } from './random';

/**
 * Polygons (G8). A figure is a list of vertices, drawn in a 200×200 box centred on 0. Every fact a
 * problem asks about (polygon or not, sides, regularity, convexity, triangle and quadrilateral class)
 * is computed here from the vertices, never typed by hand. Angles are measured with G7's `measure`
 * and classed with its `kindOf`.
 *
 * Conventions (Spain primaria):
 * - Triangles by sides are exclusive: equilátero (3 equal), isósceles (exactly 2), escaleno (none).
 * - Quadrilaterals follow G2: a square is also a rectangle and a rhombus, so those names are true of
 *   it and accepted. A rectangle that is not a square is not a square, nor is such a rhombus.
 *   Romboide (a parallelogram that is neither rectangle nor rhombus), trapecio (exactly one pair of
 *   parallel sides) and trapezoide (none) are exclusive.
 * - Names by sides run from triángulo to octógono, heptágono included.
 * - Triangle angles are clear: recto exactly 90°, agudo 20–76°, obtuso 110–160°.
 */

export type { Pt };

/** A drawn figure. `open` leaves out the side from the last vertex to the first; `curved` draws side i as an arc. */
export type Figure = { pts: Pt[]; open?: boolean; curved?: number };

/** Names by number of sides, from 3: the index plus 3 is the side count. */
export const SIDE_NAMES = ['triángulo', 'cuadrilátero', 'pentágono', 'hexágono', 'heptágono', 'octógono'] as const;
export const nameOfSides = (n: number) => SIDE_NAMES[n - 3];
/** «triángulos», «cuadriláteros». */
export const pluralOfSides = (n: number) => `${SIDE_NAMES[n - 3]}s`;

export const TRI_SIDES = ['equilatero', 'isosceles', 'escaleno'] as const;
export type TriSides = (typeof TRI_SIDES)[number];
export const TRI_SIDES_NAME: Record<TriSides, string> = { equilatero: 'equilátero', isosceles: 'isósceles', escaleno: 'escaleno' };

export const TRI_ANGLES = ['rectangulo', 'acutangulo', 'obtusangulo'] as const;
export type TriAngles = (typeof TRI_ANGLES)[number];
export const TRI_ANGLES_NAME: Record<TriAngles, string> = { rectangulo: 'rectángulo', acutangulo: 'acutángulo', obtusangulo: 'obtusángulo' };

export const QUADS = ['cuadrado', 'rectangulo', 'rombo', 'romboide', 'trapecio', 'trapezoide'] as const;
export type QuadKind = (typeof QUADS)[number];
export const QUAD_NAME: Record<QuadKind, string> = {
	cuadrado: 'cuadrado',
	rectangulo: 'rectángulo',
	rombo: 'rombo',
	romboide: 'romboide',
	trapecio: 'trapecio',
	trapezoide: 'trapezoide'
};

export type CountWhat = 'lados' | 'vertices' | 'angulos';

/** Yes/no questions are answered 1 for «Sí» and 0 for «No». */
export const YES = 1;
export const NO = 0;

export type PolygonsProblem =
	/** Is this a polygon? */
	| { type: 'polygon'; fig: Figure }
	/** What is it called by its sides? Answered with the side count; `options` are side counts. */
	| { type: 'name'; fig: Figure; options: number[] }
	/** How many sides, vertices or angles? Answered with the number. */
	| { type: 'count'; fig: Figure; what: CountWhat }
	/** Is it regular? */
	| { type: 'regular'; fig: Figure }
	/** Equilátero, isósceles or escaleno? Answered with the TRI_SIDES index. */
	| { type: 'tri-sides'; fig: Figure }
	/** Rectángulo, acutángulo or obtusángulo? Answered with the TRI_ANGLES index. */
	| { type: 'tri-angles'; fig: Figure }
	/** Which quadrilateral is it? Answered with a QUADS index; `options` are QUADS. */
	| { type: 'quad'; fig: Figure; options: QuadKind[] }
	/** Is this quadrilateral also a `name`? */
	| { type: 'also'; fig: Figure; name: QuadKind };

export const POLYGONS_MISTAKES = [
	'polygons:open',
	'polygons:curved',
	'polygons:dent',
	'polygons:concave-count',
	'polygons:miscount',
	'polygons:regular-sides',
	'polygons:regular-angles',
	'polygons:equi-iso',
	'polygons:tri-angles',
	'polygons:square-also',
	'polygons:not-square',
	'polygons:parallel',
	'polygons:unknown'
] as const;
export type PolygonsMistake = (typeof POLYGONS_MISTAKES)[number];

// ——— Geometry ———

const DEG = Math.PI / 180;
const rotate = ([x, y]: Pt, deg: number): Pt => [x * Math.cos(deg * DEG) - y * Math.sin(deg * DEG), x * Math.sin(deg * DEG) + y * Math.cos(deg * DEG)];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0];
const len = (a: Pt) => Math.hypot(a[0], a[1]);

/** Twice the signed area: positive when the vertices run one way round, negative the other. */
const area2 = (pts: Pt[]) => pts.reduce((s, p, i) => s + cross(p, pts[(i + 1) % pts.length]), 0);

/** The length of each side: side i runs from vertex i to vertex i+1. */
export const sideLengths = (pts: Pt[]) => pts.map((p, i) => len(sub(pts[(i + 1) % pts.length], p)));

/** The inside angle at each vertex, in degrees: over 180 at a dent (a reflex corner). */
export function interiorAngles(pts: Pt[]): number[] {
	const n = pts.length;
	const turn = Math.sign(area2(pts));
	return pts.map((v, i) => {
		const a = pts[(i + n - 1) % n];
		const b = pts[(i + 1) % n];
		const m = measure(v, a, b);
		return cross(sub(v, a), sub(b, v)) * turn >= 0 ? m : 360 - m;
	});
}

const segmentsCross = (p: Pt, q: Pt, r: Pt, s: Pt) => {
	const d1 = cross(sub(q, p), sub(r, p));
	const d2 = cross(sub(q, p), sub(s, p));
	const d3 = cross(sub(s, r), sub(p, r));
	const d4 = cross(sub(s, r), sub(q, r));
	return d1 * d2 < 0 && d3 * d4 < 0;
};

/** True when no two non-neighbouring sides cross. */
export function isSimple(pts: Pt[]): boolean {
	const n = pts.length;
	for (let i = 0; i < n; i++)
		for (let j = i + 2; j < n; j++) {
			if (i === 0 && j === n - 1) continue;
			if (segmentsCross(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) return false;
		}
	return true;
}

/** A polygon is closed, has only straight sides, and its sides do not cross. */
export const isPolygon = (f: Figure) => !f.open && f.curved === undefined && f.pts.length >= 3 && isSimple(f.pts);

export const sidesOf = (f: Figure) => f.pts.length;

const near = (a: number, b: number, rel: number) => Math.abs(a - b) <= rel * Math.max(a, b);
export const allSidesEqual = (pts: Pt[]) => {
	const l = sideLengths(pts);
	return l.every((x) => near(x, l[0], 0.01));
};
export const allAnglesEqual = (pts: Pt[]) => {
	const a = interiorAngles(pts);
	return a.every((x) => Math.abs(x - a[0]) < 0.5);
};
/** Regular: every side equal AND every angle equal. */
export const isRegular = (pts: Pt[]) => allSidesEqual(pts) && allAnglesEqual(pts);
/** Convex: no dent, every inside angle under 180°. */
export const isConvex = (pts: Pt[]) => interiorAngles(pts).every((a) => a < 180);

/** How many sides are equal in length to at least one other side: 0, 2 or 3 for a triangle. */
export function triSidesOf(pts: Pt[]): TriSides {
	const l = sideLengths(pts);
	const pairs = [near(l[0], l[1], 0.01), near(l[1], l[2], 0.01), near(l[0], l[2], 0.01)].filter(Boolean).length;
	return pairs === 3 ? 'equilatero' : pairs >= 1 ? 'isosceles' : 'escaleno';
}

/** The kind (G7) of each inside angle. */
export const angleKinds = (pts: Pt[]): AngleKind[] => interiorAngles(pts).map(kindOf);

export function triAnglesOf(pts: Pt[]): TriAngles {
	const k = angleKinds(pts);
	return k.includes('recto') ? 'rectangulo' : k.includes('obtuso') ? 'obtusangulo' : 'acutangulo';
}

/** The opening between the lines of two sides, 0–90°. */
function sidesAngle(pts: Pt[], i: number, j: number): number {
	const n = pts.length;
	const u = sub(pts[(i + 1) % n], pts[i]);
	const w = sub(pts[(j + 1) % n], pts[j]);
	const d = Math.asin(Math.min(1, Math.abs(cross(u, w)) / (len(u) * len(w)))) / DEG;
	return d;
}
export const areParallel = (pts: Pt[], i: number, j: number) => sidesAngle(pts, i, j) < 0.5;

/** Pairs of opposite sides of a quadrilateral that are parallel: 0, 1 or 2. */
export const parallelPairs = (pts: Pt[]) => [areParallel(pts, 0, 2), areParallel(pts, 1, 3)].filter(Boolean).length;

/** The class of a quadrilateral, the most exact name (a square is a cuadrado). */
export function quadOf(pts: Pt[]): QuadKind {
	const pairs = parallelPairs(pts);
	if (pairs === 0) return 'trapezoide';
	if (pairs === 1) return 'trapecio';
	const right = angleKinds(pts).every((k) => k === 'recto');
	const equal = allSidesEqual(pts);
	return right && equal ? 'cuadrado' : right ? 'rectangulo' : equal ? 'rombo' : 'romboide';
}

/** Every quadrilateral name that is true of it: a square is also a rectangle and a rhombus. */
export function quadNames(pts: Pt[]): QuadKind[] {
	const q = quadOf(pts);
	return q === 'cuadrado' ? ['cuadrado', 'rectangulo', 'rombo'] : [q];
}

/**
 * True when the figure is clear to a child: sides long enough, no angle too thin, dents and
 * straight-looking corners clearly away from 180°, and equal things either equal or clearly not.
 */
export function isClearFigure(f: Figure): boolean {
	const { pts } = f;
	if (pts.some((p) => Math.abs(p[0]) > 95 || Math.abs(p[1]) > 95)) return false;
	if (!isSimple(pts)) return false;
	const l = sideLengths(pts);
	if (Math.min(...l) < 30) return false;
	const a = interiorAngles(pts);
	if (a.some((x) => x < 20 || x > 340 || Math.abs(x - 180) < 15)) return false;
	if (!allSidesEqual(pts) && Math.max(...l) / Math.min(...l) < 1.15) return false;
	if (!allAnglesEqual(pts) && Math.max(...a) - Math.min(...a) < 10) return false;
	if (pts.length === 3) {
		for (const [x, y] of [
			[l[0], l[1]],
			[l[1], l[2]],
			[l[0], l[2]]
		])
			if (!near(x, y, 0.01) && !(Math.max(x, y) / Math.min(x, y) >= 1.1)) return false;
		if (a.some((x) => !(Math.abs(x - 90) < 0.5 || (x >= 20 && x <= 76) || (x >= 110 && x <= 160)))) return false;
	}
	if (pts.length === 4) {
		for (const [i, j] of [
			[0, 2],
			[1, 3]
		]) {
			const d = sidesAngle(pts, i, j);
			if (d >= 0.5 && d < 8) return false;
		}
		if (a.some((x) => Math.abs(x - 90) >= 0.5 && Math.abs(x - 90) < 8)) return false;
	}
	return true;
}

// ——— Answers and mistakes ———

/** The answers a problem offers, in order. */
export function offered(p: PolygonsProblem): number[] {
	switch (p.type) {
		case 'name':
			return p.options;
		case 'count': {
			const n = sidesOf(p.fig);
			const start = Math.max(3, Math.min(n - 1, 6));
			return [start, start + 1, start + 2, start + 3];
		}
		case 'tri-sides':
			return TRI_SIDES.map((_, i) => i);
		case 'tri-angles':
			return TRI_ANGLES.map((_, i) => i);
		case 'quad':
			return p.options.map((k) => QUADS.indexOf(k));
		default:
			return [YES, NO];
	}
}

export function answerOf(p: PolygonsProblem): number {
	const pts = p.fig.pts;
	switch (p.type) {
		case 'polygon':
			return isPolygon(p.fig) ? YES : NO;
		case 'name':
		case 'count':
			return pts.length;
		case 'regular':
			return isRegular(pts) ? YES : NO;
		case 'tri-sides':
			return TRI_SIDES.indexOf(triSidesOf(pts));
		case 'tri-angles':
			return TRI_ANGLES.indexOf(triAnglesOf(pts));
		case 'quad':
			return QUADS.indexOf(quadOf(pts));
		case 'also':
			return quadNames(pts).includes(p.name) ? YES : NO;
	}
}

/** True for the expected answer, and for a quadrilateral name that is also true of the shape. */
export function isCorrectPolygons(p: PolygonsProblem, answer: number): boolean {
	if (p.type === 'quad') return quadNames(p.fig.pts).some((k) => QUADS.indexOf(k) === answer);
	return answer === answerOf(p);
}

export function diagnosePolygons(p: PolygonsProblem, answer: number): PolygonsMistake {
	if (isCorrectPolygons(p, answer)) return 'polygons:unknown';
	const pts = p.fig.pts;
	switch (p.type) {
		case 'polygon':
			if (answer === YES) return p.fig.open ? 'polygons:open' : p.fig.curved !== undefined ? 'polygons:curved' : 'polygons:unknown';
			return isConvex(pts) ? 'polygons:unknown' : 'polygons:dent';
		case 'name':
		case 'count':
			return isConvex(pts) ? 'polygons:miscount' : 'polygons:concave-count';
		case 'regular':
			if (answer === NO) return 'polygons:unknown';
			if (allSidesEqual(pts)) return 'polygons:regular-sides';
			if (allAnglesEqual(pts)) return 'polygons:regular-angles';
			return 'polygons:unknown';
		case 'tri-sides': {
			const said = TRI_SIDES[answer];
			const truth = triSidesOf(pts);
			return (said === 'equilatero' && truth === 'isosceles') || (said === 'isosceles' && truth === 'equilatero') ? 'polygons:equi-iso' : 'polygons:unknown';
		}
		case 'tri-angles':
			return TRI_ANGLES[answer] ? 'polygons:tri-angles' : 'polygons:unknown';
		case 'quad':
			if (QUADS[answer] === 'cuadrado') return 'polygons:not-square';
			return QUADS[answer] ? 'polygons:parallel' : 'polygons:unknown';
		case 'also':
			if (answer === NO && quadOf(pts) === 'cuadrado') return 'polygons:square-also';
			if (answer === YES && p.name === 'cuadrado') return 'polygons:not-square';
			return 'polygons:unknown';
	}
}

// ——— Generators ———

const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
const shuffle = <T>(r: () => number, xs: T[]): T[] =>
	xs
		.map((x) => [r(), x] as const)
		.sort((a, b) => a[0] - b[0])
		.map(([, x]) => x);

/** Turn the points, centre them, and scale them to fill the box (up to ±85). */
export function place(pts: Pt[], rot: number): Pt[] {
	const turned = pts.map((p) => rotate(p, rot));
	const xs = turned.map((p) => p[0]);
	const ys = turned.map((p) => p[1]);
	const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
	const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
	const k = 170 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
	return turned.map(([x, y]) => [(x - cx) * k, (y - cy) * k]);
}

/** A turn: often any, sometimes level, so level is not the clue. */
const turn = (r: () => number) => (r() < 0.25 ? pick(r, [0, 90, 180, 270]) : between(r, 0, 359));

const ring = (n: number, radii: number[], jitter: number[] = []): Pt[] =>
	Array.from({ length: n }, (_, i) => {
		const t = ((2 * Math.PI) / n) * (i + (jitter[i] ?? 0));
		return [radii[i] * Math.sin(t), -radii[i] * Math.cos(t)];
	});

/** Retry a figure maker until the figure is clear. */
function clear(r: () => number, make: () => Figure, ok: (f: Figure) => boolean = () => true): Figure {
	for (let i = 0; i < 500; i++) {
		const f = make();
		if (isClearFigure(f) && ok(f)) return f;
	}
	throw new Error('no clear figure');
}

export type PolyShape = 'regular' | 'irregular' | 'concave';

/** A polygon of n sides: regular, irregular and convex, or with a dent (n ≥ 4). */
export function randomPolygon(r: () => number, n: number, shape: PolyShape): Figure {
	return clear(
		r,
		() => {
			if (shape === 'regular') return { pts: place(ring(n, Array(n).fill(1)), turn(r)) };
			const radii = Array.from({ length: n }, () => between(r, 65, 100) / 100);
			const jitter = Array.from({ length: n }, () => (between(r, 0, 50) - 25) / 100);
			if (shape === 'concave') {
				// Push one vertex in past the line joining its neighbours, so it makes a dent.
				const i = between(r, 0, n - 1);
				const ring0 = ring(n, radii, jitter);
				const [a, b] = [ring0[(i + n - 1) % n], ring0[(i + 1) % n]];
				const t = ((2 * Math.PI) / n) * (i + jitter[i]);
				const reach = ((a[0] + b[0]) / 2) * Math.sin(t) - ((a[1] + b[1]) / 2) * Math.cos(t);
				radii[i] = reach - between(r, 25, 45) / 100;
			}
			return { pts: place(ring(n, radii, jitter), turn(r)) };
		},
		(f) => (shape === 'regular' ? isRegular(f.pts) : shape === 'concave' ? !isConvex(f.pts) : isConvex(f.pts) && !isRegular(f.pts))
	);
}

/** A triangle from its three angles (degrees), at a turn. */
export function triangleFrom(angles: [number, number, number], rot: number): Pt[] {
	const [a, b] = angles;
	const c = 180 - a - b;
	const side = Math.sin(b * DEG) / Math.sin(c * DEG);
	return place(
		[
			[0, 0],
			[1, 0],
			[side * Math.cos(a * DEG), -side * Math.sin(a * DEG)]
		],
		rot
	);
}

/** Angles for a triangle of the given classes, or null when the pair is impossible (an equilateral triangle is always acutángulo). */
function triAnglesFor(r: () => number, s: TriSides, a: TriAngles): [number, number, number] | null {
	if (s === 'equilatero') return a === 'acutangulo' ? [60, 60, 60] : null;
	if (s === 'isosceles') {
		const apex = a === 'rectangulo' ? 90 : a === 'obtusangulo' ? between(r, 110, 140) : r() < 0.6 ? between(r, 40, 50) : 70;
		const base = (180 - apex) / 2;
		const order = between(r, 0, 2);
		const t: [number, number, number] = [base, base, base];
		t[order] = apex;
		return t;
	}
	for (;;) {
		// Acute scalene triangles take their biggest angle at 72–76°, past G7's 20–70° agudo margin: with
		// every angle at most 70° the three sides differ by under 10%, too little to see as unequal.
		// 76° stays 14° from a right angle. isClearFigure allows agudo up to 76° in triangles for this.
		const big = a === 'rectangulo' ? 90 : a === 'obtusangulo' ? between(r, 110, 135) : between(r, 72, 76);
		const x = a === 'acutangulo' ? between(r, 38, 52) : between(r, 20, 160 - big);
		const y = 180 - big - x;
		if (Math.abs(x - y) < 10 || Math.abs(x - big) < 10 || Math.abs(y - big) < 10) continue;
		return shuffle(r, [big, x, y]) as [number, number, number];
	}
}

export function randomTriangle(r: () => number, s: TriSides, a: TriAngles): Figure {
	return clear(r, () => {
		const t = triAnglesFor(r, s, a) ?? triAnglesFor(r, s, 'acutangulo')!;
		return { pts: triangleFrom(t, turn(r)) };
	});
}

/** Every side and angle class pair a triangle can have. */
export const TRI_PAIRS: [TriSides, TriAngles][] = [
	['equilatero', 'acutangulo'],
	['isosceles', 'acutangulo'],
	['isosceles', 'rectangulo'],
	['isosceles', 'obtusangulo'],
	['escaleno', 'acutangulo'],
	['escaleno', 'rectangulo'],
	['escaleno', 'obtusangulo']
];

/** A quadrilateral of the kind, drawn in its own random proportions and turn. A trapezoide is sometimes a dart (concave). */
export function randomQuad(r: () => number, kind: QuadKind): Figure {
	return clear(
		r,
		() => {
			const w = between(r, 14, 20) / 10;
			const ang = pick(r, [between(r, 50, 70), between(r, 110, 130)]) * DEG;
			const slant = (k: number): Pt => [k * Math.cos(ang), -k * Math.sin(ang)];
			let pts: Pt[];
			switch (kind) {
				case 'cuadrado':
					pts = [
						[0, 0],
						[1, 0],
						[1, -1],
						[0, -1]
					];
					break;
				case 'rectangulo':
					pts = [
						[0, 0],
						[w, 0],
						[w, -1],
						[0, -1]
					];
					break;
				case 'rombo': {
					const s = slant(1);
					pts = [[0, 0], [1, 0], [1 + s[0], s[1]], s];
					break;
				}
				case 'romboide': {
					const s = slant(1);
					pts = [[0, 0], [w, 0], [w + s[0], s[1]], s];
					break;
				}
				case 'trapecio': {
					const top = between(r, 4, 7) / 10;
					const left = r() < 0.3 ? 0 : between(r, 5, 30) / 100;
					pts = [
						[0, 0],
						[1, 0],
						[left + top, -0.6],
						[left, -0.6]
					];
					break;
				}
				case 'trapezoide':
					pts =
						r() < 0.3
							? [
									[0, 0],
									[1, -between(r, 25, 45) / 100],
									[between(r, 30, 45) / 100, -between(r, 25, 40) / 100],
									[0.15, -1]
								]
							: [
									[0, 0],
									[1, between(r, -10, 15) / 100],
									[between(r, 70, 95) / 100, -between(r, 60, 90) / 100],
									[between(r, 5, 25) / 100, -between(r, 40, 70) / 100]
								];
					break;
			}
			const start = between(r, 0, 3);
			return { pts: place([...pts.slice(start), ...pts.slice(0, start)], turn(r)) };
		},
		(f) => quadOf(f.pts) === kind
	);
}

/** Not a polygon: a polygon left open, or with one side curved. */
export function randomNonPolygon(r: () => number, how: 'open' | 'curved'): Figure {
	const n = between(r, 3, 6);
	const base = randomPolygon(r, n, r() < 0.5 ? 'regular' : 'irregular');
	return how === 'open' ? { pts: base.pts, open: true } : { pts: base.pts, curved: between(r, 0, n - 1) };
}

export function generatePolygonQ(seed: number, kind?: 'open' | 'curved' | 'convex' | 'concave'): Extract<PolygonsProblem, { type: 'polygon' }> {
	const r = rng(seed);
	const k = kind ?? pick(r, ['open', 'curved', 'convex', 'concave'] as const);
	const fig =
		k === 'open' || k === 'curved'
			? randomNonPolygon(r, k)
			: k === 'concave'
				? randomPolygon(r, between(r, 4, 7), 'concave')
				: randomPolygon(r, between(r, 3, 8), r() < 0.5 ? 'regular' : 'irregular');
	return { type: 'polygon', fig };
}

const shapeFor = (r: () => number, n: number, concave: boolean): PolyShape => (concave && n >= 4 ? 'concave' : r() < 0.4 ? 'regular' : 'irregular');

export function generateName(seed: number, sides: readonly number[] = [3, 4, 5, 6, 7, 8], concave = false): Extract<PolygonsProblem, { type: 'name' }> {
	const r = rng(seed);
	const n = pick(r, sides);
	const fig = randomPolygon(r, n, shapeFor(r, n, concave));
	const others = shuffle(
		r,
		[n - 1, n + 1, n - 2, n + 2].filter((k) => k >= 3 && k <= 8)
	).slice(0, 2);
	return { type: 'name', fig, options: [n, ...others].sort((a, b) => a - b) };
}

export function generateCount(
	seed: number,
	what?: CountWhat,
	concave = false,
	sides: readonly number[] = [4, 5, 6, 7, 8]
): Extract<PolygonsProblem, { type: 'count' }> {
	const r = rng(seed);
	const n = pick(r, sides);
	return { type: 'count', fig: randomPolygon(r, n, shapeFor(r, n, concave)), what: what ?? pick(r, ['lados', 'vertices', 'angulos'] as const) };
}

/** Regular or not. `trap` shows a shape with equal sides but unequal angles (a rhombus), or equal angles but unequal sides (a rectangle). */
export function generateRegular(seed: number, mode: 'regular' | 'trap' | 'any' = 'any'): Extract<PolygonsProblem, { type: 'regular' }> {
	const r = rng(seed);
	const m = mode === 'any' ? pick(r, ['regular', 'trap', 'irregular'] as const) : mode;
	if (m === 'regular') return { type: 'regular', fig: randomPolygon(r, between(r, 3, 8), 'regular') };
	if (m === 'trap') return { type: 'regular', fig: randomQuad(r, pick(r, ['rombo', 'rectangulo'] as const)) };
	const n = between(r, 3, 7);
	return { type: 'regular', fig: randomPolygon(r, n, n > 3 && r() < 0.3 ? 'concave' : 'irregular') };
}

export function generateTriSides(seed: number, s?: TriSides): Extract<PolygonsProblem, { type: 'tri-sides' }> {
	const r = rng(seed);
	const pairs = TRI_PAIRS.filter(([x]) => !s || x === s);
	const [ts, ta] = pick(r, pairs);
	return { type: 'tri-sides', fig: randomTriangle(r, ts, ta) };
}

export function generateTriAngles(seed: number, a?: TriAngles): Extract<PolygonsProblem, { type: 'tri-angles' }> {
	const r = rng(seed);
	const pairs = TRI_PAIRS.filter(([, x]) => !a || x === a);
	const [ts, ta] = pick(r, pairs);
	return { type: 'tri-angles', fig: randomTriangle(r, ts, ta) };
}

/** Wrong options that look alike: never a name that is also true of the shape. */
const QUAD_LOOKALIKES: Record<QuadKind, QuadKind[]> = {
	cuadrado: ['romboide', 'trapecio'],
	rectangulo: ['cuadrado', 'romboide'],
	rombo: ['cuadrado', 'romboide'],
	romboide: ['rombo', 'rectangulo', 'trapecio'],
	trapecio: ['romboide', 'trapezoide'],
	trapezoide: ['trapecio', 'romboide']
};

export function generateQuad(seed: number, kinds: readonly QuadKind[] = QUADS): Extract<PolygonsProblem, { type: 'quad' }> {
	const r = rng(seed);
	const kind = pick(r, kinds);
	const fig = randomQuad(r, kind);
	const wrong = shuffle(r, QUAD_LOOKALIKES[kind]).slice(0, 2);
	return { type: 'quad', fig, options: QUADS.filter((k) => k === kind || wrong.includes(k)) };
}

/** Is this quadrilateral also a …? A square asked about rectángulo or rombo, or a rectangle or rhombus asked about cuadrado. */
export function generateAlso(seed: number, pair?: [QuadKind, QuadKind]): Extract<PolygonsProblem, { type: 'also' }> {
	const r = rng(seed);
	const [kind, name] =
		pair ??
		pick(r, [
			['cuadrado', 'rectangulo'],
			['cuadrado', 'rombo'],
			['cuadrado', 'rectangulo'],
			['rectangulo', 'cuadrado'],
			['rombo', 'cuadrado']
		] as [QuadKind, QuadKind][]);
	return { type: 'also', fig: randomQuad(r, kind), name };
}
