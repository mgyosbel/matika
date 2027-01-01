import { between, rng } from './random';

/**
 * Lines (G4): straight, curved and poligonal lines, open and closed; pairs of lines that are
 * parallel, perpendicular or secant (crossing, or meeting if extended, without a square corner),
 * in pictures, in the sides of shapes and in everyday things. Pictures live in a 200×200 box
 * centred on 0 (every coordinate within ±100).
 */

/** Kinds of line, in a fixed order: the index is the answer. */
export const LINE_KINDS = ['recta', 'curva', 'poligonal'] as const;
export type LineKind = (typeof LINE_KINDS)[number];

export const CLOSURES = ['abierta', 'cerrada'] as const;
export type Closure = (typeof CLOSURES)[number];

/**
 * How two lines are, in a fixed order: the index is the answer. `secantes` here means crossing (or
 * meeting if extended) without a square corner, so perpendicular lines are never also `secantes`;
 * the UI offers it as "ni paralelas ni perpendiculares".
 */
export const RELATIONS = ['paralelas', 'perpendiculares', 'secantes'] as const;
export type Relation = (typeof RELATIONS)[number];

export type Pt = [number, number];
/** A drawn segment: x1, y1, x2, y2. */
export type Seg = [number, number, number, number];
/** Two drawn segments and how the lines they lie on are. */
export type Pair = { a: Seg; b: Seg; rel: Relation };

/** One drawn line: its kind, whether it is closed (never for a straight line), its turn in degrees, its corners or bends, and how far it bends. */
export type LineDraw = { kind: LineKind; closed: boolean; rot: number; n: number; amp: number };

/** A shape whose sides are compared (G2's shapes, drawn here at any turn). */
export const SIDE_SHAPES = ['rectangulo', 'cuadrado', 'rombo'] as const;
export type SideShape = { kind: (typeof SIDE_SHAPES)[number]; rot: number };

/** Everyday things (in Spain) with a pair of lines to look at; `masc` for masculine nouns (los raíles, las franjas). Their pictures are in icons.ts. */
export const LINE_OBJECTS = {
	vias: { name: 'las vías del tren', parts: 'los dos raíles', masc: true, rel: 'paralelas' },
	cebra: { name: 'un paso de cebra', parts: 'las franjas blancas', masc: false, rel: 'paralelas' },
	escalera: { name: 'una escalera de mano', parts: 'los peldaños', masc: true, rel: 'paralelas' },
	libro: { name: 'la esquina de un libro', parts: 'los dos bordes de la esquina', masc: true, rel: 'perpendiculares' },
	tijeras: { name: 'unas tijeras abiertas', parts: 'las dos hojas', masc: false, rel: 'secantes' }
} as const satisfies Record<string, { name: string; parts: string; masc: boolean; rel: Relation }>;
export type LineObjectId = keyof typeof LINE_OBJECTS;
export const LINE_OBJECT_IDS = Object.keys(LINE_OBJECTS) as LineObjectId[];

export type LinesProblem =
	/** Is this line straight, curved or poligonal? Answered with the LINE_KINDS index. */
	| { type: 'kind'; line: LineDraw }
	/** Is it open or closed? Answered with the CLOSURES index. */
	| { type: 'closure'; line: LineDraw }
	/** How are these two lines? Answered with the RELATIONS index. `grid` draws them on squared paper. */
	| { type: 'pair'; pair: Pair; grid?: boolean }
	/** How are the two marked sides of this shape? Answered with the RELATIONS index. */
	| { type: 'shape'; shape: SideShape; sides: [number, number] }
	/** How are these parts of an everyday thing? Answered with the RELATIONS index. */
	| { type: 'object'; object: LineObjectId }
	/** Which pair is `target`? Answered with its position. */
	| { type: 'pick'; pairs: Pair[]; target: Relation }
	/**
	 * Paper: copy a level or upright line and a dot on squared paper, draw through the dot a line parallel
	 * to it, and say how many squares apart the two lines are. Answered with that number (`gap`).
	 */
	| { type: 'draw'; line: Seg; dot: Pt; gap: number };

export const LINES_MISTAKES = [
	'lines:vertical',
	'lines:crossing',
	'lines:short-segments',
	'lines:parallel',
	'lines:kind',
	'lines:closed',
	'lines:gap',
	'lines:unknown'
] as const;
export type LinesMistake = (typeof LINES_MISTAKES)[number];

// ——— Geometry ———

const DEG = Math.PI / 180;
const rotate = ([x, y]: Pt, deg: number): Pt => [x * Math.cos(deg * DEG) - y * Math.sin(deg * DEG), x * Math.sin(deg * DEG) + y * Math.cos(deg * DEG)];
const ends = (s: Seg): [Pt, Pt] => [
	[s[0], s[1]],
	[s[2], s[3]]
];

/** The angle between the lines two segments lie on, from 0 to 90 degrees. */
export function angleBetween(a: Seg, b: Seg): number {
	const da = Math.atan2(a[3] - a[1], a[2] - a[0]);
	const db = Math.atan2(b[3] - b[1], b[2] - b[0]);
	const d = ((((da - db) / DEG) % 180) + 180) % 180;
	return Math.min(d, 180 - d);
}

/** How the lines two segments lie on are: parallel, perpendicular (within half a degree) or neither. */
export function relationOf(a: Seg, b: Seg): Relation {
	const t = angleBetween(a, b);
	if (t < 1e-6) return 'paralelas';
	if (Math.abs(t - 90) < 0.5) return 'perpendiculares';
	return 'secantes';
}

/** Where the (endless) lines meet, or null for parallel lines. */
export function meetPoint(a: Seg, b: Seg): Pt | null {
	const [x1, y1, x2, y2] = a;
	const [x3, y3, x4, y4] = b;
	const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
	if (Math.abs(den) < 1e-9) return null;
	const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
	return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
}

const param = (s: Seg, p: Pt) => {
	const dx = s[2] - s[0];
	const dy = s[3] - s[1];
	return ((p[0] - s[0]) * dx + (p[1] - s[1]) * dy) / (dx * dx + dy * dy);
};

/** True when the drawn segments touch or cross. */
export function segmentsMeet(a: Seg, b: Seg): boolean {
	const p = meetPoint(a, b);
	if (!p) return false;
	const eps = 1e-6;
	return [param(a, p), param(b, p)].every((t) => t >= -eps && t <= 1 + eps);
}

function pointToSeg(p: Pt, s: Seg): number {
	const t = Math.max(0, Math.min(1, param(s, p)));
	return Math.hypot(p[0] - (s[0] + t * (s[2] - s[0])), p[1] - (s[1] + t * (s[3] - s[1])));
}

/** The shortest distance between the drawn segments; 0 when they meet. */
export function segmentGap(a: Seg, b: Seg): number {
	if (segmentsMeet(a, b)) return 0;
	return Math.min(...ends(a).map((p) => pointToSeg(p, b)), ...ends(b).map((p) => pointToSeg(p, a)));
}

/** True when a segment is level or upright. */
export const isUpright = (s: Seg) => {
	const t = angleBetween(s, [0, 0, 1, 0]);
	return t < 0.5 || t > 89.5;
};

/** True when the drawn pair is clear: no near-parallel or near-square secants, parallels well apart, secants that only meet when extended still clearly apart and meeting inside the picture. */
export function isClear(p: Pair): boolean {
	const inBox = (q: Pt) => Math.abs(q[0]) <= 100 && Math.abs(q[1]) <= 100;
	if (![...ends(p.a), ...ends(p.b)].every(inBox)) return false;
	if (relationOf(p.a, p.b) !== p.rel) return false;
	if (p.rel === 'paralelas') return segmentGap(p.a, p.b) >= 30;
	if (p.rel === 'perpendiculares') return segmentsMeet(p.a, p.b);
	const t = angleBetween(p.a, p.b);
	if (t < 20 || t > 70) return false;
	return segmentsMeet(p.a, p.b) || (segmentGap(p.a, p.b) >= 15 && inBox(meetPoint(p.a, p.b)!));
}

/** Centres the segments (and any extra points that must show) in the picture, shrinking them to fit. */
function fit(segs: Seg[], extra: Pt[] = []): Seg[] {
	const pts = [...segs.flatMap(ends), ...extra];
	const xs = pts.map((q) => q[0]);
	const ys = pts.map((q) => q[1]);
	const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
	const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
	const k = Math.min(1, 180 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)));
	return segs.map((s) => [(s[0] - cx) * k, (s[1] - cy) * k, (s[2] - cx) * k, (s[3] - cy) * k]);
}

const along = (deg: number, from: number, to: number): Seg => {
	const [x1, y1] = rotate([from, 0], deg);
	const [x2, y2] = rotate([to, 0], deg);
	return [x1, y1, x2, y2];
};
const shift = (s: Seg, [dx, dy]: Pt): Seg => [s[0] + dx, s[1] + dy, s[2] + dx, s[3] + dy];
const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

/** A turn for a picture: often any angle, sometimes level or upright (so upright is not the clue). */
const turn = (r: () => number) => (r() < 0.12 ? pick(r, [0, 90]) : between(r, 0, 179));

function buildPair(r: () => number, rel: Relation): Pair {
	const th = turn(r);
	if (rel === 'paralelas') {
		const d = between(r, 40, 70);
		const off = between(r, -25, 25);
		const l1 = between(r, 110, 160);
		const l2 = between(r, 90, 160);
		const a = shift(along(th, -l1 / 2, l1 / 2), rotate([0, -d / 2], th));
		const b = shift(along(th, off - l2 / 2, off + l2 / 2), rotate([0, d / 2], th));
		const [fa, fb] = fit([a, b]);
		return { a: fa, b: fb, rel };
	}
	const phi = rel === 'perpendiculares' ? 90 : (r() < 0.5 ? 1 : -1) * between(r, 30, 60);
	const style = rel === 'secantes' && r() < 0.5 ? 'apart' : pick(r, ['cross', 'tee', 'corner'] as const);
	let a: Seg;
	let b: Seg;
	if (style === 'apart') {
		// Two segments heading away from where their lines meet, which stays in the picture.
		const t0 = between(r, 45, 60);
		const t1 = between(r, 45, 60);
		a = along(th, t0, t0 + between(r, 50, 70));
		b = along(th + phi, t1, t1 + between(r, 50, 70));
		const [fa, fb] = fit([a, b], [[0, 0]]);
		return { a: fa, b: fb, rel };
	}
	if (style === 'cross') {
		a = along(th, -between(r, 40, 80), between(r, 40, 80));
		b = along(th + phi, -between(r, 40, 80), between(r, 40, 80));
	} else if (style === 'tee') {
		a = along(th, -between(r, 50, 70), between(r, 50, 70));
		b = along(th + phi, 0, between(r, 70, 100));
	} else {
		a = along(th, 0, between(r, 90, 130));
		b = along(th + phi, 0, between(r, 90, 130));
	}
	const [fa, fb] = r() < 0.5 ? fit([a, b]) : fit([b, a]);
	return { a: fa, b: fb, rel };
}

/** A clear pair of segments in a random orientation, whose lines are `rel`. */
export function randomPair(r: () => number, rel: Relation): Pair {
	for (let i = 0; i < 100; i++) {
		const p = buildPair(r, rel);
		if (isClear(p)) return p;
	}
	return FALLBACK[rel];
}

const FALLBACK: Record<Relation, Pair> = {
	paralelas: { a: [-70, -50, 50, 30], b: [-50, 10, 70, 90], rel: 'paralelas' },
	perpendiculares: { a: [-60, -60, 60, 60], b: [-60, 60, 60, -60], rel: 'perpendiculares' },
	secantes: { a: [-80, 60, 80, -60], b: [-80, -20, 80, 20], rel: 'secantes' }
};

/** Directions along squared paper: level, upright, diagonal and steeper. */
const GRID_DIRS: Pt[] = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1],
	[2, 1],
	[1, 2],
	[2, -1],
	[1, -2]
];
const CELL = 20;
/** Secant grid directions are at least this far (in degrees) from parallel and from perpendicular, so (1,0) and (2,1), 26.6° apart, are never used. */
export const GRID_SECANT_MIN = 30;

/** A clear pair drawn along squared paper: every end is on a corner of the squares. */
export function randomGridPair(r: () => number, rel: Relation): Pair {
	const node = () => CELL * between(r, -4, 4);
	for (let i = 0; i < 500; i++) {
		const d1 = pick(r, GRID_DIRS);
		const d2: Pt = rel === 'paralelas' ? d1 : rel === 'perpendiculares' ? [-d1[1], d1[0]] : pick(r, GRID_DIRS);
		if (rel === 'secantes') {
			const t = angleBetween([0, 0, ...d1], [0, 0, ...d2]);
			if (t < GRID_SECANT_MIN || t > 90 - GRID_SECANT_MIN) continue;
		}
		const len = (d: Pt) => between(r, 2, Math.floor(8 / Math.max(Math.abs(d[0]), Math.abs(d[1]))));
		const k1 = len(d1);
		const k2 = len(d2);
		const s1: Pt = [node(), node()];
		const a: Seg = [s1[0], s1[1], s1[0] + d1[0] * CELL * k1, s1[1] + d1[1] * CELL * k1];
		let s2: Pt;
		if (rel === 'paralelas' || r() < 0.4) s2 = [node(), node()];
		else {
			const m = between(r, 0, k1);
			const j = between(r, 0, k2);
			s2 = [s1[0] + d1[0] * CELL * m - d2[0] * CELL * j, s1[1] + d1[1] * CELL * m - d2[1] * CELL * j];
		}
		const b: Seg = [s2[0], s2[1], s2[0] + d2[0] * CELL * k2, s2[1] + d2[1] * CELL * k2];
		const p: Pair = { a, b, rel };
		const onPaper = [...a, ...b].every((c) => Math.abs(c) <= 80);
		if (onPaper && isClear(p)) return p;
	}
	return {
		paralelas: { a: [-60, -40, 20, 40], b: [-20, -60, 60, 20], rel },
		perpendiculares: { a: [-60, 40, 20, -40], b: [-40, -20, 20, 40], rel },
		secantes: { a: [-80, 40, 80, 40], b: [-60, -60, 20, 20], rel }
	}[rel] as Pair;
}

// ——— Lines and shapes ———

/** A line's points before its turn: a straight line has 2, a curve's are smoothed, a poligonal line's are its corners. */
function basePoints(d: LineDraw): Pt[] {
	if (d.kind === 'recta')
		return [
			[-80, 0],
			[80, 0]
		];
	if (d.closed)
		return Array.from({ length: d.n }, (_, i) => {
			const a = (2 * Math.PI * i) / d.n;
			const rad = 70 - (d.amp / 4) * (1 + Math.sin(i * 2.3 + d.n));
			return [rad * Math.cos(a), rad * Math.sin(a)] as Pt;
		});
	return Array.from({ length: d.n + 1 }, (_, i) => [-80 + (160 * i) / d.n, (i % 2 ? 1 : -1) * d.amp * (i === 0 || i === d.n ? 0.5 : 1)] as Pt);
}

export const linePoints = (d: LineDraw): Pt[] => basePoints(d).map((p) => rotate(p, d.rot));

const f = (n: number) => Math.round(n * 10) / 10;

/** SVG path data for a line: corners joined straight, or a smooth curve through the points. */
export function linePath(d: LineDraw): string {
	const pts = linePoints(d);
	if (d.kind !== 'curva') return `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')}${d.closed ? ' Z' : ''}`;
	const n = pts.length;
	const at = (i: number) => (d.closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
	let out = `M${f(pts[0][0])} ${f(pts[0][1])}`;
	for (let i = 0; i < (d.closed ? n : n - 1); i++) {
		const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
		const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
		const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
		out += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
	}
	return out;
}

/** A shape's corners, in order: side i joins corner i to corner i + 1. */
export function sidesOf(s: SideShape): Pt[] {
	const base: Pt[] =
		s.kind === 'rectangulo'
			? [
					[-75, -45],
					[75, -45],
					[75, 45],
					[-75, 45]
				]
			: s.kind === 'cuadrado'
				? [
						[-55, -55],
						[55, -55],
						[55, 55],
						[-55, 55]
					]
				: [
						[-86.6, 0],
						[0, -50],
						[86.6, 0],
						[0, 50]
					];
	return base.map((p) => rotate(p, s.rot));
}

export const sideSeg = (s: SideShape, i: number): Seg => {
	const pts = sidesOf(s);
	const [p, q] = [pts[i % 4], pts[(i + 1) % 4]];
	return [p[0], p[1], q[0], q[1]];
};

// ——— Answers and mistakes ———

/** How the lines in a relation problem truly are. */
export function relationIn(p: Extract<LinesProblem, { type: 'pair' | 'shape' | 'object' }>): Relation {
	if (p.type === 'pair') return p.pair.rel;
	if (p.type === 'object') return LINE_OBJECTS[p.object].rel;
	return relationOf(sideSeg(p.shape, p.sides[0]), sideSeg(p.shape, p.sides[1]));
}

export function answerOf(p: LinesProblem): number {
	switch (p.type) {
		case 'kind':
			return LINE_KINDS.indexOf(p.line.kind);
		case 'closure':
			return p.line.closed ? 1 : 0;
		case 'pick':
			return p.pairs.findIndex((q) => q.rel === p.target);
		case 'draw':
			return p.gap;
		default:
			return RELATIONS.indexOf(relationIn(p));
	}
}

export const isCorrectLines = (p: LinesProblem, answer: number) => answer === answerOf(p);

export function diagnoseLines(p: LinesProblem, answer: number): LinesMistake {
	if (isCorrectLines(p, answer)) return 'lines:unknown';
	if (p.type === 'kind') return 'lines:kind';
	if (p.type === 'closure') return 'lines:closed';
	if (p.type === 'draw') return 'lines:gap';
	if (p.type === 'pick') {
		const picked = p.pairs[answer];
		if (!picked) return 'lines:unknown';
		if (p.target === 'perpendiculares' && picked.rel === 'secantes') return segmentsMeet(picked.a, picked.b) ? 'lines:crossing' : 'lines:unknown';
		if (p.target === 'paralelas' && picked.rel === 'secantes' && !segmentsMeet(picked.a, picked.b)) return 'lines:short-segments';
		return 'lines:unknown';
	}
	const said = RELATIONS[answer];
	const truth = relationIn(p);
	if (!said) return 'lines:unknown';
	if (truth === 'perpendiculares') return said === 'secantes' ? 'lines:vertical' : 'lines:unknown';
	if (truth === 'paralelas') return 'lines:parallel';
	// truth: secantes
	if (said === 'perpendiculares') {
		const upright =
			p.type === 'pair'
				? isUpright(p.pair.a) || isUpright(p.pair.b)
				: p.type === 'shape' && (isUpright(sideSeg(p.shape, p.sides[0])) || isUpright(sideSeg(p.shape, p.sides[1])));
		return upright ? 'lines:vertical' : 'lines:crossing';
	}
	return p.type === 'pair' && !segmentsMeet(p.pair.a, p.pair.b) ? 'lines:short-segments' : 'lines:unknown';
}

// ——— Generators ———

export function randomLine(r: () => number, kind: LineKind, closed = false): LineDraw {
	const rot = between(r, 0, 179);
	if (kind === 'recta') return { kind, closed: false, rot, n: 1, amp: 0 };
	if (closed) return { kind, closed, rot, n: kind === 'curva' ? between(r, 5, 7) : between(r, 3, 6), amp: between(r, 10, 30) };
	return { kind, closed, rot, n: kind === 'curva' ? between(r, 2, 4) : between(r, 3, 5), amp: between(r, 25, 45) };
}

export function generateKind(seed: number, kinds: readonly LineKind[] = LINE_KINDS): Extract<LinesProblem, { type: 'kind' }> {
	const r = rng(seed);
	const kind = pick(r, kinds);
	return { type: 'kind', line: randomLine(r, kind, kind !== 'recta' && r() < 0.3) };
}

export function generateClosure(seed: number): Extract<LinesProblem, { type: 'closure' }> {
	const r = rng(seed);
	return { type: 'closure', line: randomLine(r, pick(r, ['curva', 'poligonal'] as const), r() < 0.5) };
}

export function generatePair(seed: number, rel?: Relation, rels: readonly Relation[] = RELATIONS): Extract<LinesProblem, { type: 'pair' }> {
	const r = rng(seed);
	return { type: 'pair', pair: randomPair(r, rel ?? pick(r, rels)) };
}

export function generateGridPair(seed: number, rel?: Relation): Extract<LinesProblem, { type: 'pair' }> {
	const r = rng(seed);
	return { type: 'pair', pair: randomGridPair(r, rel ?? pick(r, RELATIONS)), grid: true };
}

export function generateShape(seed: number): Extract<LinesProblem, { type: 'shape' }> {
	const r = rng(seed);
	const shape: SideShape = { kind: pick(r, SIDE_SHAPES), rot: between(r, 0, 179) };
	const i = between(r, 0, 3);
	return { type: 'shape', shape, sides: [i, (i + (r() < 0.5 ? 1 : 2)) % 4] };
}

export function generateObject(seed: number, ids: readonly LineObjectId[] = LINE_OBJECT_IDS): Extract<LinesProblem, { type: 'object' }> {
	return { type: 'object', object: pick(rng(seed), ids) };
}

/** Three pairs, one of each relation, in a random order; the question asks for one of them. */
export function generatePick(seed: number, target?: Relation): Extract<LinesProblem, { type: 'pick' }> {
	const r = rng(seed);
	const t = target ?? pick(r, RELATIONS);
	const rels = [...RELATIONS].sort(() => r() - 0.5);
	return { type: 'pick', target: t, pairs: rels.map((rel) => randomPair(r, rel)) };
}

/** The answers offered for a Paper drawing Step: the gap and its neighbours, from 1 square up. */
export const drawOptions = (p: Extract<LinesProblem, { type: 'draw' }>) => [p.gap - 1, p.gap, p.gap + 1].filter((n) => n >= 1);

/** A level or upright line on squared paper and a dot 2 to 4 squares away from it, on a corner of the squares. */
export function generateDraw(seed: number): Extract<LinesProblem, { type: 'draw' }> {
	const r = rng(seed);
	const gap = between(r, 2, 4);
	const len = between(r, 4, 7);
	const along = CELL * between(r, -4, 4 - len);
	const across = CELL * between(r, -4, 4 - gap);
	const at = CELL * between(r, -4, 4);
	const below = r() < 0.5;
	const [from, other] = below ? [across, across + CELL * gap] : [across + CELL * gap, across];
	const upright = r() < 0.5;
	const line: Seg = upright ? [from, along, from, along + CELL * len] : [along, from, along + CELL * len, from];
	const dot: Pt = upright ? [other, at] : [at, other];
	return { type: 'draw', line, dot, gap };
}

// ——— Clues drawn on pictures ———

const unitVec = (x: number, y: number): Pt => {
	const l = Math.hypot(x, y) || 1;
	return [x / l, y / l];
};

/** From p, the direction to the farther end of s. */
function away(p: Pt, s: Seg): Pt {
	const d1 = Math.hypot(s[0] - p[0], s[1] - p[1]);
	const d2 = Math.hypot(s[2] - p[0], s[3] - p[1]);
	return d1 > d2 ? unitVec(s[0] - p[0], s[1] - p[1]) : unitVec(s[2] - p[0], s[3] - p[1]);
}

/** The square-corner mark at p between directions u and v, as its three points. */
export const cornerMark = (p: Pt, u: Pt, v: Pt, k = 16): Pt[] => [
	[p[0] + k * u[0], p[1] + k * u[1]],
	[p[0] + k * (u[0] + v[0]), p[1] + k * (u[1] + v[1])],
	[p[0] + k * v[0], p[1] + k * v[1]]
];

/**
 * What decides a pair, as segments to draw: two ties of equal length across parallels (where both
 * segments are), the square-corner mark of perpendiculars, or the extensions of secants that only meet
 * further on (none when they already cross).
 */
export function pairClue(p: Pair): { ties: Seg[]; corner: Pt[] | null; extensions: Seg[] } {
	const { a, b, rel } = p;
	if (rel === 'paralelas') {
		const u = unitVec(a[2] - a[0], a[3] - a[1]);
		const proj = (x: number, y: number) => (x - a[0]) * u[0] + (y - a[1]) * u[1];
		const sa = [0, proj(a[2], a[3])].sort((x, y) => x - y);
		const sb = [proj(b[0], b[1]), proj(b[2], b[3])].sort((x, y) => x - y);
		const lo = Math.max(sa[0], sb[0]);
		const hi = Math.min(sa[1], sb[1]);
		const n: Pt = [-u[1], u[0]];
		const dist = (b[0] - a[0]) * n[0] + (b[1] - a[1]) * n[1];
		const ties = [lo + (hi - lo) * 0.2, lo + (hi - lo) * 0.8].map((s): Seg => {
			const q: Pt = [a[0] + u[0] * s, a[1] + u[1] * s];
			return [q[0], q[1], q[0] + n[0] * dist, q[1] + n[1] * dist];
		});
		return { ties, corner: null, extensions: [] };
	}
	const m = meetPoint(a, b)!;
	if (rel === 'perpendiculares') return { ties: [], corner: cornerMark(m, away(m, a), away(m, b)), extensions: [] };
	if (segmentsMeet(a, b)) return { ties: [], corner: null, extensions: [] };
	const near = (s: Seg): Pt => (Math.hypot(s[0] - m[0], s[1] - m[1]) < Math.hypot(s[2] - m[0], s[3] - m[1]) ? [s[0], s[1]] : [s[2], s[3]]);
	return { ties: [], corner: null, extensions: [a, b].map((s) => [...near(s), ...m] as Seg) };
}

/** A shape's square corners (none for a rhombus), one mark per corner. */
export function shapeCorners(s: SideShape): Pt[][] {
	if (s.kind === 'rombo') return [];
	const pts = sidesOf(s);
	return pts.map((p, i) => {
		const next = pts[(i + 1) % 4];
		const prev = pts[(i + 3) % 4];
		return cornerMark(p, unitVec(next[0] - p[0], next[1] - p[1]), unitVec(prev[0] - p[0], prev[1] - p[1]), 14);
	});
}
