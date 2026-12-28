import { between, rng } from './random';
import type { ShapeKind } from './shapes';

/** Series and patterns (P1): repeating series of shapes or colours, and number series that grow or shrink by a fixed step. */

export const COLOURS = ['rojo', 'azul', 'amarillo', 'verde', 'blanco'] as const;
export type Colour = (typeof COLOURS)[number];

/** One item of a shape series: a shape in a colour. */
export type Tile = { shape: ShapeKind; colour: Colour };

/** How a series varies: by shape (each shape always in its own colour) or by colour only (all circles). */
export type TileMode = 'shape' | 'colour';

/**
 * The tiles each mode draws from; a series uses some of them and an unused one is a wrong option.
 * Colour-only series leave out green: red and green look alike with the commonest colour
 * blindness, while red, blue, yellow and white also differ in lightness.
 */
export const TILES: Record<TileMode, Tile[]> = {
	shape: [
		{ shape: 'circulo', colour: 'rojo' },
		{ shape: 'triangulo', colour: 'azul' },
		{ shape: 'cuadrado', colour: 'amarillo' },
		{ shape: 'hexagono', colour: 'verde' }
	],
	colour: (['rojo', 'azul', 'amarillo', 'blanco'] as const).map((colour) => ({ shape: 'circulo' as const, colour }))
};

/** The part that repeats, by letters: AB is circle, square, circle, square… */
export const CORES = ['AB', 'ABB', 'AAB', 'ABC'] as const;
export type Core = (typeof CORES)[number];

/** The steps of number series: up by 2, 5 or 10, down by 1 or 2. */
export const STEPS = [2, 5, 10, -1, -2] as const;
export type SeriesStep = (typeof STEPS)[number];

export type PatternProblem =
	/** What comes next in a repeating series of `length` tiles? Answered with the option's index. */
	| { type: 'shape-next'; core: Tile[]; length: number; options: Tile[] }
	/** Which tile is missing at `hole`? Answered with the option's index. */
	| { type: 'shape-missing'; core: Tile[]; length: number; hole: number; options: Tile[] }
	/** Draw `length` tiles repeating `core`: how many are `target`? */
	| { type: 'shape-count'; core: Tile[]; length: number; target: Tile }
	/** `length` terms are shown; which number comes `ahead` places after the last? */
	| { type: 'number-next'; start: number; step: number; length: number; ahead: number }
	/** Which number is missing at `hole`? */
	| { type: 'number-missing'; start: number; step: number; length: number; hole: number }
	/** What is the step (+2, −1…)? Answered with the signed step. */
	| { type: 'rule'; start: number; step: number; length: number; options: number[] };

export const PATTERN_MISTAKES = [
	'pattern:repeat-last',
	'pattern:wrong-period',
	'pattern:wrong-direction',
	'pattern:off-by-step',
	'pattern:wrong-step',
	'pattern:unknown'
] as const;
export type PatternMistake = (typeof PATTERN_MISTAKES)[number];

export const sameTile = (a: Tile | null | undefined, b: Tile | null | undefined) => !!a && !!b && a.shape === b.shape && a.colour === b.colour;

const tileAt = (core: Tile[], i: number) => core[i % core.length];

/** The tiles shown, with null in the hole. */
export function shapeSeries(p: Extract<PatternProblem, { type: 'shape-next' | 'shape-missing' }>): (Tile | null)[] {
	return Array.from({ length: p.length }, (_, i) => (p.type === 'shape-missing' && i === p.hole ? null : tileAt(p.core, i)));
}

/** The numbers shown, with null in the hole. */
export function numberTerms(p: Extract<PatternProblem, { type: 'number-next' | 'number-missing' | 'rule' }>): (number | null)[] {
	return Array.from({ length: p.length }, (_, i) => (p.type === 'number-missing' && i === p.hole ? null : p.start + p.step * i));
}

/**
 * Every tile that could go at `at`, for any repeating part that fits what is shown and is shown
 * at least twice (its length is at most half the series). One result means the answer is unique.
 */
export function consistentAnswers(series: (Tile | null)[], at: number): Tile[] {
	const out: Tile[] = [];
	for (let q = 1; q <= Math.floor(series.length / 2); q++) {
		const seen: (Tile | null)[] = Array(q).fill(null);
		let fits = true;
		series.forEach((t, i) => {
			if (!t) return;
			if (seen[i % q] && !sameTile(seen[i % q], t)) fits = false;
			seen[i % q] = t;
		});
		const next = seen[at % q];
		if (fits && next && !out.some((t) => sameTile(t, next))) out.push(next);
	}
	return out;
}

/** The tile asked for in a shape series. */
export const askedTile = (p: Extract<PatternProblem, { type: 'shape-next' | 'shape-missing' }>) =>
	tileAt(p.core, p.type === 'shape-next' ? p.length : p.hole);

export function answerOf(p: PatternProblem): number {
	switch (p.type) {
		case 'shape-next':
		case 'shape-missing': {
			const t = askedTile(p);
			return p.options.findIndex((o) => sameTile(o, t));
		}
		case 'shape-count':
			return Array.from({ length: p.length }, (_, i) => tileAt(p.core, i)).filter((t) => sameTile(t, p.target)).length;
		case 'number-next':
			return p.start + p.step * (p.length - 1 + p.ahead);
		case 'number-missing':
			return p.start + p.step * p.hole;
		case 'rule':
			return p.step;
	}
}

export const isCorrectPattern = (p: PatternProblem, answer: number) => answer === answerOf(p);

export function diagnosePattern(p: PatternProblem, answer: number): PatternMistake {
	const c = answerOf(p);
	switch (p.type) {
		case 'shape-next':
		case 'shape-missing': {
			const picked = p.options[answer];
			if (!picked || answer === c) return 'pattern:unknown';
			const before = p.type === 'shape-next' ? p.length - 1 : p.hole - 1;
			if (before >= 0 && sameTile(picked, tileAt(p.core, before))) return 'pattern:repeat-last';
			return p.core.some((t) => sameTile(t, picked)) ? 'pattern:wrong-period' : 'pattern:unknown';
		}
		case 'shape-count':
			return 'pattern:unknown';
		case 'number-next': {
			const last = p.start + p.step * (p.length - 1);
			if (answer === c) return 'pattern:unknown';
			if (answer === last) return 'pattern:repeat-last';
			if (answer === last - p.step * p.ahead) return 'pattern:wrong-direction';
			if (Math.abs(answer - c) === Math.abs(p.step)) return 'pattern:off-by-step';
			return 'pattern:unknown';
		}
		case 'number-missing': {
			if (answer === c) return 'pattern:unknown';
			if (p.hole > 0 && answer === c - p.step) return 'pattern:repeat-last';
			if (Math.abs(answer - c) === Math.abs(p.step)) return 'pattern:off-by-step';
			if ((p.hole > 0 && answer === c - 2 * p.step) || answer === c + 2 * p.step) return 'pattern:wrong-direction';
			return 'pattern:unknown';
		}
		case 'rule':
			if (answer === c) return 'pattern:unknown';
			if (answer === -c) return 'pattern:wrong-direction';
			return Math.sign(answer) === Math.sign(c) ? 'pattern:wrong-step' : 'pattern:unknown';
	}
}

function shuffle<T>(r: () => number, xs: T[]): T[] {
	const out = [...xs];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

/** The core's tiles and three options: the tiles it uses, plus an unused one if it uses only two. */
function pickTiles(r: () => number, core: Core, mode: TileMode) {
	const pool = shuffle(r, TILES[mode]);
	const letters = core.split('').map((l) => pool['ABC'.indexOf(l)]);
	const used = new Set(core).size;
	return { core: letters, options: shuffle(r, pool.slice(0, Math.max(used, 3))) };
}

/** A series of two to three repeats, so the repeating part is always shown at least twice. */
export function generateShapeNext(seed: number, core: Core, mode: TileMode): Extract<PatternProblem, { type: 'shape-next' }> {
	const r = rng(seed);
	const t = pickTiles(r, core, mode);
	return { type: 'shape-next', core: t.core, length: 2 * core.length + between(r, 0, core.length - 1), options: t.options };
}

/** Three repeats with one tile hidden, so two whole repeats are always shown; the hole is one only one tile fits. */
export function generateShapeMissing(seed: number, core: Core, mode: TileMode): Extract<PatternProblem, { type: 'shape-missing' }> {
	const r = rng(seed);
	const t = pickTiles(r, core, mode);
	const length = 3 * core.length;
	const first = between(r, 0, length - 1);
	for (let k = 0; ; k++) {
		const p = { type: 'shape-missing' as const, core: t.core, length, hole: (first + k) % length, options: t.options };
		if (consistentAnswers(shapeSeries(p), p.hole).length === 1) return p;
	}
}

/** Draw three repeats of the core and count one of its tiles. */
export function generateShapeCount(seed: number, core: Core, mode: TileMode): Extract<PatternProblem, { type: 'shape-count' }> {
	const r = rng(seed);
	const t = pickTiles(r, core, mode);
	return { type: 'shape-count', core: t.core, length: 3 * core.length, target: t.core[between(r, 0, t.core.length - 1)] };
}

/** A start such that every one of `count` terms stays within 0–100. */
function startFor(r: () => number, step: number, count: number) {
	const span = Math.abs(step) * (count - 1);
	const s = between(r, 0, Math.min(40, 100 - span));
	return step > 0 ? s : 100 - s - between(r, 0, 100 - span - s);
}

/** Four terms shown; `ahead` 1 asks for the next one, more asks to keep writing the series. */
export function generateNumberNext(seed: number, step: SeriesStep, ahead = 1): Extract<PatternProblem, { type: 'number-next' }> {
	const length = 4;
	return { type: 'number-next', start: startFor(rng(seed), step, length + ahead), step, length, ahead };
}

/** Five terms with one hidden (never the last), so the step shows at least twice. */
export function generateNumberMissing(seed: number, step: SeriesStep): Extract<PatternProblem, { type: 'number-missing' }> {
	const r = rng(seed);
	const length = 5;
	return { type: 'number-missing', start: startFor(r, step, length), step, length, hole: between(r, 0, length - 2) };
}

const SIZES = [1, 2, 5, 10];

/** Four terms; the options are the step, its opposite and another step in the same direction. */
export function generateRule(seed: number, step: SeriesStep): Extract<PatternProblem, { type: 'rule' }> {
	const r = rng(seed);
	const length = 4;
	const others = SIZES.filter((s) => s !== Math.abs(step));
	const other = Math.sign(step) * others[between(r, 0, others.length - 1)];
	return { type: 'rule', start: startFor(r, step, length), step, length, options: shuffle(r, [step, -step, other]) };
}
