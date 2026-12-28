import { ICONS, type IconPart } from '$lib/widgets/icons';
import { between, rng } from './random';

/**
 * Symmetry and translations (G5). Lines of symmetry are found by geometry: a line is one when
 * reflecting every corner across it lands on a corner again. Slides on squared paper move every
 * cell by the same number of squares. Shapes live in a 200×200 box centred on 0; squared paper is
 * a small GRID of cells, a set of cells being a bit mask (bit row × cols + col).
 */

export type Pt = [number, number];
/** A cell of squared paper: column, row (row 0 at the top). */
export type Cell = [number, number];

export const GRID = { cols: 6, rows: 4 } as const;

/** The flat shapes whose lines of symmetry are asked about. */
export const FIG_SHAPES = ['cuadrado', 'rectangulo', 'equilatero', 'isosceles', 'rombo', 'paralelogramo'] as const;
export type FigShape = (typeof FIG_SHAPES)[number];

/** UI name with its article («el cuadrado»), and the plain name. */
export const FIG_NAME: Record<FigShape, { the: string; name: string }> = {
	cuadrado: { the: 'el cuadrado', name: 'cuadrado' },
	rectangulo: { the: 'el rectángulo', name: 'rectángulo' },
	equilatero: { the: 'el triángulo de lados iguales', name: 'triángulo de lados iguales' },
	isosceles: { the: 'el triángulo de dos lados iguales', name: 'triángulo de dos lados iguales' },
	rombo: { the: 'el rombo', name: 'rombo' },
	paralelogramo: { the: 'el romboide', name: 'romboide' }
};

/** Everyday pictures folded along their upright middle (icons.ts); the letters F and L are not symmetric. */
export const FOLD_ICONS = ['mariposa', 'hoja', 'cara', 'letra-a', 'letra-f', 'letra-l'] as const;
export type FoldIcon = (typeof FOLD_ICONS)[number];
export const ICON_NAME: Record<FoldIcon, string> = {
	mariposa: 'una mariposa',
	hoja: 'una hoja',
	cara: 'una cara',
	'letra-a': 'la letra A',
	'letra-f': 'la letra F',
	'letra-l': 'la letra L'
};

export type Figure = { kind: 'shape'; id: FigShape } | { kind: 'icon'; id: FoldIcon };

/** What happened to the figure in a pick option. */
export type Motion = 'slide' | 'turn' | 'flip';

export type SymmetryProblem =
	/** Is the dashed line a line of symmetry? Answered 0 (sí) or 1 (no). `axis` is its angle in degrees; icons use 90 (upright) or 0 (level), through their middle. */
	| { type: 'fold'; figure: Figure; axis: number }
	/** How many lines of symmetry does this shape have? Answered with the number. */
	| { type: 'count'; shape: FigShape }
	/** Tap the cells right of the line that complete the symmetric figure. Answered with their mask. */
	| { type: 'complete'; half: number }
	/** Paper: copy the half and draw the other half; how many squares does the whole figure have? */
	| { type: 'draw'; half: number }
	/** Slide the figure dx squares right (negative: left) and dy up (negative: down); tap where it lands. Answered with that mask. */
	| { type: 'slide'; cells: Cell[]; dx: number; dy: number }
	/** In which picture was the figure slid, without turning or flipping it? Answered with its position. */
	| { type: 'pick'; cells: Cell[]; dx: number; dy: number; options: Motion[] };

export const SYMMETRY_MISTAKES = [
	'symmetry:diagonal',
	'symmetry:halves-differ',
	'symmetry:missed-axis',
	'symmetry:count',
	'symmetry:copied',
	'symmetry:off-by-column',
	'symmetry:cells',
	'symmetry:half-only',
	'symmetry:wrong-way',
	'symmetry:turned',
	'symmetry:flipped',
	'symmetry:miscount',
	'symmetry:unknown'
] as const;
export type SymmetryMistake = (typeof SYMMETRY_MISTAKES)[number];

// ——— Shapes and their lines of symmetry ———

const POLYGONS: Record<FigShape, Pt[]> = {
	cuadrado: [
		[-60, -60],
		[60, -60],
		[60, 60],
		[-60, 60]
	],
	rectangulo: [
		[-80, -45],
		[80, -45],
		[80, 45],
		[-80, 45]
	],
	equilatero: [
		[0, -86.6],
		[75, 43.3],
		[-75, 43.3]
	],
	isosceles: [
		[0, -86],
		[48, 54],
		[-48, 54]
	],
	rombo: [
		[0, -88],
		[52, 0],
		[0, 88],
		[-52, 0]
	],
	paralelogramo: [
		[-40, -45],
		[85, -45],
		[40, 45],
		[-85, 45]
	]
};

export const polygonOf = (s: FigShape): Pt[] => POLYGONS[s];

/** The centre of a shape: the average of its corners. */
export function centreOf(s: FigShape): Pt {
	const p = POLYGONS[s];
	return [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
}

const DEG = Math.PI / 180;
const norm = (deg: number) => Math.round((((deg % 180) + 180) % 180) * 100) / 100 % 180;

/** Reflects p across the line through c at `deg` degrees. */
export function reflect(p: Pt, c: Pt, deg: number): Pt {
	const [ux, uy] = [Math.cos(deg * DEG), Math.sin(deg * DEG)];
	const [dx, dy] = [p[0] - c[0], p[1] - c[1]];
	const t = dx * ux + dy * uy;
	return [c[0] + 2 * t * ux - dx, c[1] + 2 * t * uy - dy];
}

const near = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5;

/** The lines worth trying: through the centre and a corner, or the centre and the middle of a side. A polygon's lines of symmetry are always among them. */
export function candidateAxes(s: FigShape): number[] {
	const p = POLYGONS[s];
	const c = centreOf(s);
	const through = [...p, ...p.map((q, i) => [(q[0] + p[(i + 1) % p.length][0]) / 2, (q[1] + p[(i + 1) % p.length][1]) / 2] as Pt)];
	const out: number[] = [];
	for (const q of through) {
		const a = norm(Math.atan2(q[1] - c[1], q[0] - c[0]) / DEG);
		if (!out.some((b) => Math.abs(b - a) < 0.1 || Math.abs(Math.abs(b - a) - 180) < 0.1)) out.push(a);
	}
	return out;
}

/** True when folding the shape along the line through its centre at `deg` lays one half exactly on the other. */
export function isAxis(s: FigShape, deg: number): boolean {
	const p = POLYGONS[s];
	const c = centreOf(s);
	return p.every((q) => p.some((r) => near(reflect(q, c, deg), r)));
}

export const symmetryAxes = (s: FigShape) => candidateAxes(s).filter((a) => isAxis(s, a));

/** True when the line at `deg` through the centre goes through a corner (a diagonal, for a four-sided shape). */
export function throughCorner(s: FigShape, deg: number): boolean {
	const c = centreOf(s);
	return POLYGONS[s].some((q) => {
		const a = Math.atan2(q[1] - c[1], q[0] - c[0]) / DEG;
		return Math.abs(norm(a) - norm(deg)) < 0.1;
	});
}

/** True when a fold is a diagonal of the rectangle or the romboide, the lines often taken for lines of symmetry. */
export const isDiagonalFold = (p: Extract<SymmetryProblem, { type: 'fold' }>) =>
	p.figure.kind === 'shape' && (p.figure.id === 'rectangulo' || p.figure.id === 'paralelogramo') && throughCorner(p.figure.id, p.axis);

// ——— Everyday pictures ———

/** Every point of a part's path data (absolute M, L, C and Z commands only). */
function pointsOf(d: string): Pt[] {
	if (/[a-y]/.test(d.replace(/Z/g, ''))) throw new Error(`relative path in a symmetry icon: ${d}`);
	const nums = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
	const out: Pt[] = [];
	for (let i = 0; i + 1 < nums.length; i += 2) out.push([nums[i], nums[i + 1]]);
	return out;
}

const key = (pts: Pt[]) => [...new Set(pts.map(([x, y]) => `${Math.round(x * 10)},${Math.round(y * 10)}`))].sort().join(' ');

/** True when the drawing, as drawn in its 100×100 box, is the same reflected across its upright (v) or level (h) middle: each part lands on a part with the same fill. */
export function iconIsSymmetric(parts: IconPart[], dir: 'v' | 'h'): boolean {
	const flip = ([x, y]: Pt): Pt => (dir === 'v' ? [100 - x, y] : [x, 100 - y]);
	return parts.every((part) => {
		const mirrored = key(pointsOf(part.d).map(flip));
		return parts.some((q) => q.fill === part.fill && !!q.solid === !!part.solid && key(pointsOf(q.d)) === mirrored);
	});
}

// ——— Squared paper ———

export const maskOf = (cells: Cell[]) => cells.reduce((m, [c, r]) => m | (1 << (r * GRID.cols + c)), 0);

export function cellsOf(mask: number): Cell[] {
	const out: Cell[] = [];
	for (let i = 0; i < GRID.cols * GRID.rows; i++) if (mask & (1 << i)) out.push([i % GRID.cols, Math.floor(i / GRID.cols)]);
	return out;
}

export const inGrid = ([c, r]: Cell) => c >= 0 && c < GRID.cols && r >= 0 && r < GRID.rows;

/** Each cell reflected across the upright line down the middle of the grid. */
export const mirrorMask = (mask: number) => maskOf(cellsOf(mask).map(([c, r]) => [GRID.cols - 1 - c, r] as Cell));

/** Every cell moved by dc columns and dr rows. */
export const moveCells = (cells: Cell[], dc: number, dr: number): Cell[] => cells.map(([c, r]) => [c + dc, r + dr]);

/** Where the cells land when slid dx squares right and dy up, or null when they leave the grid. */
export function slideMask(cells: Cell[], dx: number, dy: number): number | null {
	const moved = moveCells(cells, dx, -dy);
	return moved.every(inGrid) ? maskOf(moved) : null;
}

/** The cells moved so their top-left corner is at 0, 0, in a fixed order. */
export function normalCells(cells: Cell[]): Cell[] {
	const c0 = Math.min(...cells.map((c) => c[0]));
	const r0 = Math.min(...cells.map((c) => c[1]));
	return cells.map(([c, r]) => [c - c0, r - r0] as Cell).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

/** True when both are the same figure the same way round, wherever they are. */
export const sameCells = (a: Cell[], b: Cell[]) => a.length === b.length && JSON.stringify(normalCells(a)) === JSON.stringify(normalCells(b));

/** The figure turned a quarter turn. */
export const turnCells = (cells: Cell[]) => normalCells(cells.map(([c, r]) => [-r, c] as Cell));
/** The figure flipped over, as in a mirror. */
export const flipCells = (cells: Cell[]) => normalCells(cells.map(([c, r]) => [-c, r] as Cell));

/** The figure turned a quarter, half and three-quarter turn. */
const turnsOf = (cells: Cell[]) => {
	const out: Cell[][] = [];
	let k = turnCells(cells);
	for (let i = 0; i < 3; i++) {
		out.push(k);
		k = turnCells(k);
	}
	return out;
};
/** The figure flipped over, then turned any way. */
const flipsOf = (cells: Cell[]) => [flipCells(cells), ...turnsOf(flipCells(cells))];

/** The figure as a pick option shows it: placed where the slide puts its top-left corner. */
export function motionCells(p: Extract<SymmetryProblem, { type: 'pick' }>, m: Motion): Cell[] {
	const base = normalCells(p.cells);
	const shaped = m === 'slide' ? base : m === 'turn' ? turnCells(base) : flipCells(base);
	const c0 = Math.min(...p.cells.map((c) => c[0])) + p.dx;
	const r0 = Math.min(...p.cells.map((c) => c[1])) - p.dy;
	return moveCells(shaped, c0, r0);
}

/** «3 cuadros a la derecha y 2 hacia arriba». */
export function moveWords(dx: number, dy: number): string {
	const n = (k: number) => `${Math.abs(k)} ${Math.abs(k) === 1 ? 'cuadro' : 'cuadros'}`;
	const parts = [dx ? `${n(dx)} a la ${dx > 0 ? 'derecha' : 'izquierda'}` : '', dy ? `${n(dy)} hacia ${dy > 0 ? 'arriba' : 'abajo'}` : ''].filter(Boolean);
	return parts.join(' y ');
}

// ——— Answers and mistakes ———

/** True when a fold line truly is a line of symmetry of the figure as drawn. */
export function foldIsAxis(p: Extract<SymmetryProblem, { type: 'fold' }>): boolean {
	return p.figure.kind === 'shape' ? isAxis(p.figure.id, p.axis) : iconIsSymmetric(ICONS[p.figure.id], p.axis === 90 ? 'v' : 'h');
}

export function answerOf(p: SymmetryProblem): number {
	switch (p.type) {
		case 'fold':
			return foldIsAxis(p) ? 0 : 1;
		case 'count':
			return symmetryAxes(p.shape).length;
		case 'complete':
			return mirrorMask(p.half);
		case 'draw':
			return 2 * cellsOf(p.half).length;
		case 'slide':
			return slideMask(p.cells, p.dx, p.dy)!;
		case 'pick':
			return p.options.indexOf('slide');
	}
}

export const isCorrectSymmetry = (p: SymmetryProblem, answer: number) => answer === answerOf(p);

/** The answers offered for a Paper drawing Step: the half, the whole, and the whole plus two. */
export const completeOptions = (p: Extract<SymmetryProblem, { type: 'draw' }>) => {
	const n = cellsOf(p.half).length;
	return [n, 2 * n, 2 * n + 2];
};

export const COUNT_OPTIONS = [0, 1, 2, 3, 4];

export function diagnoseSymmetry(p: SymmetryProblem, answer: number): SymmetryMistake {
	if (isCorrectSymmetry(p, answer)) return 'symmetry:unknown';
	switch (p.type) {
		case 'fold':
			if (answer === 1) return 'symmetry:missed-axis';
			return isDiagonalFold(p)
				? 'symmetry:diagonal'
				: 'symmetry:halves-differ';
		case 'count':
			return (p.shape === 'rectangulo' && answer === 4) || (p.shape === 'paralelogramo' && answer === 2) ? 'symmetry:diagonal' : 'symmetry:count';
		case 'complete': {
			if (answer === maskOf(moveCells(cellsOf(p.half), GRID.cols / 2, 0))) return 'symmetry:copied';
			const want = cellsOf(answerOf(p));
			for (const d of [-1, 1]) {
				const off = moveCells(want, d, 0);
				if (off.every(([c, r]) => inGrid([c, r]) && c >= GRID.cols / 2) && maskOf(off) === answer) return 'symmetry:off-by-column';
			}
			return 'symmetry:cells';
		}
		case 'draw':
			return answer === cellsOf(p.half).length ? 'symmetry:half-only' : 'symmetry:cells';
		case 'slide': {
			const ways = [
				[-p.dx, p.dy],
				[p.dx, -p.dy],
				[-p.dx, -p.dy]
			].filter(([x, y]) => x !== p.dx || y !== p.dy);
			if (ways.some(([x, y]) => slideMask(p.cells, x, y) === answer)) return 'symmetry:wrong-way';
			const got = cellsOf(answer);
			if (got.length === p.cells.length) {
				if (sameCells(got, p.cells)) return 'symmetry:miscount';
				if (turnsOf(p.cells).some((w) => sameCells(w, got))) return 'symmetry:turned';
				if (flipsOf(p.cells).some((w) => sameCells(w, got))) return 'symmetry:flipped';
			}
			return 'symmetry:cells';
		}
		case 'pick':
			return p.options[answer] === 'turn' ? 'symmetry:turned' : p.options[answer] === 'flip' ? 'symmetry:flipped' : 'symmetry:unknown';
	}
}

// ——— Generators ———

const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
/** A generator for a seed, hashed first: rng's draws for neighbouring seeds follow each other closely. */
const mixed = (seed: number) => {
	let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
	h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
	return rng((h ^ (h >>> 16)) >>> 0);
};

export function generateFold(seed: number, figures: 'shape' | 'icon' | 'any' = 'any'): Extract<SymmetryProblem, { type: 'fold' }> {
	const r = mixed(seed);
	const kind = figures === 'any' ? (r() < 0.45 ? 'icon' : 'shape') : figures;
	if (kind === 'icon') return { type: 'fold', figure: { kind: 'icon', id: pick(r, FOLD_ICONS) }, axis: r() < 0.75 ? 90 : 0 };
	const id = pick(r, FIG_SHAPES);
	return { type: 'fold', figure: { kind: 'shape', id }, axis: pick(r, candidateAxes(id)) };
}

export function generateCount(seed: number, shapes: readonly FigShape[] = FIG_SHAPES): Extract<SymmetryProblem, { type: 'count' }> {
	return { type: 'count', shape: pick(mixed(seed), shapes) };
}

/** A joined-up figure of 3 to 5 cells left of the middle line that a plain copy would not complete. */
function randomHalf(r: () => number): number {
	const half = GRID.cols / 2;
	for (let i = 0; i < 200; i++) {
		const n = between(r, 3, 5);
		const cells: Cell[] = [[between(r, 0, half - 1), between(r, 0, GRID.rows - 1)]];
		while (cells.length < n) {
			const [c, rr] = pick(r, cells);
			const [dc, dr] = pick(r, [
				[1, 0],
				[-1, 0],
				[0, 1],
				[0, -1]
			] as const);
			const next: Cell = [c + dc, rr + dr];
			if (next[0] >= 0 && next[0] < half && inGrid(next) && !cells.some((q) => q[0] === next[0] && q[1] === next[1])) cells.push(next);
		}
		const mask = maskOf(cells);
		if (mirrorMask(mask) !== maskOf(moveCells(cells, half, 0))) return mask;
	}
	return maskOf([
		[0, 0],
		[1, 0],
		[2, 1]
	]);
}

export const generateComplete = (seed: number): Extract<SymmetryProblem, { type: 'complete' }> => ({ type: 'complete', half: randomHalf(mixed(seed)) });
export const generateDraw = (seed: number): Extract<SymmetryProblem, { type: 'draw' }> => ({ type: 'draw', half: randomHalf(mixed(seed)) });

/** Small figures that look different turned or flipped. */
const SLIDE_SHAPES: Cell[][] = [
	[
		[0, 0],
		[0, 1],
		[1, 1]
	],
	[
		[0, 0],
		[1, 0],
		[0, 1]
	],
	[
		[0, 0],
		[1, 0],
		[2, 0],
		[1, 1]
	],
	[
		[0, 0],
		[0, 1],
		[1, 1],
		[2, 1]
	]
];
/** A figure whose quarter turn and flip both look different from it and from each other. */
const PICK_SHAPE: Cell[] = [
	[0, 0],
	[0, 1],
	[0, 2],
	[1, 2]
];

const overlaps = (a: number, b: number) => (a & b) !== 0;

export function generateSlide(seed: number): Extract<SymmetryProblem, { type: 'slide' }> {
	const r = mixed(seed);
	for (let i = 0; i < 500; i++) {
		const shape = pick(r, SLIDE_SHAPES);
		const dx = between(r, -3, 3);
		const dy = between(r, -2, 2);
		if (Math.abs(dx) + Math.abs(dy) < 2) continue;
		const cells = moveCells(shape, between(r, 0, GRID.cols - 1), between(r, 0, GRID.rows - 1));
		if (!cells.every(inGrid)) continue;
		const to = slideMask(cells, dx, dy);
		if (to === null || overlaps(to, maskOf(cells))) continue;
		return { type: 'slide', cells, dx, dy };
	}
	return { type: 'slide', cells: SLIDE_SHAPES[0], dx: 3, dy: 0 };
}

export function generatePick(seed: number): Extract<SymmetryProblem, { type: 'pick' }> {
	const r = mixed(seed);
	const options = (['slide', 'turn', 'flip'] as Motion[]).sort(() => r() - 0.5);
	for (let i = 0; i < 500; i++) {
		const dx = pick(r, [-4, -3, -2, 2, 3, 4]);
		const dy = between(r, -1, 1);
		const cells = moveCells(PICK_SHAPE, between(r, 0, GRID.cols - 1), between(r, 0, GRID.rows - 1));
		if (!cells.every(inGrid)) continue;
		const p = { type: 'pick' as const, cells, dx, dy, options };
		const placed = options.map((m) => motionCells(p, m));
		if (placed.every((q) => q.every(inGrid) && !overlaps(maskOf(q), maskOf(cells)))) return p;
	}
	return { type: 'pick', cells: PICK_SHAPE, dx: 3, dy: 0, options };
}
