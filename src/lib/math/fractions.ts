import type { IconId } from '$lib/widgets/icons';
import { pick, rng } from './random';

/** Shapes partitioned continuously in F2 (equal or clearly unequal pieces). */
export const FRACTION_SHAPES = ['circle', 'rectangle', 'bar'] as const;
export type FractionShape = (typeof FRACTION_SHAPES)[number];

/** All visual representations used in F2 (shapes + discrete countable set). */
export const FRACTION_REPRS = ['circle', 'rectangle', 'bar', 'set'] as const;
export type FractionRepr = (typeof FRACTION_REPRS)[number];

/** Proper fraction denominators taught in F2: halves through tenths. */
export const FRACTION_DENS = [2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export type FractionDen = (typeof FRACTION_DENS)[number];

/** All Diagnosed mistake ids for the `fractions` Activity (unique across Activities). */
export const FRACTION_MISTAKES = [
	'fractions:swapped-terms',
	'fractions:counted-unshaded',
	'fractions:wrong-denominator',
	'fractions:unequal-parts',
	'fractions:unknown'
] as const;
export type FractionMistake = (typeof FRACTION_MISTAKES)[number];

/** Stored answer: a `{ num, den }` pair for `write`, or a whole number for `term`, `read`, `build`, `pick`. */
export type FractionValue = { num: number; den: number };
export type FractionAnswer = number | FractionValue;

/** Countable objects from `icons.ts` for fraction-of-a-set problems. */
export type SetNoun = { icon: IconId; one: string; many: string; fem: boolean };

export const SET_ITEMS = {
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
} satisfies Record<string, SetNoun>;
export type SetItem = keyof typeof SET_ITEMS;
export const SET_ITEM_IDS = Object.keys(SET_ITEMS) as SetItem[];

export const nounText = (n: number, w: { one: string; many: string }): string => `${n} ${n === 1 ? w.one : w.many}`;

const NUM_WORDS: Record<number, string> = {
	1: 'un',
	2: 'dos',
	3: 'tres',
	4: 'cuatro',
	5: 'cinco',
	6: 'seis',
	7: 'siete',
	8: 'ocho',
	9: 'nueve',
	10: 'diez'
};

const DEN_WORDS: Record<number, [string, string]> = {
	2: ['medio', 'medios'],
	3: ['tercio', 'tercios'],
	4: ['cuarto', 'cuartos'],
	5: ['quinto', 'quintos'],
	6: ['sexto', 'sextos'],
	7: ['séptimo', 'séptimos'],
	8: ['octavo', 'octavos'],
	9: ['noveno', 'novenos'],
	10: ['décimo', 'décimos']
};

/** Spain Spanish denominator name: «medio»/«medios» through «décimo»/«décimos». */
export function denominatorName(den: number, plural: boolean): string {
	const pair = DEN_WORDS[den];
	if (!pair) return plural ? `${den} partes` : `1 parte de ${den}`;
	return plural ? pair[1] : pair[0];
}

/** Spain Spanish reading of a fraction: «un medio», «tres cuartos», «cinco décimos», etc. */
export function fractionWords(num: number, den: number): string {
	const nWord = NUM_WORDS[num] ?? String(num);
	return `${nWord} ${denominatorName(den, num !== 1)}`;
}

/** Spanish singular/plural phrase for a count of equal parts: «1 parte igual», «4 partes iguales». */
export const equalPartsText = (n: number): string => (n === 1 ? '1 parte igual' : `${n} partes iguales`);

/** Spanish singular/plural phrase for shaded parts: «1 parte pintada», «3 partes pintadas». */
export const shadedPartsText = (n: number): string => (n === 1 ? '1 parte pintada' : `${n} partes pintadas`);

/** Asking which number in a vertical fraction is the `numerador` or `denominador`. */
export type TermProblem = {
	type: 'term';
	ask: 'numerador' | 'denominador';
	num: number;
	den: number;
};

/** Matching a vertical fraction to its Spain reading (`to-words`), or the reverse (`to-fraction`). */
export type ReadProblem = {
	type: 'read';
	direction: 'to-words' | 'to-fraction';
	num: number;
	den: number;
	options: FractionValue[];
	correct: number;
};

/** Given a shaded circle, rectangle, bar, or set, enter the numerator and denominator vertically. */
export type WriteProblem = {
	type: 'write';
	repr: FractionRepr;
	num: number;
	den: number;
	item?: SetItem;
	variant: number;
};

/** Interactive tapping: shade `num` of `den` equal parts on a circle, rectangle, bar, or set. */
export type BuildProblem = {
	type: 'build';
	repr: FractionRepr;
	num: number;
	den: number;
	item: SetItem;
	showWords: boolean;
};

/** One choice card in a `pick` problem (continuous shape with equal or clearly unequal parts). */
export type FractionChoiceSpec = {
	shape: FractionShape;
	num: number;
	den: number;
	equal: boolean;
	variant: number;
};

/** Choosing which of 3 shapes represents a given fraction (one equal trap-free right, one unequal trap, one wrong term/count). */
export type PickProblem = {
	type: 'pick';
	num: number;
	den: number;
	showWords: boolean;
	choices: FractionChoiceSpec[];
	correct: number;
};

export type FractionProblem = TermProblem | ReadProblem | WriteProblem | BuildProblem | PickProblem;

export type ShapePiece = {
	d: string;
	cx: number;
	cy: number;
	area: number;
};

export type SplitFractionShape = {
	outline: string;
	cuts: [number, number, number, number][];
	pieces: ShapePiece[];
	areas: number[];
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

/** Normalized cumulative breaks across `length` using positive `weights`. */
function weightedBreaks(start: number, length: number, weights: number[]): number[] {
	const total = weights.reduce((s, w) => s + w, 0);
	const out: number[] = [round2(start)];
	let acc = 0;
	for (const w of weights) {
		acc += w;
		out.push(round2(start + (length * acc) / total));
	}
	return out;
}

/** Returns `count` weights: all 1 when equal, or clearly skewed (max/min >= 2.2) when unequal. */
function makeWeights(count: number, equal: boolean, flip: boolean): number[] {
	if (equal || count <= 1) return Array.from({ length: count }, () => 1);
	const w = Array.from({ length: count }, (_, i) => {
		if (i === 0) return 0.5;
		if (i === count - 1) return 1.5;
		return count >= 5 && i === 1 ? 0.65 : 1;
	});
	return flip ? w.reverse() : w;
}

function stripSplit(x: number, y: number, w: number, h: number, breaks: number[], horizontal: boolean): SplitFractionShape {
	const outline = rectPiece(x, y, x + w, y + h).d;
	const pieces: ShapePiece[] = [];
	const cuts: [number, number, number, number][] = [];
	if (horizontal) {
		for (let i = 0; i < breaks.length - 1; i++) {
			pieces.push(rectPiece(x, breaks[i], x + w, breaks[i + 1]));
			if (i > 0) cuts.push([x, breaks[i], x + w, breaks[i]]);
		}
	} else {
		for (let i = 0; i < breaks.length - 1; i++) {
			pieces.push(rectPiece(breaks[i], y, breaks[i + 1], y + h));
			if (i > 0) cuts.push([breaks[i], y, breaks[i], y + h]);
		}
	}
	return { outline, cuts, pieces, areas: pieces.map((p) => p.area), box: { x, y, w, h } };
}

function gridDims(den: number): [number, number] | null {
	switch (den) {
		case 4:
			return [2, 2];
		case 6:
			return [3, 2];
		case 8:
			return [4, 2];
		case 9:
			return [3, 3];
		case 10:
			return [5, 2];
		default:
			return null;
	}
}

function gridSplit(x: number, y: number, w: number, h: number, xs: number[], ys: number[]): SplitFractionShape {
	const outline = rectPiece(x, y, x + w, y + h).d;
	const pieces: ShapePiece[] = [];
	const cuts: [number, number, number, number][] = [];
	for (let r = 0; r < ys.length - 1; r++) {
		for (let c = 0; c < xs.length - 1; c++) {
			pieces.push(rectPiece(xs[c], ys[r], xs[c + 1], ys[r + 1]));
		}
	}
	for (let c = 1; c < xs.length - 1; c++) cuts.push([xs[c], y, xs[c], y + h]);
	for (let r = 1; r < ys.length - 1; r++) cuts.push([x, ys[r], x + w, ys[r]]);
	return { outline, cuts, pieces, areas: pieces.map((p) => p.area), box: { x, y, w, h } };
}

function circleSectorSplit(anglesDeg: number[]): SplitFractionShape {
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
			cx: round2(cx + r * 0.58 * Math.cos(mid)),
			cy: round2(cy + r * 0.58 * Math.sin(mid)),
			area
		});
		cuts.push([cx, cy, x1, y1]);
	}
	const outline = `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
	return { outline, cuts, pieces, areas: pieces.map((p) => p.area), box: { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r } };
}

/**
 * Generates exact SVG geometry in a 200×200 viewBox for a circle, rectangle or bar
 * divided into 2–10 equal or clearly unequal parts.
 */
export function splitFractionShape(shape: FractionShape, den: number, equal: boolean, variant = 0): SplitFractionShape {
	const flip = Math.abs(variant) % 2 === 1;

	if (shape === 'circle') {
		const start = flip ? -45 : -90;
		const weights = makeWeights(den, equal, flip);
		return circleSectorSplit(weightedBreaks(start, 360, weights));
	}

	if (shape === 'rectangle') {
		const [x, y, w, h] = [14, 40, 172, 120];
		const dims = gridDims(den);
		if (dims && (den >= 6 || !flip)) {
			const [cols, rows] = dims;
			const xs = weightedBreaks(x, w, makeWeights(cols, equal, flip));
			const ys = weightedBreaks(y, h, makeWeights(rows, equal, !flip));
			return gridSplit(x, y, w, h, xs, ys);
		}
		const horizontal = den <= 4 && flip;
		const len = horizontal ? h : w;
		const start = horizontal ? y : x;
		return stripSplit(x, y, w, h, weightedBreaks(start, len, makeWeights(den, equal, flip)), horizontal);
	}

	// bar (horizontal strip)
	const [x, y, w, h] = [10, 68, 180, 64];
	return stripSplit(x, y, w, h, weightedBreaks(x, w, makeWeights(den, equal, flip)), false);
}

/** Expected answer for any F2 problem. */
export function answerOfFraction(p: FractionProblem): FractionAnswer {
	switch (p.type) {
		case 'term':
			return p.ask === 'numerador' ? p.num : p.den;
		case 'read':
			return p.correct;
		case 'write':
			return { num: p.num, den: p.den };
		case 'build':
			return p.num;
		case 'pick':
			return p.correct;
	}
}

export function isCorrectFraction(p: FractionProblem, answer: FractionAnswer): boolean {
	if (p.type === 'write') {
		return typeof answer === 'object' && answer !== null && answer.num === p.num && answer.den === p.den;
	}
	return typeof answer === 'number' && answer === answerOfFraction(p);
}

/** Classifies a wrong answer into one of the five `fractions:` Diagnosed mistakes. */
export function diagnoseFraction(p: FractionProblem, answer: FractionAnswer): FractionMistake {
	switch (p.type) {
		case 'write': {
			if (typeof answer !== 'object' || answer === null) return 'fractions:unknown';
			const unshaded = p.den - p.num;
			if (p.num !== p.den && answer.num === p.den && answer.den === p.num) return 'fractions:swapped-terms';
			if (unshaded > 0 && unshaded !== p.num && answer.num === unshaded && answer.den === p.den) {
				return 'fractions:counted-unshaded';
			}
			if (unshaded > 0 && answer.num === p.num && answer.den === unshaded) {
				return 'fractions:counted-unshaded';
			}
			if (answer.den !== p.den) return 'fractions:wrong-denominator';
			return 'fractions:unknown';
		}
		case 'term': {
			const other = p.ask === 'numerador' ? p.den : p.num;
			return answer === other ? 'fractions:swapped-terms' : 'fractions:unknown';
		}
		case 'read': {
			const picked = typeof answer === 'number' ? p.options[answer] : undefined;
			if (!picked) return 'fractions:unknown';
			const unshaded = p.den - p.num;
			if (p.num !== p.den && picked.num === p.den && picked.den === p.num) return 'fractions:swapped-terms';
			if (unshaded > 0 && unshaded !== p.num && picked.num === unshaded && picked.den === p.den) {
				return 'fractions:counted-unshaded';
			}
			if (picked.den !== p.den) return 'fractions:wrong-denominator';
			return 'fractions:unknown';
		}
		case 'build': {
			const unshaded = p.den - p.num;
			if (typeof answer === 'number' && unshaded > 0 && unshaded !== p.num && answer === unshaded) {
				return 'fractions:counted-unshaded';
			}
			return 'fractions:unknown';
		}
		case 'pick': {
			const picked = typeof answer === 'number' ? p.choices[answer] : undefined;
			if (!picked) return 'fractions:unknown';
			if (!picked.equal) return 'fractions:unequal-parts';
			const unshaded = p.den - p.num;
			if (picked.den === p.den && unshaded > 0 && picked.num === unshaded) return 'fractions:counted-unshaded';
			if (picked.den !== p.den) return 'fractions:wrong-denominator';
			return 'fractions:unknown';
		}
	}
}

function shuffle<T>(r: () => number, items: T[]): T[] {
	const arr = [...items];
	for (let i = arr.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[arr[i], arr[j]] = [arr[j], arr[i]];
	}
	return arr;
}

const sameFrac = (a: FractionValue, b: FractionValue) => a.num === b.num && a.den === b.den;

function randomDen(r: () => number, allowed?: readonly FractionDen[]): FractionDen {
	return pick(r, allowed ?? FRACTION_DENS);
}

export function generateTerm(seed: number, opts: { ask?: 'numerador' | 'denominador'; dens?: readonly FractionDen[] } = {}): TermProblem {
	const r = rng(seed);
	const den = randomDen(r, opts.dens);
	// Keep numerator strictly less than denominator so swapping always distinguishes the two terms.
	const num = 1 + Math.floor(r() * (den - 1));
	const ask = opts.ask ?? (r() < 0.5 ? 'numerador' : 'denominador');
	return { type: 'term', ask, num, den };
}

export function generateRead(seed: number, opts: { direction?: 'to-words' | 'to-fraction'; dens?: readonly FractionDen[] } = {}): ReadProblem {
	const r = rng(seed);
	const den = randomDen(r, opts.dens);
	const num = 1 + Math.floor(r() * den);
	const direction = opts.direction ?? (r() < 0.5 ? 'to-words' : 'to-fraction');
	const right: FractionValue = { num, den };
	const raw: FractionValue[] = [right];

	const addUnique = (cand: FractionValue) => {
		if (cand.num < 1 || cand.den < 2 || cand.den > 10) return;
		if (!raw.some((o) => sameFrac(o, cand))) raw.push(cand);
	};

	// Distractor 1: swapped terms (when num >= 2 and num !== den, keeping den within 2–10).
	if (num >= 2 && num !== den) addUnique({ num: den, den: num });
	// Distractor 2: unshaded count over same denominator.
	const unshaded = den - num;
	if (unshaded > 0 && unshaded !== num) addUnique({ num: unshaded, den });
	// Distractor 3: wrong denominator with same numerator.
	const otherDens = shuffle(
		r,
		FRACTION_DENS.filter((d) => d !== den && d >= num)
	);
	for (const d of otherDens) {
		if (raw.length >= 3) break;
		addUnique({ num, den: d });
	}
	// Fallback distractor if still under 3 (e.g. num === den === 10).
	for (let k = 1; raw.length < 3 && k < den; k++) addUnique({ num: k, den });

	const options = shuffle(r, raw.slice(0, 3));
	const correct = options.findIndex((o) => sameFrac(o, right));
	return { type: 'read', direction, num, den, options, correct };
}

export function generateWrite(
	seed: number,
	opts: { repr?: FractionRepr; dens?: readonly FractionDen[]; allowWhole?: boolean; item?: SetItem } = {}
): WriteProblem {
	const r = rng(seed);
	const repr = opts.repr ?? pick(r, FRACTION_REPRS);
	const den = randomDen(r, opts.dens);
	const maxNum = opts.allowWhole === false ? den - 1 : den;
	const num = 1 + Math.floor(r() * Math.max(1, maxNum));
	const variant = Math.floor(r() * 2);
	const item = opts.item ?? (repr === 'set' ? pick(r, SET_ITEM_IDS) : undefined);
	return { type: 'write', repr, num, den, item, variant };
}

export function generateBuild(
	seed: number,
	opts: { repr?: FractionRepr; dens?: readonly FractionDen[]; showWords?: boolean; item?: SetItem } = {}
): BuildProblem {
	const r = rng(seed);
	const den = randomDen(r, opts.dens);
	const rawRepr = opts.repr ?? pick(r, FRACTION_REPRS);
	// Keep interactive circle slices ≤ 5 parts so every SVG sector tap target stays ≥ 44 px on phones.
	const repr: FractionRepr = rawRepr === 'circle' && den > 5 ? (den === 6 || den === 8 || den === 9 || den === 10 ? 'rectangle' : 'bar') : rawRepr;
	const num = 1 + Math.floor(r() * den);
	const item = opts.item ?? pick(r, SET_ITEM_IDS);
	const showWords = opts.showWords ?? r() < 0.5;
	return { type: 'build', repr, num, den, item, showWords };
}

export function generatePick(seed: number, opts: { shape?: FractionShape; dens?: readonly FractionDen[]; showWords?: boolean } = {}): PickProblem {
	const r = rng(seed);
	const shape = opts.shape ?? pick(r, FRACTION_SHAPES);
	const den = randomDen(r, opts.dens);
	const num = 1 + Math.floor(r() * Math.max(1, den - 1));
	const showWords = opts.showWords ?? r() < 0.5;

	const right: FractionChoiceSpec = { shape, num, den, equal: true, variant: Math.floor(r() * 2) };
	const unequalTrap: FractionChoiceSpec = { shape, num, den, equal: false, variant: Math.floor(r() * 2) };

	const unshaded = den - num;
	const useUnshaded = unshaded > 0 && unshaded !== num && r() < 0.55;
	let thirdTrap: FractionChoiceSpec;
	if (useUnshaded) {
		thirdTrap = { shape, num: unshaded, den, equal: true, variant: Math.floor(r() * 2) };
	} else {
		const otherDen = pick(
			r,
			FRACTION_DENS.filter((d) => d !== den && d >= num)
		);
		thirdTrap = { shape, num, den: otherDen, equal: true, variant: Math.floor(r() * 2) };
	}

	const choices = shuffle(r, [right, unequalTrap, thirdTrap]);
	const correct = choices.indexOf(right);
	return { type: 'pick', num, den, showWords, choices, correct };
}
