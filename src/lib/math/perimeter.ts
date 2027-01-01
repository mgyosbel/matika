import { between, rng } from './random';

/**
 * Perímetro (G6). Every shape is a closed polygon with straight sides along the squares of a grid,
 * its vertices in whole units, drawn clockwise (y grows downwards) from the top-left corner. Every
 * length, the perimeter and the cells a grid shape covers are computed from those vertices, never
 * stored beside them. On squared paper the perimeter is the number of unit edges on the outline.
 *
 * Squares are added side by side (5 + 5 + 5 + 5): multiplication (X2) is not a Prerequisite of G6.
 */

export type Pt = [number, number];
export type LengthUnit = 'cm' | 'm';
export const UNITS: readonly LengthUnit[] = ['cm', 'm'];

export const STORIES = ['valla', 'marco', 'cinta'] as const;
export type Story = (typeof STORIES)[number];
/** A garden fence is in metres; a picture frame and a ribbon round a card in centimetres. */
export const STORY_UNIT: Record<Story, LengthUnit> = { valla: 'm', marco: 'cm', cinta: 'cm' };

export type PerimeterProblem =
	/** Labelled sides: walk all the way round, adding each side. */
	| { type: 'walk'; pts: Pt[]; unit: LengthUnit }
	/** A rectangle with a ruler along two sides: measure, then add all four. Always cm. */
	| { type: 'ruler'; pts: Pt[] }
	/** A shape on squared paper, no labels: count the unit edges round it. Each square is 1 cm. */
	| { type: 'grid'; pts: Pt[] }
	/** A square with one side labelled: all four sides are equal. */
	| { type: 'equal'; side: number; unit: LengthUnit }
	/** The perimeter is given and side `hide` is unknown. */
	| { type: 'missing'; pts: Pt[]; unit: LengthUnit; hide: number }
	/** A story (fence, frame, ribbon) round a rectangle; answered by choosing a length with its unit. */
	| { type: 'word'; story: Story; pts: Pt[]; unit: LengthUnit };

export const PERIMETER_MISTAKES = [
	'perimeter:area',
	'perimeter:corners',
	'perimeter:mixed-units',
	'perimeter:half',
	'perimeter:one-side',
	'perimeter:side-missed',
	'perimeter:side-twice',
	'perimeter:missing-sum',
	'perimeter:missing-total',
	'perimeter:unknown',
	'perimeter:half-and-mixed-units'
] as const;
export type PerimeterMistake = (typeof PERIMETER_MISTAKES)[number];

/** When a wrong answer matches more than one mistake, the first here wins. */
export const PRECEDENCE = PERIMETER_MISTAKES.filter((m) => m !== 'perimeter:unknown');

// ——— Shapes ———

export const rect = (w: number, h: number): Pt[] => [
	[0, 0],
	[w, 0],
	[w, h],
	[0, h]
];

/** A w × h rectangle with a bw × bh bite out of its top-right corner. */
export const lShape = (w: number, h: number, bw: number, bh: number): Pt[] => [
	[0, 0],
	[w - bw, 0],
	[w - bw, bh],
	[w, bh],
	[w, h],
	[0, h]
];

/** Each side's length, from vertex i to vertex i + 1. */
export const sides = (pts: Pt[]): number[] =>
	pts.map((a, i) => {
		const b = pts[(i + 1) % pts.length];
		return Math.hypot(b[0] - a[0], b[1] - a[1]);
	});

export const perimeter = (pts: Pt[]) => sides(pts).reduce((a, b) => a + b, 0);

/** Even-odd test of a point against the polygon. */
function inside(pts: Pt[], x: number, y: number): boolean {
	let c = false;
	for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
		const [xi, yi] = pts[i];
		const [xj, yj] = pts[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
	}
	return c;
}

const bounds = (pts: Pt[]) => ({
	w: Math.max(...pts.map((p) => p[0])),
	h: Math.max(...pts.map((p) => p[1]))
});

/** The unit squares the shape covers, by their top-left corners. */
export function cellsOf(pts: Pt[]): Pt[] {
	const { w, h } = bounds(pts);
	const out: Pt[] = [];
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(pts, x + 0.5, y + 0.5)) out.push([x, y]);
	return out;
}

const cellSet = (pts: Pt[]) => new Set(cellsOf(pts).map(([x, y]) => `${x},${y}`));

/** The unit edges between a square of the shape and a square outside it. */
export function unitEdges(pts: Pt[]): number {
	const s = cellSet(pts);
	let n = 0;
	for (const c of s) {
		const [x, y] = c.split(',').map(Number);
		for (const [dx, dy] of [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1]
		])
			if (!s.has(`${x + dx},${y + dy}`)) n++;
	}
	return n;
}

/** The squares outside the shape that touch it at a side or a corner: counting round the outside. */
export function ringOf(pts: Pt[]): number {
	const s = cellSet(pts);
	const { w, h } = bounds(pts);
	let n = 0;
	for (let y = -1; y <= h; y++)
		for (let x = -1; x <= w; x++) {
			if (s.has(`${x},${y}`)) continue;
			let touch = false;
			for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (s.has(`${x + dx},${y + dy}`)) touch = true;
			if (touch) n++;
		}
	return n;
}

/** The shape a problem draws. */
export const shapeOf = (p: PerimeterProblem): Pt[] => (p.type === 'equal' ? rect(p.side, p.side) : p.pts);

export const unitOf = (p: PerimeterProblem): LengthUnit => (p.type === 'ruler' || p.type === 'grid' ? 'cm' : p.unit);

// ——— Answers and mistakes ———

/** A word problem's answer: a length with its unit, as one number. */
export const wordValue = (n: number, u: LengthUnit) => 2 * n + UNITS.indexOf(u);
export const wordOf = (v: number): { n: number; unit: LengthUnit } => ({ n: Math.floor(v / 2), unit: UNITS[v % 2] });

export const isRect = (pts: Pt[]) => pts.length === 4;

export const isSquare = (pts: Pt[]) => {
	const s = sides(pts);
	return s.length === 4 && s.every((x) => x === s[0]);
};

/** Deterministic positive seed from a shape's vertices, so distinct shapes get distinct wobbles. */
export function shapeSeed(pts: Pt[]): number {
	let h = 2166136261;
	for (const [x, y] of pts) {
		h = Math.imul(h ^ x, 16777619);
		h = Math.imul(h ^ y, 16777619);
	}
	return h >>> 0 || 1;
}

export function answerOf(p: PerimeterProblem): number {
	const pts = shapeOf(p);
	const total = perimeter(pts);
	if (p.type === 'missing') return sides(pts)[p.hide];
	if (p.type === 'word') return wordValue(total, p.unit);
	return total;
}

export const isCorrectPerimeter = (p: PerimeterProblem, answer: number) => answer === answerOf(p);

/** Half the way round a rectangle: one long side and one short side. */
const halfOf = (pts: Pt[]) => sides(pts)[0] + sides(pts)[1];

/** The 4 options of a word problem, the same set every time: the perimeter and half of it, in cm and in m. */
export function offered(p: PerimeterProblem): number[] {
	if (p.type !== 'word') return [];
	const ns = [halfOf(p.pts), perimeter(p.pts)];
	return ns.flatMap((n) => UNITS.map((u) => wordValue(n, u)));
}

function matchesOf(p: PerimeterProblem, n: number): Partial<Record<PerimeterMistake, boolean>> {
	const pts = shapeOf(p);
	const ls = sides(pts);
	const total = perimeter(pts);
	if (p.type === 'missing') {
		const others = total - ls[p.hide];
		return { 'perimeter:missing-sum': n === others, 'perimeter:missing-total': n === total };
	}
	return {
		'perimeter:area': p.type === 'grid' && n === cellsOf(pts).length,
		'perimeter:corners': p.type === 'grid' && n === ringOf(pts),
		'perimeter:half': isRect(pts) && n === halfOf(pts),
		'perimeter:one-side': ls.includes(n),
		'perimeter:side-missed': ls.some((l) => n === total - l),
		'perimeter:side-twice': ls.some((l) => n === total + l)
	};
}

export function diagnosePerimeter(p: PerimeterProblem, answer: number): PerimeterMistake {
	if (isCorrectPerimeter(p, answer)) return 'perimeter:unknown';
	let n = answer;
	if (p.type === 'word') {
		const w = wordOf(answer);
		if (w.n === perimeter(p.pts)) return 'perimeter:mixed-units';
		if (w.unit !== p.unit && w.n === halfOf(p.pts)) return 'perimeter:half-and-mixed-units';
		n = w.n;
	}
	const m = matchesOf(p, n);
	return PRECEDENCE.find((k) => m[k]) ?? 'perimeter:unknown';
}

// ——— Generators ———

const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

function randomRect(r: () => number, maxW = 9, maxH = 6): Pt[] {
	const w = between(r, 3, maxW);
	let h = between(r, 2, maxH);
	if (h === w && r() < 0.6) h = Math.max(2, h - 1);
	return rect(w, h);
}

/** An L: every side at least 2 long, so each side's label has room. */
function randomL(r: () => number, maxW = 9, maxH = 6): Pt[] {
	const w = between(r, 5, maxW);
	const h = between(r, 4, maxH);
	return lShape(w, h, between(r, 2, w - 2), between(r, 2, h - 2));
}

const unitPick = (r: () => number) => pick(r, UNITS);

export function generateWalk(seed: number, l?: boolean): Extract<PerimeterProblem, { type: 'walk' }> {
	const r = rng(seed);
	const isL = l ?? r() < 0.4;
	return { type: 'walk', pts: isL ? randomL(r) : randomRect(r), unit: unitPick(r) };
}

export function generateRuler(seed: number): Extract<PerimeterProblem, { type: 'ruler' }> {
	const r = rng(seed);
	return { type: 'ruler', pts: randomRect(r, 9, 5) };
}

/** On squared paper; never a shape whose squares inside happen to number its perimeter. */
export function generateGrid(seed: number, l?: boolean): Extract<PerimeterProblem, { type: 'grid' }> {
	for (let s = seed; ; s += 1000) {
		const r = rng(s);
		const isL = l ?? r() < 0.5;
		const pts = isL ? randomL(r, 8, 5) : randomRect(r, 8, 5);
		if (cellsOf(pts).length !== perimeter(pts)) return { type: 'grid', pts };
	}
}

export function generateEqual(seed: number): Extract<PerimeterProblem, { type: 'equal' }> {
	const r = rng(seed);
	return { type: 'equal', side: between(r, 2, 12), unit: unitPick(r) };
}

export function generateMissing(seed: number, l?: boolean): Extract<PerimeterProblem, { type: 'missing' }> {
	const r = rng(seed);
	const isL = l ?? r() < 0.5;
	const pts = isL ? randomL(r) : randomRect(r);
	return { type: 'missing', pts, unit: unitPick(r), hide: between(r, 0, pts.length - 1) };
}

export function generateWord(seed: number, story?: Story): Extract<PerimeterProblem, { type: 'word' }> {
	const r = rng(seed);
	const s = story ?? pick(r, STORIES);
	const w = between(r, 3, 15);
	const h = between(r, 2, Math.min(w, 30 - w));
	return { type: 'word', story: s, pts: rect(w, h), unit: STORY_UNIT[s] };
}
