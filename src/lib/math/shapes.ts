import { between, rng } from './random';

/** Flat shapes (G2): recognise and name them, count sides and corners, find the odd one out, spot them in everyday objects. */

/** Every shape, in a fixed order: a shape's index is its multiple-choice answer (see shapeCode). */
export const SHAPES = ['circulo', 'ovalo', 'triangulo', 'cuadrado', 'rectangulo', 'rombo', 'pentagono', 'hexagono'] as const;
export type ShapeKind = (typeof SHAPES)[number];

/**
 * Everything known about each kind of shape, in one place: its UI name and plural, its sides
 * (and so vertices; round shapes have none), whether it is drawn long, the other names that are
 * also true of it (a square is also a rectangle and a rombo, so they are never wrong options for
 * it), and the look-alikes offered as wrong options.
 */
export const SHAPE_INFO: Record<ShapeKind, { name: string; plural: string; sides: number; long: boolean; alsoIs: ShapeKind[]; lookalikes: ShapeKind[] }> = {
	circulo: { name: 'círculo', plural: 'círculos', sides: 0, long: false, alsoIs: [], lookalikes: ['ovalo'] },
	ovalo: { name: 'óvalo', plural: 'óvalos', sides: 0, long: true, alsoIs: [], lookalikes: ['circulo'] },
	triangulo: { name: 'triángulo', plural: 'triángulos', sides: 3, long: false, alsoIs: [], lookalikes: ['cuadrado', 'pentagono'] },
	cuadrado: { name: 'cuadrado', plural: 'cuadrados', sides: 4, long: false, alsoIs: ['rectangulo', 'rombo'], lookalikes: ['triangulo', 'pentagono'] },
	rectangulo: { name: 'rectángulo', plural: 'rectángulos', sides: 4, long: true, alsoIs: [], lookalikes: ['cuadrado'] },
	rombo: { name: 'rombo', plural: 'rombos', sides: 4, long: true, alsoIs: [], lookalikes: ['cuadrado'] },
	pentagono: { name: 'pentágono', plural: 'pentágonos', sides: 5, long: false, alsoIs: [], lookalikes: ['hexagono'] },
	hexagono: { name: 'hexágono', plural: 'hexágonos', sides: 6, long: false, alsoIs: [], lookalikes: ['pentagono'] }
};

/** The shape's name in the UI. */
export const SHAPE_NAME = Object.fromEntries(SHAPES.map((k) => [k, SHAPE_INFO[k].name])) as Record<ShapeKind, string>;

/**
 * One drawn shape: its kind, size along each axis (longest side ≤ 1), rotation in degrees
 * and, for triangles, where the top corner sits (-1…1), so not every triangle is the same.
 */
export type ShapeDraw = { kind: ShapeKind; w: number; h: number; rot: number; skew?: number };

export type CountWhat = 'lados' | 'vertices';

/** Everyday objects (in Spain) that have a flat shape. */
export const OBJECTS = {
	ceda: { name: 'una señal de ceda el paso', shape: 'triangulo' },
	peligro: { name: 'una señal de peligro', shape: 'triangulo' },
	prohibido: { name: 'una señal de prohibido el paso', shape: 'circulo' },
	pizza: { name: 'una pizza', shape: 'circulo' },
	huevo: { name: 'un huevo', shape: 'ovalo' },
	ventana: { name: 'una ventana', shape: 'rectangulo' },
	servilleta: { name: 'una servilleta', shape: 'cuadrado' },
	puerta: { name: 'una puerta', shape: 'rectangulo' },
	pizarra: { name: 'la pizarra de clase', shape: 'rectangulo' },
	cometa: { name: 'una cometa', shape: 'rombo' },
	casita: { name: 'la casita de un dibujo', shape: 'pentagono' },
	panal: { name: 'una celda de un panal de abejas', shape: 'hexagono' }
} as const satisfies Record<string, { name: string; shape: ShapeKind }>;
export type ObjectId = keyof typeof OBJECTS;

export type ShapeProblem =
	/** What is this shape called? Answered with shapeCode. */
	| { type: 'name'; shape: ShapeDraw; options: ShapeKind[] }
	/** How many sides (or corners) does it have? */
	| { type: 'count'; shape: ShapeDraw; what: CountWhat }
	/** Which one is different? Answered with its position. */
	| { type: 'odd'; shapes: ShapeDraw[] }
	/** What shape does this everyday object have? Answered with shapeCode. */
	| { type: 'object'; object: ObjectId; options: ShapeKind[] };

export const SHAPES_MISTAKES = ['shapes:square-rectangle', 'shapes:tilted-square', 'shapes:miscount', 'shapes:unknown'] as const;
export type ShapesMistake = (typeof SHAPES_MISTAKES)[number];

export const shapeCode = (k: ShapeKind) => SHAPES.indexOf(k);

/** Sides of a shape; it has as many vertices. Round shapes have none. */
export const sidesOf = (k: ShapeKind) => SHAPE_INFO[k].sides;

/** True when a square's sides are not level: a square turned (either way) towards its corner. */
export const isTilted = (d: ShapeDraw) => d.kind === 'cuadrado' && ((d.rot % 90) + 90) % 90 !== 0;

const regular = (n: number) => Array.from({ length: n }, (_, i) => [Math.sin((2 * Math.PI * i) / n), -Math.cos((2 * Math.PI * i) / n)]);

/** The corners of a polygon, centred on 0 and inside the unit circle; empty for round shapes. */
export function corners(d: ShapeDraw): [number, number][] {
	const { w, h } = d;
	const s = Math.SQRT1_2;
	const base: number[][] =
		d.kind === 'triangulo'
			? [
					[(d.skew ?? 0) * w, -h],
					[w, h],
					[-w, h]
				]
			: d.kind === 'cuadrado' || d.kind === 'rectangulo'
				? [
						[-w * s, -h * s],
						[w * s, -h * s],
						[w * s, h * s],
						[-w * s, h * s]
					]
				: d.kind === 'rombo'
					? [
							[0, -h],
							[w, 0],
							[0, h],
							[-w, 0]
						]
					: d.kind === 'pentagono' || d.kind === 'hexagono'
						? regular(sidesOf(d.kind)).map(([x, y]) => [x * w, y * h])
						: [];
	const a = (d.rot * Math.PI) / 180;
	const pts = base.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)] as [number, number]);
	const r = Math.max(1, ...pts.map(([x, y]) => Math.hypot(x, y)));
	return pts.map(([x, y]) => [x / r, y / r]);
}

export function answerOf(p: ShapeProblem): number {
	switch (p.type) {
		case 'name':
			return shapeCode(p.shape.kind);
		case 'count':
			return sidesOf(p.shape.kind);
		case 'odd': {
			const kinds = p.shapes.map((d) => d.kind);
			return kinds.findIndex((k) => kinds.filter((o) => o === k).length === 1);
		}
		case 'object':
			return shapeCode(OBJECTS[p.object].shape);
	}
}

/** The shape a name or object problem is about. */
const kindAsked = (p: Extract<ShapeProblem, { type: 'name' | 'object' }>) => (p.type === 'name' ? p.shape.kind : OBJECTS[p.object].shape);

/** True for the expected answer, and for a name that is also true of the shape (a square is also a rectangle). */
export function isCorrectShapes(p: ShapeProblem, answer: number): boolean {
	if (answer === answerOf(p)) return true;
	return (p.type === 'name' || p.type === 'object') && SHAPE_INFO[kindAsked(p)].alsoIs.some((k) => shapeCode(k) === answer);
}

function diagnoseName(kind: ShapeKind, answer: number): ShapesMistake {
	const said = SHAPES[answer];
	if (!said) return 'shapes:unknown';
	if (kind === 'rectangulo' && said === 'cuadrado') return 'shapes:square-rectangle';
	if (sidesOf(kind) > 0 && sidesOf(said) > 0 && Math.abs(sidesOf(kind) - sidesOf(said)) === 1) return 'shapes:miscount';
	return 'shapes:unknown';
}

export function diagnoseShapes(p: ShapeProblem, answer: number): ShapesMistake {
	if (isCorrectShapes(p, answer)) return 'shapes:unknown';
	switch (p.type) {
		case 'name':
		case 'object':
			return diagnoseName(kindAsked(p), answer);
		case 'count':
			return Math.abs(answer - answerOf(p)) === 1 ? 'shapes:miscount' : 'shapes:unknown';
		case 'odd': {
			const picked = p.shapes[answer];
			if (!picked) return 'shapes:unknown';
			if (picked.kind === 'cuadrado' && p.shapes[answerOf(p)].kind === 'rectangulo') return 'shapes:square-rectangle';
			return isTilted(picked) ? 'shapes:tilted-square' : 'shapes:unknown';
		}
	}
}

const ROTS = [0, 0, 0, 15, 30, 90, 180, 200, 270, 330];
const TILTS = [30, 45, 45, 60];
const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

/** A shape of `kind` with a random size, rotation and (for long shapes) proportion; `tilt` turns a square towards its corner. */
export function randomShape(r: () => number, kind: ShapeKind, tilt = false): ShapeDraw {
	const size = between(r, 6, 10) / 10;
	const long = SHAPE_INFO[kind].long;
	const ratio = long ? between(r, 15, 22) / 10 : 1;
	const tall = long && r() < 0.4;
	const [w, h] = tall ? [size / ratio, size] : [size, size / ratio];
	const rot = kind === 'circulo' ? 0 : tilt && kind === 'cuadrado' ? pick(r, TILTS) : kind === 'rombo' ? pick(r, [0, 0, 90, 20]) : pick(r, ROTS);
	return kind === 'triangulo' ? { kind, w, h, rot, skew: between(r, -10, 10) / 10 } : { kind, w, h, rot };
}

/** The answer, its look-alikes and random fillers: 3 options in the fixed SHAPES order, never another name that is also true of it. */
function optionsFor(r: () => number, kind: ShapeKind): ShapeKind[] {
	const out = new Set<ShapeKind>([kind, ...SHAPE_INFO[kind].lookalikes].slice(0, 3));
	const fillers = SHAPES.filter((k) => !out.has(k) && !SHAPE_INFO[kind].alsoIs.includes(k));
	while (out.size < 3) out.add(pick(r, fillers));
	return SHAPES.filter((k) => out.has(k));
}

export function generateName(seed: number, kinds: readonly ShapeKind[], opts: { tilt?: boolean } = {}): Extract<ShapeProblem, { type: 'name' }> {
	const r = rng(seed);
	const kind = pick(r, kinds);
	const shape = randomShape(r, kind, opts.tilt);
	return { type: 'name', shape, options: optionsFor(r, kind) };
}

export function generateCount(seed: number, kinds: readonly ShapeKind[], what?: CountWhat): Extract<ShapeProblem, { type: 'count' }> {
	const r = rng(seed);
	const polygons = kinds.filter((k) => sidesOf(k) > 0);
	const kind = pick<ShapeKind>(r, polygons.length ? polygons : ['triangulo']);
	return { type: 'count', shape: randomShape(r, kind), what: what ?? (r() < 0.5 ? 'lados' : 'vertices') };
}

const ODD_PAIRS: [ShapeKind, ShapeKind][] = [
	['cuadrado', 'rectangulo'],
	['triangulo', 'cuadrado'],
	['pentagono', 'hexagono'],
	['hexagono', 'pentagono'],
	['circulo', 'ovalo'],
	['cuadrado', 'triangulo']
];

/** Three of one kind, drawn differently (a square among them tilted), and one of a look-alike kind that none of the three also is. */
export function generateOdd(seed: number): Extract<ShapeProblem, { type: 'odd' }> {
	const r = rng(seed);
	const [same, other] = pick(r, ODD_PAIRS);
	const at = between(r, 0, 3);
	const tiltAt = (at + between(r, 1, 3)) % 4;
	const shapes = Array.from({ length: 4 }, (_, i) => (i === at ? randomShape(r, other) : randomShape(r, same, i === tiltAt)));
	return { type: 'odd', shapes };
}

export function generateObject(seed: number, ids: readonly ObjectId[] = Object.keys(OBJECTS) as ObjectId[]): Extract<ShapeProblem, { type: 'object' }> {
	const r = rng(seed);
	const object = pick(r, ids);
	return { type: 'object', object, options: optionsFor(r, OBJECTS[object].shape) };
}
