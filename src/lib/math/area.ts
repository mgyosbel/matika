import { between, pick, rng } from './random';

/**
 * Área (G11). Grid shapes are closed simple polygons with vertices on integer grid points (y grows
 * downwards). Shapes with diagonal cuts only use 45° diagonals so every cut unit square splits
 * cleanly corner-to-corner into two equal halves. Labelled rectangles, squares and triangles
 * compute area directly from their dimensions; triangles are taught as half of their enclosing
 * rectangle: (base × altura) : 2.
 */

export type Pt = [number, number];
export type AreaUnit = 'cm' | 'm';
export const AREA_UNITS: readonly AreaUnit[] = ['cm', 'm'];

export const AREA_STORIES = ['cesped', 'alfombra', 'cartulina', 'pegatina'] as const;
export type AreaStory = (typeof AREA_STORIES)[number];
/** Gardens and rooms are measured in m²; card stock and stickers in cm². */
export const AREA_STORY_UNIT: Record<AreaStory, AreaUnit> = {
	cesped: 'm',
	alfombra: 'm',
	cartulina: 'cm',
	pegatina: 'cm'
};

export type HalfCorner = 'tl' | 'tr' | 'br' | 'bl';
export type HalfCell = { x: number; y: number; corner: HalfCorner };

export type AreaProblem =
	/** A shape on squared paper (rect, square, L-shape, or clean 45° half-square shape). Each square is 1 cm² or 1 m². */
	| { type: 'grid'; pts: Pt[]; unit: AreaUnit }
	/** A labelled rectangle: base × altura. */
	| { type: 'rectangle'; base: number; height: number; unit: AreaUnit }
	/** A labelled square (one side shown): lado × lado. */
	| { type: 'square'; side: number; unit: AreaUnit }
	/** A triangle inside its dashed enclosing rectangle: (base × altura) : 2. */
	| { type: 'triangle'; base: number; height: number; unit: AreaUnit; style: 'right' | 'iso' }
	/** A story asking for interior surface area, choosing between 4 options with cm² / m². */
	| { type: 'word'; story: AreaStory; base: number; height: number; unit: AreaUnit };

export const AREA_MISTAKES = [
	'area:wrong-unit',
	'area:forgot-half',
	'area:used-perimeter',
	'area:added-sides',
	'area:counted-half-as-full',
	'area:off-by-one',
	'area:unknown'
] as const;
export type AreaMistake = (typeof AREA_MISTAKES)[number];

/** Precedence when a wrong answer matches more than one mistake. */
export const PRECEDENCE = AREA_MISTAKES.filter((m) => m !== 'area:unknown');

// ——— Units & formatting ———

const NB = '\u00a0';

/** Written unit symbol with superscript for visual UI: «cm²» or «m²». */
export const unitLabel = (u: AreaUnit): string => `${u}²`;

/** Written area with non-breaking space and superscript for visual UI: «12 cm²», «1 m²». */
export const areaText = (n: number, u: AreaUnit): string => `${n}${NB}${u}²`;

/** Written length with non-breaking space for visual UI: «5 cm», «1 m». */
export const lengthText = (n: number, u: AreaUnit): string => `${n}${NB}${u}`;

/** Spoken unit phrase for TTS and accessible labels (never contains superscript). */
export const sayUnit = (u: AreaUnit, singular = false): string => {
	const name = u === 'cm' ? (singular ? 'centímetro' : 'centímetros') : singular ? 'metro' : 'metros';
	return `${name} ${singular ? 'cuadrado' : 'cuadrados'}`;
};

/** Spoken area phrase for TTS and accessible labels (never contains superscript). */
export const sayArea = (n: number, u: AreaUnit): string => `${n} ${sayUnit(u, n === 1)}`;

// ——— Shapes & geometry ———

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

/** A right triangle anchored at the bottom-left (0, h). Use w === h (even) for clean 45° half squares. */
export const rightTri = (w: number, h: number): Pt[] => [
	[0, 0],
	[w, h],
	[0, h]
];

/** A w × h rectangle with a k × k 45° triangular corner clipped from the top-right. */
export const cutCorner = (w: number, h: number, k: number): Pt[] => [
	[0, 0],
	[w - k, 0],
	[w, k],
	[w, h],
	[0, h]
];

/** Exact area via the shoelace formula. */
export function areaOf(pts: Pt[]): number {
	const sum = pts.reduce((acc, a, i) => {
		const b = pts[(i + 1) % pts.length];
		return acc + a[0] * b[1] - b[0] * a[1];
	}, 0);
	return Math.abs(sum) / 2;
}

/** True when every edge of the polygon is horizontal or vertical. */
export function isAxisAligned(pts: Pt[]): boolean {
	return pts.every((a, i) => {
		const b = pts[(i + 1) % pts.length];
		return a[0] === b[0] || a[1] === b[1];
	});
}

/** Sum of polygon side lengths. */
export function perimeterOf(pts: Pt[]): number {
	return pts.reduce((acc, a, i) => {
		const b = pts[(i + 1) % pts.length];
		return acc + Math.hypot(b[0] - a[0], b[1] - a[1]);
	}, 0);
}

/** Bounding width and height assuming non-negative grid vertices. */
export function boundsOf(pts: Pt[]): { w: number; h: number } {
	return {
		w: Math.max(...pts.map((p) => p[0])),
		h: Math.max(...pts.map((p) => p[1]))
	};
}

/** Even-odd point-in-polygon test. */
function inside(pts: Pt[], x: number, y: number): boolean {
	let c = false;
	for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
		const [xi, yi] = pts[i];
		const [xj, yj] = pts[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
	}
	return c;
}

/** Splits a grid polygon into full unit squares and exact diagonal corner-to-corner half squares. */
export function classifyCells(pts: Pt[]): { full: Pt[]; half: HalfCell[] } {
	const { w, h } = boundsOf(pts);
	const full: Pt[] = [];
	const half: HalfCell[] = [];
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) {
			const n = inside(pts, x + 0.5, y + 0.25);
			const e = inside(pts, x + 0.75, y + 0.5);
			const s = inside(pts, x + 0.5, y + 0.75);
			const ww = inside(pts, x + 0.25, y + 0.5);
			const count = Number(n) + Number(e) + Number(s) + Number(ww);
			if (count === 4) {
				full.push([x, y]);
			} else if (count === 2) {
				if (n && ww) half.push({ x, y, corner: 'tl' });
				else if (n && e) half.push({ x, y, corner: 'tr' });
				else if (s && e) half.push({ x, y, corner: 'br' });
				else if (s && ww) half.push({ x, y, corner: 'bl' });
			}
		}
	}
	return { full, half };
}

/** The vertices of a half-square triangle inside its unit cell [x, y] → [x+1, y+1]. */
export function halfTrianglePts(cell: HalfCell): [Pt, Pt, Pt] {
	const { x, y, corner } = cell;
	switch (corner) {
		case 'tl':
			return [
				[x, y],
				[x + 1, y],
				[x, y + 1]
			];
		case 'tr':
			return [
				[x, y],
				[x + 1, y],
				[x + 1, y + 1]
			];
		case 'br':
			return [
				[x + 1, y],
				[x + 1, y + 1],
				[x, y + 1]
			];
		case 'bl':
			return [
				[x, y],
				[x + 1, y + 1],
				[x, y + 1]
			];
	}
}

/** The triangle vertices for a `triangle` problem inside its enclosing rectangle (base × height). */
export function trianglePts(base: number, height: number, style: 'right' | 'iso'): [Pt, Pt, Pt] {
	if (style === 'right')
		return [
			[0, 0],
			[base, height],
			[0, height]
		];
	return [
		[base / 2, 0],
		[base, height],
		[0, height]
	];
}

// ——— Answers, options and diagnosis ———

/** Word problems pack numeric area + unit index into one integer (same scheme as G6). */
export const wordValue = (n: number, u: AreaUnit): number => 2 * n + AREA_UNITS.indexOf(u);
export const wordOf = (v: number): { n: number; unit: AreaUnit } => ({ n: Math.floor(v / 2), unit: AREA_UNITS[v % 2] });

export function numericArea(p: AreaProblem): number {
	switch (p.type) {
		case 'grid':
			return areaOf(p.pts);
		case 'rectangle':
		case 'word':
			return p.base * p.height;
		case 'square':
			return p.side * p.side;
		case 'triangle':
			return (p.base * p.height) / 2;
	}
}

export function answerOf(p: AreaProblem): number {
	const a = numericArea(p);
	return p.type === 'word' ? wordValue(a, p.unit) : a;
}

export const isCorrectArea = (p: AreaProblem, answer: number): boolean => answer === answerOf(p);

/** The 4 distinct options of a word problem: right area (right unit), wrong unit, perimeter, added sides. */
export function offered(p: AreaProblem): number[] {
	if (p.type !== 'word') return [];
	const area = p.base * p.height;
	const otherUnit: AreaUnit = p.unit === 'm' ? 'cm' : 'm';
	const perim = 2 * (p.base + p.height);
	const sum = p.base + p.height;
	return [wordValue(sum, p.unit), wordValue(perim, p.unit), wordValue(area, p.unit), wordValue(area, otherUnit)].sort((a, b) => a - b);
}

export function diagnoseArea(p: AreaProblem, answer: number): AreaMistake {
	if (isCorrectArea(p, answer)) return 'area:unknown';
	let n = answer;
	if (p.type === 'word') {
		const w = wordOf(answer);
		if (w.n === p.base * p.height && w.unit !== p.unit) return 'area:wrong-unit';
		n = w.n;
	}
	const target = numericArea(p);

	const forgotHalf =
		(p.type === 'triangle' && n === p.base * p.height) || (p.type === 'grid' && p.pts.length === 3 && n === boundsOf(p.pts).w * boundsOf(p.pts).h);

	const usedPerimeter =
		(p.type === 'grid' && isAxisAligned(p.pts) && n === perimeterOf(p.pts)) ||
		((p.type === 'rectangle' || p.type === 'triangle' || p.type === 'word') && n === 2 * (p.base + p.height)) ||
		(p.type === 'square' && n === 4 * p.side);

	const addedSides =
		((p.type === 'rectangle' || p.type === 'triangle' || p.type === 'word') && n === p.base + p.height) || (p.type === 'square' && n === p.side + p.side);

	const countedHalfAsFull = (() => {
		if (p.type !== 'grid') return false;
		const { full, half } = classifyCells(p.pts);
		return half.length > 0 && n === full.length + half.length;
	})();

	const offByOne = Math.abs(n - target) === 1;

	const matches: Partial<Record<AreaMistake, boolean>> = {
		'area:forgot-half': forgotHalf,
		'area:used-perimeter': usedPerimeter,
		'area:added-sides': addedSides,
		'area:counted-half-as-full': countedHalfAsFull,
		'area:off-by-one': offByOne
	};

	return PRECEDENCE.find((k) => matches[k]) ?? 'area:unknown';
}

// ——— Generators ———

const unitPick = (r: () => number): AreaUnit => pick(r, AREA_UNITS);

/** Full-square grid shape (rectangle, square, or L-shape) where area ≠ perimeter. */
export function generateGrid(seed: number, l?: boolean): Extract<AreaProblem, { type: 'grid' }> {
	for (let s = seed; ; s += 1000) {
		const r = rng(s);
		const isL = l ?? r() < 0.45;
		const pts = isL
			? (() => {
					const w = between(r, 4, 7);
					const h = between(r, 4, 5);
					return lShape(w, h, between(r, 1, w - 2), between(r, 1, h - 2));
				})()
			: (() => {
					const w = between(r, 2, 7);
					const h = between(r, 2, 5);
					return rect(w, h);
				})();
		if (areaOf(pts) !== perimeterOf(pts)) return { type: 'grid', pts, unit: 'cm' };
	}
}

/** Grid shape containing clean 45° diagonal half squares (even count → whole-number area). */
export function generateHalfGrid(seed: number): Extract<AreaProblem, { type: 'grid' }> {
	const r = rng(seed);
	if (r() < 0.5) {
		const k = pick(r, [2, 4, 6]);
		return { type: 'grid', pts: rightTri(k, k), unit: 'cm' };
	}
	const w = between(r, 4, 7);
	const h = between(r, 3, 5);
	const k = h >= 4 && w >= 5 && r() < 0.5 ? 4 : 2;
	return { type: 'grid', pts: cutCorner(w, h, k), unit: 'cm' };
}

/** Labelled rectangle; avoids area = perimeter and area = base + height, includes X7 2-digit × 1-digit. */
export function generateRectangle(seed: number, large = false): Extract<AreaProblem, { type: 'rectangle' }> {
	for (let s = seed; ; s += 1000) {
		const r = rng(s);
		const base = large ? between(r, 11, 24) : between(r, 3, 12);
		const height = large ? between(r, 3, 8) : between(r, 2, 9);
		const a = base * height;
		if (base !== height && a !== 2 * (base + height) && a !== base + height && a <= 200) {
			return { type: 'rectangle', base, height, unit: unitPick(r) };
		}
	}
}

/** Labelled square; excludes sides 2 and 4 so area never coincides with perimeter or side + side. */
const SQUARE_SIDES = [3, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export function generateSquare(seed: number): Extract<AreaProblem, { type: 'square' }> {
	const r = rng(seed);
	return { type: 'square', side: pick(r, SQUARE_SIDES), unit: unitPick(r) };
}

/** Triangle inside its dashed enclosing rectangle; product base × height is always even. */
export function generateTriangle(seed: number, style?: 'right' | 'iso'): Extract<AreaProblem, { type: 'triangle' }> {
	for (let s = seed; ; s += 1000) {
		const r = rng(s);
		const st = style ?? (r() < 0.5 ? 'right' : 'iso');
		const base = st === 'iso' ? pick(r, [4, 6, 8, 10, 12]) : between(r, 3, 10);
		const height = between(r, 3, 9);
		if ((base * height) % 2 !== 0) continue;
		const a = (base * height) / 2;
		if (a !== 2 * (base + height) && a !== base + height) {
			return { type: 'triangle', base, height, unit: unitPick(r), style: st };
		}
	}
}

/** Story asking for interior surface area with cm² vs m² choice; all 4 options strictly distinct. */
export function generateWord(seed: number, story?: AreaStory): Extract<AreaProblem, { type: 'word' }> {
	for (let s = seed; ; s += 1000) {
		const r = rng(s);
		const st = story ?? pick(r, AREA_STORIES);
		const base = between(r, 4, 12);
		const height = between(r, 3, 9);
		const a = base * height;
		if (a !== 2 * (base + height) && a !== base + height) {
			return { type: 'word', story: st, base, height, unit: AREA_STORY_UNIT[st] };
		}
	}
}
