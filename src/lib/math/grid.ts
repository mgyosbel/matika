import type { IconId } from '$lib/widgets/icons';
import { between, rng } from './random';

/**
 * Coordenadas (G10): squares of a 5 × 5 grid named like a board game or a city map, «B3». The letter
 * comes first and names the column, counted from the left (A to E); the number comes second and names
 * the row, counted from the bottom (1 to 5). A Cell is [column, row], both from 0.
 */
export const COLS = 5;
export const ROWS = 5;
export const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
export const NUMBERS = [1, 2, 3, 4, 5] as const;

export type Cell = [number, number];

export const cellName = ([x, y]: Cell) => `${LETTERS[x]}${y + 1}`;

export function parseCell(name: string): Cell | null {
	const m = /^([A-Z])(\d)$/.exec(name);
	if (!m) return null;
	const x = LETTERS.indexOf(m[1] as (typeof LETTERS)[number]);
	const y = Number(m[2]) - 1;
	return x >= 0 && y >= 0 && y < ROWS ? [x, y] : null;
}

export const ALL_CELLS: string[] = NUMBERS.flatMap((_, y) => LETTERS.map((_, x) => cellName([x, y])));

export type Dir = 'derecha' | 'izquierda' | 'arriba' | 'abajo';
export type Leg = { dir: Dir; n: number };

const DELTA: Record<Dir, Cell> = { derecha: [1, 0], izquierda: [-1, 0], arriba: [0, 1], abajo: [0, -1] };
const OPPOSITE: Record<Dir, Dir> = { derecha: 'izquierda', izquierda: 'derecha', arriba: 'abajo', abajo: 'arriba' };

export const cellAt = ([x, y]: Cell, { dir, n }: Leg): Cell => [x + DELTA[dir][0] * n, y + DELTA[dir][1] * n];
export const follow = (start: Cell, legs: Leg[]): Cell => legs.reduce(cellAt, start);
const inGrid = ([x, y]: Cell) => x >= 0 && x < COLS && y >= 0 && y < ROWS;
const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];

const DIR_TEXT: Record<Dir, string> = { derecha: 'a la derecha', izquierda: 'a la izquierda', arriba: 'arriba', abajo: 'abajo' };
export const casillas = (n: number) => `${n} ${n === 1 ? 'casilla' : 'casillas'}`;
/** «2 casillas a la derecha», «1 casilla arriba». */
export const legText = (l: Leg) => `${casillas(l.n)} ${DIR_TEXT[l.dir]}`;

/** Things put on the grid, with their article. */
export const THING = {
	pelota: 'la pelota',
	perro: 'el perro',
	manzana: 'la manzana',
	libro: 'el libro',
	globo: 'el globo',
	mariposa: 'la mariposa',
	nino: 'el niño',
	arbol: 'el árbol',
	tienda: 'la tienda',
	piscina: 'la piscina',
	vaca: 'la vaca'
} as const satisfies Partial<Record<IconId, string>>;
export type GridIcon = keyof typeof THING;
const THINGS: GridIcon[] = ['pelota', 'perro', 'manzana', 'libro', 'globo', 'mariposa'];
const LANDMARKS: GridIcon[] = ['arbol', 'tienda', 'piscina', 'vaca'];

export type Mark = { icon: GridIcon; at: Cell };

/**
 * read: say the square a thing is on; place: tap the square named; move: tap the square reached by
 * following the moves from the thing. A move with `marks` is a treasure map: landmarks drawn on
 * other squares, the child starts out and the treasure is where the moves end.
 */
export type GridProblem =
	| { type: 'read'; item: GridIcon; at: Cell }
	| { type: 'place'; item: GridIcon; at: Cell }
	| { type: 'move'; item: GridIcon; start: Cell; legs: Leg[]; marks: Mark[] };

export const targetOf = (p: GridProblem): Cell => (p.type === 'move' ? follow(p.start, p.legs) : p.at);

/** In precedence order: the first that explains the answer is reported. */
export const GRID_MISTAKES = ['grid:swapped', 'grid:rows-from-top', 'grid:counted-start', 'grid:wrong-way', 'grid:misread', 'grid:other'] as const;
export type GridMistake = (typeof GRID_MISTAKES)[number];

/** Every way of changing some (at least one) of the moves. */
function variants(start: Cell, legs: Leg[], change: (l: Leg) => Leg): Cell[] {
	const out: Cell[] = [];
	for (let mask = 1; mask < 1 << legs.length; mask++)
		out.push(
			follow(
				start,
				legs.map((l, i) => (mask & (1 << i) ? change(l) : l))
			)
		);
	return out;
}

/**
 * The Diagnosed mistake of a wrong square. For `move` problems, `grid:counted-start` is checked
 * before `grid:swapped` so a square that is both gets the more helpful counted-start hint.
 */
export function diagnoseGrid(p: GridProblem, answer: string): GridMistake {
	const a = parseCell(answer);
	const t = targetOf(p);
	if (!a || same(a, t)) return 'grid:other';
	if (p.type === 'move' && variants(p.start, p.legs, (l) => ({ ...l, n: l.n - 1 })).some((c) => same(c, a))) return 'grid:counted-start';
	if (t[0] !== t[1] && same(a, [t[1], t[0]])) return 'grid:swapped';
	if (same(a, [t[0], ROWS - 1 - t[1]])) return 'grid:rows-from-top';
	if (p.type === 'move' && variants(p.start, p.legs, (l) => ({ ...l, dir: OPPOSITE[l.dir] })).some((c) => same(c, a))) return 'grid:wrong-way';
	if (a[0] === t[0] || a[1] === t[1]) return 'grid:misread';
	return 'grid:other';
}

/** Spreads neighbouring seeds apart, so Steps seeded n and n + 1 differ. */
function mix(seed: number): number {
	let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
	h ^= h >>> 13;
	h = Math.imul(h, 0xc2b2ae35);
	return (h ^ (h >>> 16)) >>> 0;
}

const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

export function generateRead(seed: number): Extract<GridProblem, { type: 'read' }> {
	const r = rng(mix(seed));
	return { type: 'read', item: pick(r, THINGS), at: [between(r, 0, COLS - 1), between(r, 0, ROWS - 1)] };
}

export function generatePlace(seed: number): Extract<GridProblem, { type: 'place' }> {
	const r = rng(mix(seed * 7 + 3));
	return { type: 'place', item: pick(r, THINGS), at: [between(r, 0, COLS - 1), between(r, 0, ROWS - 1)] };
}

/** A route of `count` moves of 1 to 3 squares, turning between moves, that stays on the grid; with `map`, a treasure map. */
export function generateMove(seed: number, count: 1 | 2 | 3, map = false): Extract<GridProblem, { type: 'move' }> {
	const r = rng(mix(seed * 13 + count + (map ? 5 : 0)));
	for (;;) {
		const start: Cell = [between(r, 0, COLS - 1), between(r, 0, ROWS - 1)];
		const legs: Leg[] = [];
		let at = start;
		let flat = r() < 0.5;
		for (let i = 0; i < count; i++) {
			const dirs: Dir[] = flat ? ['derecha', 'izquierda'] : ['arriba', 'abajo'];
			const ok = dirs.flatMap((dir) => [1, 2, 3].filter((n) => inGrid(cellAt(at, { dir, n }))).map((n) => ({ dir, n })));
			if (!ok.length) break;
			const leg = pick(r, ok);
			legs.push(leg);
			at = cellAt(at, leg);
			flat = !flat;
		}
		if (legs.length < count || same(at, start)) continue;
		const marks: Mark[] = [];
		if (map) {
			const free = ALL_CELLS.map((n) => parseCell(n)!).filter((c) => !same(c, start) && !same(c, at));
			for (const icon of LANDMARKS.slice(0, 3)) {
				const i = Math.floor(r() * free.length);
				marks.push({ icon, at: free.splice(i, 1)[0] });
			}
		}
		return { type: 'move', item: map ? 'nino' : pick(r, THINGS), start, legs, marks };
	}
}
