import type { IconId } from '$lib/widgets/icons';
import { pick, rng } from './random';

/** Shapes used in F1: circle, rectangle, square and horizontal fraction bar. */
export const PART_SHAPES = ['circle', 'square', 'rectangle', 'bar'] as const;
export type PartShape = (typeof PART_SHAPES)[number];

/** Denominators taught in F1: mitad (2), tercio (3), cuarto (4). */
export const PART_COUNTS = [2, 3, 4] as const;
export type PartCount = (typeof PART_COUNTS)[number];

export const YES = 1;
export const NO = 0;
export const NOT_EQUAL = 0;

/** All Diagnosed mistake ids for the `equal-parts` Activity. */
export const EQUAL_PARTS_MISTAKES = [
	'equal-parts:unequal-parts',
	'equal-parts:wrong-part-name',
	'equal-parts:wrong-divisor',
	'equal-parts:off-by-one'
] as const;
export type EqualPartsMistake = (typeof EQUAL_PARTS_MISTAKES)[number];

/** A countable object from `icons.ts` for part-of-a-collection problems. */
export type PartNoun = { icon: IconId; one: string; many: string; fem: boolean };

export const PART_ITEMS = {
	manzana: { icon: 'manzana', one: 'manzana', many: 'manzanas', fem: true },
	galleta: { icon: 'galleta', one: 'galleta', many: 'galletas', fem: true },
	naranja: { icon: 'naranja', one: 'naranja', many: 'naranjas', fem: true },
	pera: { icon: 'pera', one: 'pera', many: 'peras', fem: true },
	pelota: { icon: 'pelota', one: 'pelota', many: 'pelotas', fem: true },
	huevo: { icon: 'huevo', one: 'huevo', many: 'huevos', fem: false },
	lapiz: { icon: 'lapiz', one: 'lápiz', many: 'lápices', fem: false },
	libro: { icon: 'libro', one: 'libro', many: 'libros', fem: false },
	globo: { icon: 'globo', one: 'globo', many: 'globos', fem: false },
	plato: { icon: 'plato', one: 'plato', many: 'platos', fem: false }
} satisfies Record<string, PartNoun>;
export type PartItem = keyof typeof PART_ITEMS;
export const PART_ITEM_IDS = Object.keys(PART_ITEMS) as PartItem[];

/** Exact totals allowed per part count (all multiples with quotients >= 2 and total <= 20 for drawings). */
export const QUANTITY_TOTALS: Record<PartCount, readonly number[]> = {
	2: [4, 6, 8, 10, 12, 14, 16, 18, 20],
	3: [6, 9, 12, 15, 18],
	4: [8, 12, 16, 20]
};

/**
 * Column count for an ungrouped object grid so the layout does not accidentally form
 * `part` equal rows or columns (which would leak the answer in independent/Reto steps).
 */
export function ungroupedCols(total: number, part: PartCount): number {
	const q = total / part;
	const candidates = [5, 6, 7, 4, 3];
	const strict = candidates.find((c) => c !== part && c !== q && total % c !== 0 && Math.ceil(total / c) !== part && Math.ceil(total / c) !== q);
	if (strict) return strict;
	const relaxed = candidates.find((c) => c !== part && c !== q && total % c !== 0);
	return relaxed ?? 5;
}

/** One partitioned shape specification (used by `equal`, `name`, `pick` and demos). */
export type ShapeSpec = {
	shape: PartShape;
	parts: PartCount;
	equal: boolean;
	variant: number;
	shaded: number;
};

/** Asking whether a shape is split into equal parts, or whether the shaded piece matches a named part. */
export type EqualProblem = ShapeSpec & {
	type: 'equal';
	trap: 'ask-equal' | 'ask-name';
};

/** Naming the shaded piece: mitad (2), tercio (3), cuarto (4), or «No son iguales» (0). */
export type NameProblem = ShapeSpec & {
	type: 'name';
	includeNotEqual: boolean;
};

/** Choosing which of 3 shapes shows a requested part (one right, one unequal with same count, one equal with wrong count). */
export type PickProblem = {
	type: 'pick';
	part: PartCount;
	choices: ShapeSpec[];
	correct: number;
};

/** Finding la mitad, un tercio or un cuarto of a collection of objects (links to X5 exact division). */
export type QuantityProblem = {
	type: 'quantity';
	part: PartCount;
	total: number;
	item: PartItem;
	showObjects: boolean;
	linkDivision: boolean;
};

export type EqualPartsProblem = EqualProblem | NameProblem | PickProblem | QuantityProblem;

/** «mitad», «tercio», «cuarto». */
export function partName(n: PartCount): string {
	return n === 2 ? 'mitad' : n === 3 ? 'tercio' : 'cuarto';
}

/** «mitades», «tercios», «cuartos». */
export function partPlural(n: PartCount): string {
	return n === 2 ? 'mitades' : n === 3 ? 'tercios' : 'cuartos';
}

/** «una mitad», «un tercio», «un cuarto». */
export function aPart(n: PartCount): string {
	return n === 2 ? 'una mitad' : n === 3 ? 'un tercio' : 'un cuarto';
}

/** «la mitad», «un tercio», «un cuarto» (matches Spanish primaria usage and issue #204). */
export function thePart(n: PartCount): string {
	return n === 2 ? 'la mitad' : n === 3 ? 'un tercio' : 'un cuarto';
}

/** Spain colon notation for exact division: «8 : 2» (never «÷» or «/»). */
export const divText = (total: number, divisor: number): string => `${total} : ${divisor}`;

/** «1 manzana», «4 manzanas», «1 lápiz», «6 lápices». */
export const nounText = (n: number, w: { one: string; many: string }): string => `${n} ${n === 1 ? w.one : w.many}`;

/** One piece of a partitioned shape in a 200×200 SVG coordinate box. */
export type ShapePiece = {
	/** Closed SVG path data for this piece. */
	d: string;
	/** Label anchor point roughly at the visual centre of the piece. */
	cx: number;
	cy: number;
	/** Exact polygon or sector area in square viewBox units. */
	area: number;
};

export type SplitShape = {
	/** Outer contour SVG path data (for a crisp outer border). */
	outline: string;
	/** Inner divider lines for crisp hand-drawn strokes. */
	cuts: [number, number, number, number][];
	pieces: ShapePiece[];
	areas: number[];
	/** Bounding box for label placement or layout. */
	box: { x: number; y: number; w: number; h: number };
};

const round2 = (n: number) => Math.round(n * 100) / 100;

type Pt = [number, number];

function polygonArea(pts: Pt[]): number {
	let sum = 0;
	for (let i = 0; i < pts.length; i++) {
		const [x1, y1] = pts[i];
		const [x2, y2] = pts[(i + 1) % pts.length];
		sum += x1 * y2 - x2 * y1;
	}
	return Math.abs(sum) / 2;
}

function polygonPiece(pts: Pt[]): ShapePiece {
	const d = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${round2(x)} ${round2(y)}`).join(' ') + ' Z';
	const cx = round2(pts.reduce((s, p) => s + p[0], 0) / pts.length);
	const cy = round2(pts.reduce((s, p) => s + p[1], 0) / pts.length);
	return { d, cx, cy, area: polygonArea(pts) };
}

function rectPiece(x1: number, y1: number, x2: number, y2: number): ShapePiece {
	return polygonPiece([
		[x1, y1],
		[x2, y1],
		[x2, y2],
		[x1, y2]
	]);
}

function stripSplit(x: number, y: number, w: number, h: number, xs: number[], horizontal: boolean): SplitShape {
	const outline = rectPiece(x, y, x + w, y + h).d;
	const pieces: ShapePiece[] = [];
	const cuts: [number, number, number, number][] = [];
	if (horizontal) {
		for (let i = 0; i < xs.length - 1; i++) {
			pieces.push(rectPiece(x, xs[i], x + w, xs[i + 1]));
			if (i > 0) cuts.push([x, xs[i], x + w, xs[i]]);
		}
	} else {
		for (let i = 0; i < xs.length - 1; i++) {
			pieces.push(rectPiece(xs[i], y, xs[i + 1], y + h));
			if (i > 0) cuts.push([xs[i], y, xs[i], y + h]);
		}
	}
	return { outline, cuts, pieces, areas: pieces.map((p) => p.area), box: { x, y, w, h } };
}

function gridSplit(x: number, y: number, w: number, h: number, cx: number, cy: number): SplitShape {
	const outline = rectPiece(x, y, x + w, y + h).d;
	const pieces = [rectPiece(x, y, cx, cy), rectPiece(cx, y, x + w, cy), rectPiece(x, cy, cx, y + h), rectPiece(cx, cy, x + w, y + h)];
	const cuts: [number, number, number, number][] = [
		[cx, y, cx, y + h],
		[x, cy, x + w, cy]
	];
	return { outline, cuts, pieces, areas: pieces.map((p) => p.area), box: { x, y, w, h } };
}

function circleSectorSplit(anglesDeg: number[]): SplitShape {
	const cx = 100;
	const cy = 100;
	const r = 78;
	const rad = (deg: number) => (deg * Math.PI) / 180;
	const pt = (deg: number): Pt => [round2(cx + r * Math.cos(rad(deg))), round2(cy + r * Math.sin(rad(deg)))];

	const pieces: ShapePiece[] = [];
	const cuts: [number, number, number, number][] = [];
	for (let i = 0; i < anglesDeg.length - 1; i++) {
		const a1 = anglesDeg[i];
		const a2 = anglesDeg[i + 1];
		const span = a2 - a1;
		const [x1, y1] = pt(a1);
		const [x2, y2] = pt(a2);
		const largeArc = span > 180 ? 1 : 0;
		const d = `M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
		const mid = rad((a1 + a2) / 2);
		const area = 0.5 * r * r * rad(span);
		pieces.push({
			d,
			cx: round2(cx + r * 0.56 * Math.cos(mid)),
			cy: round2(cy + r * 0.56 * Math.sin(mid)),
			area
		});
		cuts.push([cx, cy, x1, y1]);
	}
	const outline = `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
	return { outline, cuts, pieces, areas: pieces.map((p) => p.area), box: { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r } };
}

function equalBreaks(start: number, length: number, parts: number): number[] {
	return Array.from({ length: parts + 1 }, (_, i) => round2(start + (length * i) / parts));
}

/**
 * Generates exact SVG geometry for a shape split into 2, 3 or 4 equal or clearly unequal parts.
 * Coordinates live in a 200×200 viewBox so all shapes share a consistent visual weight.
 */
export function splitShape(shape: PartShape, parts: PartCount, equal: boolean, variant = 0): SplitShape {
	const v = Math.abs(variant) % 2;

	if (shape === 'circle') {
		if (equal) {
			if (parts === 2) return circleSectorSplit(v === 0 ? [-90, 90, 270] : [0, 180, 360]);
			if (parts === 3) return circleSectorSplit(v === 0 ? [-90, 30, 150, 270] : [-30, 90, 210, 330]);
			return circleSectorSplit(v === 0 ? [-90, 0, 90, 180, 270] : [-45, 45, 135, 225, 315]);
		}
		if (parts === 2) return circleSectorSplit(v === 0 ? [-90, 0, 270] : [-20, 75, 340]);
		if (parts === 3) return circleSectorSplit(v === 0 ? [-90, -30, 30, 270] : [-90, -40, 110, 270]);
		return circleSectorSplit(v === 0 ? [-90, -50, 0, 160, 270] : [-90, -45, 0, 90, 270]);
	}

	if (shape === 'square') {
		const [x, y, s] = [28, 28, 144];
		if (equal) {
			if (parts === 2) {
				if (v === 0) return stripSplit(x, y, s, s, equalBreaks(x, s, 2), false);
				return stripSplit(x, y, s, s, equalBreaks(y, s, 2), true);
			}
			if (parts === 3) {
				return v === 0 ? stripSplit(x, y, s, s, equalBreaks(x, s, 3), false) : stripSplit(x, y, s, s, equalBreaks(y, s, 3), true);
			}
			return v === 0 ? gridSplit(x, y, s, s, x + s / 2, y + s / 2) : stripSplit(x, y, s, s, equalBreaks(x, s, 4), false);
		}
		if (parts === 2) {
			return v === 0 ? stripSplit(x, y, s, s, [28, 70, 172], false) : stripSplit(x, y, s, s, [28, 130, 172], true);
		}
		if (parts === 3) {
			return v === 0 ? stripSplit(x, y, s, s, [28, 58, 92, 172], false) : stripSplit(x, y, s, s, [28, 108, 140, 172], true);
		}
		return v === 0 ? gridSplit(x, y, s, s, 70, 72) : stripSplit(x, y, s, s, [28, 50, 74, 100, 172], false);
	}

	if (shape === 'rectangle') {
		const [x, y, w, h] = [16, 44, 168, 112];
		if (equal) {
			if (parts === 2) {
				return v === 0 ? stripSplit(x, y, w, h, equalBreaks(x, w, 2), false) : stripSplit(x, y, w, h, equalBreaks(y, h, 2), true);
			}
			if (parts === 3) {
				return v === 0 ? stripSplit(x, y, w, h, equalBreaks(x, w, 3), false) : stripSplit(x, y, w, h, equalBreaks(y, h, 3), true);
			}
			return v === 0 ? gridSplit(x, y, w, h, x + w / 2, y + h / 2) : stripSplit(x, y, w, h, equalBreaks(x, w, 4), false);
		}
		if (parts === 2) {
			return v === 0 ? stripSplit(x, y, w, h, [16, 62, 184], false) : stripSplit(x, y, w, h, [44, 78, 156], true);
		}
		if (parts === 3) {
			return v === 0 ? stripSplit(x, y, w, h, [16, 48, 86, 184], false) : stripSplit(x, y, w, h, [16, 114, 148, 184], false);
		}
		return v === 0 ? gridSplit(x, y, w, h, 66, 78) : stripSplit(x, y, w, h, [16, 38, 62, 92, 184], false);
	}

	// bar
	const [x, y, w, h] = [12, 72, 176, 56];
	if (equal) {
		return stripSplit(x, y, w, h, equalBreaks(x, w, parts), false);
	}
	if (parts === 2) {
		return stripSplit(x, y, w, h, v === 0 ? [12, 62, 188] : [12, 138, 188], false);
	}
	if (parts === 3) {
		return stripSplit(x, y, w, h, v === 0 ? [12, 46, 84, 188] : [12, 112, 150, 188], false);
	}
	return stripSplit(x, y, w, h, v === 0 ? [12, 36, 64, 96, 188] : [12, 104, 136, 164, 188], false);
}

/** The exact expected numeric answer for any F1 problem. */
export function answerOf(p: EqualPartsProblem): number {
	switch (p.type) {
		case 'equal':
			return p.equal ? YES : NO;
		case 'name':
			return p.equal ? p.parts : NOT_EQUAL;
		case 'pick':
			return p.correct;
		case 'quantity':
			return p.total / p.part;
	}
}

export const isCorrectEqualParts = (p: EqualPartsProblem, answer: number): boolean => answer === answerOf(p);

/** Classifies a wrong answer into one of the four `equal-parts:` Diagnosed mistakes. */
export function diagnoseEqualParts(p: EqualPartsProblem, answer: number): EqualPartsMistake {
	switch (p.type) {
		case 'equal':
			return 'equal-parts:unequal-parts';
		case 'name':
			if (!p.equal || answer === NOT_EQUAL) return 'equal-parts:unequal-parts';
			return 'equal-parts:wrong-part-name';
		case 'pick': {
			const picked = p.choices[answer];
			if (!picked || !picked.equal) return 'equal-parts:unequal-parts';
			return 'equal-parts:wrong-part-name';
		}
		case 'quantity': {
			const q = p.total / p.part;
			const otherDivisor = PART_COUNTS.some((d) => d !== p.part && p.total % d === 0 && answer === p.total / d);
			if (otherDivisor) return 'equal-parts:wrong-divisor';
			if (Math.abs(answer - q) === 1) return 'equal-parts:off-by-one';
			return 'equal-parts:wrong-divisor';
		}
	}
}

export function generateEqual(
	seed: number,
	opts: { equal?: boolean; parts?: PartCount; shape?: PartShape; trap?: 'ask-equal' | 'ask-name' } = {}
): EqualProblem {
	const r = rng(seed);
	const shape = opts.shape ?? pick(r, PART_SHAPES);
	const parts = opts.parts ?? pick(r, PART_COUNTS);
	const equal = opts.equal ?? r() < 0.5;
	const variant = Math.floor(r() * 2);
	const shaded = Math.floor(r() * parts);
	const trap = opts.trap ?? (r() < 0.5 ? 'ask-equal' : 'ask-name');
	return { type: 'equal', shape, parts, equal, variant, shaded, trap };
}

export function generateName(seed: number, opts: { equal?: boolean; parts?: PartCount; shape?: PartShape; includeNotEqual?: boolean } = {}): NameProblem {
	const r = rng(seed);
	const shape = opts.shape ?? pick(r, PART_SHAPES);
	const parts = opts.parts ?? pick(r, PART_COUNTS);
	const includeNotEqual = opts.includeNotEqual ?? true;
	const equal = opts.equal ?? (includeNotEqual ? r() < 0.65 : true);
	const variant = Math.floor(r() * 2);
	const shaded = Math.floor(r() * parts);
	return { type: 'name', shape, parts, equal, variant, shaded, includeNotEqual };
}

export function generatePick(seed: number, opts: { part?: PartCount; shape?: PartShape } = {}): PickProblem {
	const r = rng(seed);
	const shape = opts.shape ?? pick(r, PART_SHAPES);
	const part = opts.part ?? pick(r, PART_COUNTS);
	const otherPart = pick(
		r,
		PART_COUNTS.filter((n) => n !== part)
	);
	const right: ShapeSpec = { shape, parts: part, equal: true, variant: Math.floor(r() * 2), shaded: Math.floor(r() * part) };
	const unequalTrap: ShapeSpec = {
		shape,
		parts: part,
		equal: false,
		variant: Math.floor(r() * 2),
		shaded: Math.floor(r() * part)
	};
	const wrongCount: ShapeSpec = {
		shape,
		parts: otherPart,
		equal: true,
		variant: Math.floor(r() * 2),
		shaded: Math.floor(r() * otherPart)
	};

	const raw = [right, unequalTrap, wrongCount];
	// Fisher-Yates shuffle
	for (let i = raw.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[raw[i], raw[j]] = [raw[j], raw[i]];
	}
	const correct = raw.indexOf(right);
	return { type: 'pick', part, choices: raw, correct };
}

export function generateQuantity(
	seed: number,
	opts: { part?: PartCount; total?: number; item?: PartItem; showObjects?: boolean; linkDivision?: boolean } = {}
): QuantityProblem {
	const r = rng(seed);
	const part = opts.part ?? pick(r, PART_COUNTS);
	const total = opts.total ?? pick(r, QUANTITY_TOTALS[part]);
	const item = opts.item ?? pick(r, PART_ITEM_IDS);
	const showObjects = opts.showObjects ?? true;
	const linkDivision = opts.linkDivision ?? false;
	return { type: 'quantity', part, total, item, showObjects, linkDivision };
}
