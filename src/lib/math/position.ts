import type { IconId } from '$lib/widgets/icons';
import { between, rng } from './random';

/**
 * Position and orientation (G1). A Scene is a picture in a 240×160 box (y grows down, the floor is
 * at 150): one anchor (a table, a toy box, a tree, a shelf) and a few everyday things, each an icon
 * standing on its `bottom` edge. Every relation is read from the geometry, so a question can be
 * checked against the picture: left and right are always from the viewer's point of view.
 */

export const RELATIONS = ['encima', 'debajo', 'dentro', 'fuera', 'delante', 'detras', 'cerca', 'lejos', 'izquierda', 'derecha'] as const;
export type Rel = (typeof RELATIONS)[number];
export const REL_CODE = Object.fromEntries(RELATIONS.map((r, i) => [r, i])) as Record<Rel, number>;

export const OPPOSITE: Record<Rel, Rel> = {
	encima: 'debajo',
	debajo: 'encima',
	dentro: 'fuera',
	fuera: 'dentro',
	delante: 'detras',
	detras: 'delante',
	cerca: 'lejos',
	lejos: 'cerca',
	izquierda: 'derecha',
	derecha: 'izquierda'
};

export type AnchorKind = 'mesa' | 'caja' | 'arbol' | 'estanteria';
/** `x` is the centre and `size` the width; for the table `bottom` is its top surface, for the shelf its board. */
export type Anchor = { kind: AnchorKind; x: number; bottom: number; size: number };
export type Item = { icon: IconId; x: number; bottom: number; size: number };
export type Scene = { anchor: Anchor; items: Item[] };
export type Box = { left: number; right: number; top: number; bottom: number };

export const FLOOR = 150;
const TABLE_THICK = 8;
const CAJA_H = 28;
/** The smallest gap between two things that don't touch: smaller looks like a near-overlap. */
export const MIN_GAP = 8;

/** Things with their article, for sentences. */
export const ITEM_NAME: Partial<Record<IconId, string>> = {
	libro: 'el libro',
	pelota: 'la pelota',
	estuche: 'el estuche',
	vaso: 'el vaso',
	manzana: 'la manzana',
	mochila: 'la mochila',
	dado: 'el dado',
	balon: 'el balón',
	zapato: 'el zapato',
	perro: 'el perro',
	gallina: 'la gallina',
	oveja: 'la oveja',
	globo: 'el globo',
	lata: 'la lata'
};
export const ANCHOR_NAME: Record<AnchorKind, string> = { mesa: 'la mesa', caja: 'la caja', arbol: 'el árbol', estanteria: 'la estantería' };

/** "del libro", "de la pelota". */
export const deThe = (name: string) => (name.startsWith('el ') ? `del ${name.slice(3)}` : `de ${name}`);
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** "encima de la mesa", "a la izquierda del vaso", "cerca del árbol". */
export function relPhrase(rel: Rel, refName: string): string {
	const de = deThe(refName);
	switch (rel) {
		case 'izquierda':
		case 'derecha':
			return `a la ${rel} ${de}`;
		case 'detras':
			return `detrás ${de}`;
		default:
			return `${rel} ${de}`;
	}
}
/** The option label: "encima", "detrás", "a la izquierda". */
export const REL_LABEL: Record<Rel, string> = {
	encima: 'encima',
	debajo: 'debajo',
	dentro: 'dentro',
	fuera: 'fuera',
	delante: 'delante',
	detras: 'detrás',
	cerca: 'cerca',
	lejos: 'lejos',
	izquierda: 'a la izquierda',
	derecha: 'a la derecha'
};

export const itemName = (scene: Scene, i: number) => (i < 0 ? ANCHOR_NAME[scene.anchor.kind] : ITEM_NAME[scene.items[i].icon]!);

/** The box a thing covers in the picture; -1 is the anchor. */
export function boxOf(scene: Scene, i: number): Box {
	if (i >= 0) {
		const it = scene.items[i];
		return { left: it.x - it.size / 2, right: it.x + it.size / 2, top: it.bottom - it.size, bottom: it.bottom };
	}
	const a = scene.anchor;
	const left = a.x - a.size / 2;
	const right = a.x + a.size / 2;
	switch (a.kind) {
		case 'mesa':
			return { left, right, top: a.bottom, bottom: FLOOR };
		case 'caja':
			return { left, right, top: FLOOR - CAJA_H, bottom: FLOOR };
		case 'arbol':
			return { left, right, top: a.bottom - a.size, bottom: a.bottom };
		case 'estanteria':
			return { left, right, top: a.bottom, bottom: a.bottom + 6 };
	}
}

const overlapX = (a: Box, b: Box) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
const gapX = (a: Box, b: Box) => Math.max(b.left - a.right, a.left - b.right);
const gapY = (a: Box, b: Box) => Math.max(b.top - a.bottom, a.top - b.bottom);

/** True when `rel` clearly holds between thing i and ref (-1: the anchor), as the viewer sees the picture. */
export function holds(scene: Scene, i: number, ref: number, rel: Rel): boolean {
	const b = boxOf(scene, i);
	if (ref >= 0) {
		const r = boxOf(scene, ref);
		const sameRow = Math.abs(b.bottom - r.bottom) < 1;
		if (rel === 'izquierda') return sameRow && b.right + MIN_GAP <= r.left;
		if (rel === 'derecha') return sameRow && b.left >= r.right + MIN_GAP;
		return false;
	}
	const a = boxOf(scene, -1);
	const kind = scene.anchor.kind;
	const within = (m: number) => b.left >= a.left + m && b.right <= a.right - m;
	const apart = (m: number) => gapX(a, b) >= m;
	const ox = overlapX(a, b) / (b.right - b.left);
	switch (rel) {
		case 'encima':
			return kind === 'mesa' && b.bottom === a.top && within(0);
		case 'debajo':
			return kind === 'mesa' && b.bottom === FLOOR && b.top >= a.top + TABLE_THICK + 15 && within(10);
		case 'dentro':
			return kind === 'caja' && within(4) && b.bottom > a.top && b.top < a.top;
		case 'fuera':
			return kind === 'caja' && apart(12);
		case 'delante':
			return kind === 'arbol' && ox >= 0.3 && b.bottom >= a.bottom + 15;
		case 'detras':
			return kind === 'arbol' && ox >= 0.3 && b.bottom <= a.bottom - 15;
		case 'cerca':
			return kind === 'arbol' && b.bottom === a.bottom && gapX(a, b) >= MIN_GAP && gapX(a, b) <= 25;
		case 'lejos':
			return kind === 'arbol' && gapX(a, b) >= 80;
		default:
			return false;
	}
}

/**
 * True when nothing in the picture is a near-overlap: two things either clearly overlap (a thing
 * inside the box, in front of or behind the tree, resting on the table) or keep a clear gap.
 */
export function clearOf(scene: Scene): boolean {
	const a = boxOf(scene, -1);
	for (let i = 0; i < scene.items.length; i++) {
		const b = boxOf(scene, i);
		const ox = overlapX(a, b) / (b.right - b.left);
		if (ox === 0) {
			if (gapX(a, b) < MIN_GAP && scene.anchor.kind !== 'estanteria') return false;
		} else {
			if (ox < 0.3) return false;
			const k = scene.anchor.kind;
			const clear =
				k === 'mesa'
					? b.bottom === a.top || b.top >= a.top + TABLE_THICK + 15
					: k === 'caja'
						? holds(scene, i, -1, 'dentro')
						: k === 'arbol'
							? Math.abs(b.bottom - a.bottom) >= 15
							: b.bottom === a.top;
			if (!clear) return false;
		}
		for (let j = i + 1; j < scene.items.length; j++) {
			const c = boxOf(scene, j);
			if (Math.max(gapX(b, c), gapY(b, c)) < MIN_GAP) return false;
		}
	}
	return true;
}

export type Dir = 'arriba' | 'derecha' | 'abajo' | 'izquierda';
const DIRS: Dir[] = ['arriba', 'derecha', 'abajo', 'izquierda'];
const STEP: Record<Dir, [number, number]> = { arriba: [0, -1], derecha: [1, 0], abajo: [0, 1], izquierda: [-1, 0] };
export const turnRight = (d: Dir): Dir => DIRS[(DIRS.indexOf(d) + 1) % 4];
export const turnLeft = (d: Dir): Dir => DIRS[(DIRS.indexOf(d) + 3) % 4];

export type Cell = [number, number];
export type Move = { kind: 'avanza'; n: number } | { kind: 'gira'; side: 'izquierda' | 'derecha' };
/** A route on a w×h grid of squares; cells are [column, row], row 0 at the top. Turns are the walker's own. */
export type Route = { w: number; h: number; start: Cell; facing: Dir; moves: Move[] };

/** Walks the route: every square it steps on, where it ends and which way it faces. */
export function simulate(r: Route): { cell: Cell; facing: Dir; path: Cell[] } {
	let [x, y] = r.start;
	let facing = r.facing;
	const path: Cell[] = [[x, y]];
	for (const m of r.moves) {
		if (m.kind === 'gira') facing = m.side === 'derecha' ? turnRight(facing) : turnLeft(facing);
		else
			for (let k = 0; k < m.n; k++) {
				x += STEP[facing][0];
				y += STEP[facing][1];
				path.push([x, y]);
			}
	}
	return { cell: [x, y], facing, path };
}

const flipTurns = (r: Route): Route => ({
	...r,
	moves: r.moves.map((m) => (m.kind === 'gira' ? { kind: 'gira', side: m.side === 'derecha' ? 'izquierda' : 'derecha' } : m))
});
const countStart = (r: Route): Route => ({ ...r, moves: r.moves.map((m) => (m.kind === 'avanza' ? { kind: 'avanza', n: m.n - 1 } : m)) });
const inGrid = (r: Route, [x, y]: Cell) => x >= 0 && y >= 0 && x < r.w && y < r.h;
const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];

/** Where a walker who turns the wrong way, or who counts the start square as a step, ends up. */
export const wrongTurnEnd = (r: Route) => simulate(flipTurns(r)).cell;
export const countedStartEnd = (r: Route) => simulate(countStart(r)).cell;

/** The one wording of a turn, always the walker's own: «Gira a su derecha». */
export const turnText = (side: 'izquierda' | 'derecha') => `Gira a su ${side}`;

export type HandSide = 'izquierda' | 'derecha';

/**
 * - where: where is a thing (pick a relation word); `ref` -1 is the anchor.
 * - which: which thing is in that place (pick a thing).
 * - hand: a child facing us holds a thing; in which of HIS hands (the character's point of view). `side` is where it shows to the viewer.
 * - route: where does the walker end up (pick a lettered square).
 */
export type PosProblem =
	| { type: 'where'; scene: Scene; item: number; ref: number; options: Rel[] }
	| { type: 'which'; scene: Scene; rel: Rel; ref: number; options: number[] }
	| { type: 'hand'; item: IconId; side: HandSide }
	| { type: 'route'; route: Route; options: Cell[] };

export function answerOf(p: PosProblem): number {
	switch (p.type) {
		case 'where':
			return REL_CODE[p.options.find((o) => holds(p.scene, p.item, p.ref, o))!];
		case 'which':
			return p.options.find((i) => holds(p.scene, i, p.ref, p.rel))!;
		case 'hand':
			return REL_CODE[OPPOSITE[p.side]];
		case 'route': {
			const end = simulate(p.route).cell;
			return p.options.findIndex((c) => same(c, end));
		}
	}
}

export const isCorrectPosition = (p: PosProblem, answer: number) => answer === answerOf(p);

export const POSITION_MISTAKES = [
	'position:left-right',
	'position:opposite',
	'position:viewer-view',
	'position:wrong-turn',
	'position:counted-start',
	'position:other'
] as const;
export type PositionMistake = (typeof POSITION_MISTAKES)[number];

const LR = new Set<Rel>(['izquierda', 'derecha']);

export function diagnosePosition(p: PosProblem, answer: number): PositionMistake {
	switch (p.type) {
		case 'where': {
			const right = RELATIONS[answerOf(p)];
			if (RELATIONS[answer] !== OPPOSITE[right]) return 'position:other';
			return LR.has(right) ? 'position:left-right' : 'position:opposite';
		}
		case 'which':
			if (p.options.includes(answer) && holds(p.scene, answer, p.ref, OPPOSITE[p.rel])) return LR.has(p.rel) ? 'position:left-right' : 'position:opposite';
			return 'position:other';
		case 'hand':
			return answer === REL_CODE[p.side] ? 'position:viewer-view' : 'position:other';
		case 'route': {
			const c = p.options[answer];
			if (!c) return 'position:other';
			if (same(c, wrongTurnEnd(p.route))) return 'position:wrong-turn';
			if (same(c, countedStartEnd(p.route))) return 'position:counted-start';
			return 'position:other';
		}
	}
}

// Generators.

const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
function shuffle<T>(r: () => number, xs: T[]): T[] {
	const a = [...xs];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}
const pickN = <T>(r: () => number, xs: readonly T[], n: number) => shuffle(r, [...xs]).slice(0, n);

const INDOOR: IconId[] = ['libro', 'pelota', 'estuche', 'vaso', 'manzana', 'dado', 'balon', 'zapato', 'lata'];
const OUTDOOR: IconId[] = ['perro', 'balon', 'pelota', 'gallina', 'oveja', 'mochila'];

export type Family = 'mesa' | 'caja' | 'arbol' | 'cerca';
const PAIR: Record<Family, [Rel, Rel]> = {
	mesa: ['encima', 'debajo'],
	caja: ['dentro', 'fuera'],
	arbol: ['delante', 'detras'],
	cerca: ['cerca', 'lejos']
};
/** A third option that is clearly false in that family's pictures. */
export const THIRD: Record<Family, Rel> = { mesa: 'dentro', caja: 'debajo', arbol: 'dentro', cerca: 'dentro' };

const ANCHOR: Record<Family, Anchor> = {
	mesa: { kind: 'mesa', x: 105, bottom: 80, size: 130 },
	caja: { kind: 'caja', x: 125, bottom: FLOOR, size: 90 },
	arbol: { kind: 'arbol', x: 120, bottom: 120, size: 90 },
	cerca: { kind: 'arbol', x: 50, bottom: FLOOR, size: 80 }
};

/** One thing put in that relation to the family's anchor; `other` is the side used by a second thing. */
function place(r: () => number, f: Family, rel: Rel, icon: IconId, side: -1 | 1): Item {
	switch (rel) {
		case 'encima':
			return { icon, x: side < 0 ? between(r, 62, 80) : between(r, 130, 148), bottom: 80, size: between(r, 34, 40) };
		case 'debajo':
			return { icon, x: between(r, 95, 115), bottom: FLOOR, size: between(r, 32, 38) };
		case 'dentro':
			return { icon, x: between(r, 118, 132), bottom: FLOOR - 2, size: between(r, 54, 58) };
		case 'fuera':
			return { icon, x: side < 0 ? between(r, 24, 42) : between(r, 206, 218), bottom: FLOOR, size: 38 };
		case 'delante':
			return { icon, x: 120 + side * between(r, 15, 20), bottom: between(r, 142, 150), size: 40 };
		case 'detras':
			return { icon, x: 120 + side * 45, bottom: between(r, 98, 104), size: between(r, 34, 38) };
		case 'cerca':
			return { icon, x: 90 + between(r, 10, 16) + 18, bottom: FLOOR, size: 36 };
		case 'lejos':
			return { icon, x: between(r, 204, 216), bottom: FLOOR, size: 36 };
		default:
			throw new Error(`No place for ${rel} in ${f}`);
	}
}

function familyScene(r: () => number, f: Family, rels: Rel[]): Scene {
	const icons = pickN(r, f === 'arbol' || f === 'cerca' ? OUTDOOR : INDOOR, rels.length);
	const side: -1 | 1 = r() < 0.5 ? -1 : 1;
	return { anchor: ANCHOR[f], items: rels.map((rel, k) => place(r, f, rel, icons[k], (k % 2 ? -side : side) as -1 | 1)) };
}

/** "¿Dónde está el libro?": a thing in one of the family's two places; n = 2 or 3 options. */
export function generateWhere(seed: number, f: Family, n: 2 | 3 = 2): PosProblem {
	const r = rng(seed);
	const rel = pick(r, PAIR[f]);
	const scene = familyScene(r, f, [rel]);
	const options = n === 2 ? [...PAIR[f]] : [...PAIR[f], THIRD[f]];
	return { type: 'where', scene, item: 0, ref: -1, options };
}

/** "¿Qué está debajo de la mesa?": two things, one in each place of the family's pair; asks `rel`, or either. */
export function generateWhich(seed: number, f: Family, rel?: Rel): PosProblem {
	const r = rng(seed);
	const order = shuffle(r, [...PAIR[f]]);
	const scene = familyScene(r, f, order);
	const asked = pick(r, PAIR[f]);
	return { type: 'which', scene, rel: rel ?? asked, ref: -1, options: [0, 1] };
}

const SHELF: Anchor = { kind: 'estanteria', x: 120, bottom: 100, size: 220 };

/** Left and right on a shelf, from the viewer: two things (where) or three, asking about the middle one (which). */
export function generateSide(seed: number, kind: 'where' | 'which'): PosProblem {
	const r = rng(seed);
	if (kind === 'where') {
		const icons = pickN(r, INDOOR, 2);
		const xs = shuffle(r, [between(r, 55, 75), between(r, 165, 185)]);
		const scene: Scene = { anchor: SHELF, items: icons.map((icon, k) => ({ icon, x: xs[k], bottom: 100, size: 42 })) };
		return { type: 'where', scene, item: 0, ref: 1, options: ['izquierda', 'derecha'] };
	}
	const icons = pickN(r, INDOOR, 3);
	const xs = shuffle(r, [50, 120, 190]);
	const scene: Scene = { anchor: SHELF, items: icons.map((icon, k) => ({ icon, x: xs[k], bottom: 100, size: 42 })) };
	const ref = xs.indexOf(120);
	return { type: 'which', scene, rel: pick(r, ['izquierda', 'derecha'] as const), ref, options: [0, 1, 2].filter((i) => i !== ref) };
}

const HAND_ITEMS: IconId[] = ['globo', 'pelota', 'libro', 'manzana', 'balon', 'vaso'];

/** A child facing us holds a thing in one hand: which of his hands? */
export function generateHand(seed: number): PosProblem {
	const r = rng(seed);
	return { type: 'hand', item: pick(r, HAND_ITEMS), side: pick(r, ['izquierda', 'derecha'] as const) };
}

/**
 * A route on a 5×5 grid: "avanza a" (and with turns, "gira…, avanza b", sometimes once more).
 * Options are the end square, where a wrong turn and counting the start square lead (when
 * different and inside the grid), filled up to 3 with another square.
 */
export function generateRoute(seed: number, opts: { turns: boolean; facing?: Dir; size?: number }): PosProblem {
	const r = rng(seed);
	const w = opts.size ?? 5;
	const h = w;
	let best: { route: Route; score: number } | null = null;
	for (let tries = 0; tries < 200; tries++) {
		const facing = opts.facing ?? pick(r, DIRS);
		const moves: Move[] = [{ kind: 'avanza', n: between(r, 2, 3) }];
		if (opts.turns) {
			const legs = r() < 0.35 ? 2 : 1;
			for (let k = 0; k < legs; k++) moves.push({ kind: 'gira', side: pick(r, ['izquierda', 'derecha'] as const) }, { kind: 'avanza', n: between(r, 2, 3) });
		}
		const route: Route = { w, h, start: [between(r, 0, w - 1), between(r, 0, h - 1)], facing, moves };
		const walk = simulate(route);
		if (!walk.path.every((c) => inGrid(route, c))) continue;
		if (new Set(walk.path.map((c) => c.join())).size !== walk.path.length) continue;
		const end = walk.cell;
		const wt = wrongTurnEnd(route);
		const cs = countedStartEnd(route);
		const score = (opts.turns && inGrid(route, wt) && !same(wt, end) ? 1 : 0) + (inGrid(route, cs) && !same(cs, end) && !same(cs, wt) ? 1 : 0);
		if (!best || score > best.score) best = { route, score };
		if (score === (opts.turns ? 2 : 1)) break;
	}
	const route = best!.route;
	const end = simulate(route).cell;
	const options: Cell[] = [end];
	for (const c of [opts.turns ? wrongTurnEnd(route) : null, countedStartEnd(route)])
		if (c && inGrid(route, c) && !options.some((o) => same(o, c))) options.push(c);
	while (options.length < 3) {
		const c: Cell = [between(r, 0, w - 1), between(r, 0, h - 1)];
		if (!options.some((o) => same(o, c)) && !same(c, route.start)) options.push(c);
	}
	return { type: 'route', route, options: shuffle(r, options) };
}

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
