import { between, rng } from './random';

/**
 * Circunferencia y círculo (G9). Every picture is a circle of radius R centred on 0 in a 220×220 box.
 * What a shown segment is (radio, diámetro or cuerda) is always computed from its end points with
 * `classifySegment`, which refuses anything a child could not tell apart: an end near but not on the
 * circumference or the centre, a chord that nearly passes through the centre, or a tiny chord.
 *
 * Conventions (Spain primaria): the circunferencia is the curved line; the círculo is the flat region
 * it encloses, line included. A diameter is a chord through the centre; `segment` questions always
 * offer radio, diámetro and cuerda so the button count never gives the answer away, accepting
 * «diámetro» and diagnosing «cuerda» on a diameter as `circle:chord-centre`. Arcs are left out.
 */

export type Pt = [number, number];
export type Seg = [Pt, Pt];

export const R = 80;

export const PART = ['circunferencia', 'circulo'] as const;
export type Part = (typeof PART)[number];

export const SEG = ['radio', 'diametro', 'cuerda'] as const;
export type SegKind = (typeof SEG)[number];

/** Everyday round things, drawn from `icons.ts`. */
export const THINGS = ['reloj', 'rueda', 'plato', 'moneda'] as const;
export type Thing = (typeof THINGS)[number];

export const YES = 1;
export const NO = 0;

export type MeasureDir = 'r2d' | 'd2r';

export type CircleProblem =
	/** Is the marked part the circunferencia (the line) or the círculo (the region)? Answered with a PART index. With `thing`, it asks about an everyday object instead. */
	| { type: 'part'; part: Part; thing?: Thing }
	/** Radio, diámetro or cuerda? Answered with a SEG index. */
	| { type: 'segment'; seg: Seg }
	/** This chord: is it a diámetro? */
	| { type: 'through'; seg: Seg }
	/** From the radio to the diámetro (r2d), or back (d2r). Answered with the number of cm. */
	| { type: 'measure'; dir: MeasureDir; r: number; turn: number };

export const CIRCLE_MISTAKES = [
	'circle:line-region',
	'circle:radius-diameter',
	'circle:radius-centre',
	'circle:chord-centre',
	'circle:chord-off-centre',
	'circle:plus-two',
	'circle:unknown'
] as const;
export type CircleMistake = (typeof CIRCLE_MISTAKES)[number];

// ——— Geometry ———

const EPS = 0.5;
const len = (p: Pt) => Math.hypot(p[0], p[1]);
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const atCentre = (p: Pt) => len(p) < EPS;
export const onCircle = (p: Pt) => Math.abs(len(p) - R) < EPS;

/** Distance from the centre to the line through the segment. */
export function centreDistance([a, b]: Seg): number {
	return Math.abs(a[0] * b[1] - a[1] * b[0]) / dist(a, b);
}

/** A chord at least this far from the centre (as a share of R) is clearly not a diameter. */
export const CHORD_MIN_OFF = 0.3;
/** …and at most this far, so it is long enough to see. */
export const CHORD_MAX_OFF = 0.8;

/** What a segment is, or null when it is not clearly a radius, a diameter or a chord. */
export function classifySegment(seg: Seg): SegKind | null {
	const [a, b] = seg;
	if ((atCentre(a) && onCircle(b)) || (atCentre(b) && onCircle(a))) return 'radio';
	if (!onCircle(a) || !onCircle(b)) return null;
	const d = centreDistance(seg);
	if (d < EPS) return 'diametro';
	if (d >= CHORD_MIN_OFF * R && d <= CHORD_MAX_OFF * R) return 'cuerda';
	return null;
}

const DEG = Math.PI / 180;
const on = (deg: number): Pt => [R * Math.cos(deg * DEG), R * Math.sin(deg * DEG)];

/** A segment of the kind at a turn: a radius from the centre, a diameter through it. */
export function segmentFor(kind: 'radio' | 'diametro', turn: number): Seg {
	return kind === 'radio' ? [[0, 0], on(turn)] : [on(turn), on(turn + 180)];
}

/** A chord whose distance from the centre is `off` × R. */
export function chordFor(turn: number, off: number): Seg {
	const half = Math.acos(off) / DEG;
	return [on(turn - half), on(turn + half)];
}

// ——— Answers and mistakes ———

export function answerOf(p: CircleProblem): number {
	switch (p.type) {
		case 'part':
			return PART.indexOf(p.part);
		case 'segment':
			return SEG.indexOf(classifySegment(p.seg)!);
		case 'through':
			return classifySegment(p.seg) === 'diametro' ? YES : NO;
		case 'measure':
			return p.dir === 'r2d' ? 2 * p.r : p.r;
	}
}

export const isCorrectCircle = (p: CircleProblem, answer: number) => answer === answerOf(p);

/** The answers a problem offers, in order. */
export function offered(p: CircleProblem): number[] {
	switch (p.type) {
		case 'part':
			return [0, 1];
		case 'segment':
			return [0, 1, 2];
		case 'through':
			return [YES, NO];
		case 'measure': {
			const { r } = p;
			const xs = p.dir === 'r2d' ? [r, r + 2, 2 * r] : [r, 2 * r - 2, 2 * r, 4 * r];
			return [...xs].sort((a, b) => a - b);
		}
	}
}

/** When a wrong measure matches more than one mistake, the first here wins. */
export const MEASURE_PRECEDENCE = ['circle:plus-two', 'circle:radius-diameter'] as const;

/** `given` is the radio (r2d) or the diámetro (d2r) the problem states. */
export function diagnoseMeasure(dir: MeasureDir, given: number, answer: number): CircleMistake {
	const right = dir === 'r2d' ? 2 * given : given / 2;
	if (answer === right) return 'circle:unknown';
	const matches: Record<(typeof MEASURE_PRECEDENCE)[number], boolean> = {
		'circle:plus-two': dir === 'r2d' ? answer === given + 2 : answer === given - 2,
		'circle:radius-diameter': answer === given || (dir === 'd2r' && answer === 2 * given)
	};
	return MEASURE_PRECEDENCE.find((m) => matches[m]) ?? 'circle:unknown';
}

export function diagnoseCircle(p: CircleProblem, answer: number): CircleMistake {
	if (isCorrectCircle(p, answer)) return 'circle:unknown';
	switch (p.type) {
		case 'part':
			return PART[answer] ? 'circle:line-region' : 'circle:unknown';
		case 'segment': {
			const truth = classifySegment(p.seg);
			const said = SEG[answer];
			if (!said) return 'circle:unknown';
			if ((truth === 'radio' && said === 'diametro') || (truth === 'diametro' && said === 'radio')) return 'circle:radius-diameter';
			if (truth === 'diametro' && said === 'cuerda') return 'circle:chord-centre';
			if (truth === 'cuerda' && said === 'diametro') return 'circle:chord-off-centre';
			return 'circle:radius-centre';
		}
		case 'through':
			return answer === NO ? 'circle:chord-centre' : 'circle:chord-off-centre';
		case 'measure':
			return diagnoseMeasure(p.dir, p.dir === 'r2d' ? p.r : 2 * p.r, answer);
	}
}

// ——— Generators ———

const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
const turnOf = (r: () => number) => (r() < 0.25 ? pick(r, [0, 90, 180, 270]) : between(r, 0, 359));

export function generatePart(seed: number, things = false): Extract<CircleProblem, { type: 'part' }> {
	const r = rng(seed);
	const part = pick(r, PART);
	return things ? { type: 'part', part, thing: pick(r, THINGS) } : { type: 'part', part };
}

export function randomSegment(r: () => number, kind: SegKind): Seg {
	const t = turnOf(r);
	if (kind === 'cuerda') return chordFor(t, between(r, CHORD_MIN_OFF * 100 + 2, CHORD_MAX_OFF * 100 - 2) / 100);
	return segmentFor(kind, t);
}

export function generateSegment(seed: number, kinds: readonly SegKind[] = SEG): Extract<CircleProblem, { type: 'segment' }> {
	const r = rng(seed);
	return { type: 'segment', seg: randomSegment(r, pick(r, kinds)) };
}

/** A chord: through the centre (a diámetro) or clearly not. */
export function generateThrough(seed: number, through?: boolean): Extract<CircleProblem, { type: 'through' }> {
	const r = rng(seed);
	const yes = through ?? r() < 0.5;
	return { type: 'through', seg: randomSegment(r, yes ? 'diametro' : 'cuerda') };
}

/** Radii from 3 to 10 cm, so the diámetro stays within 20 (X2). */
export function generateMeasure(seed: number, dir?: MeasureDir): Extract<CircleProblem, { type: 'measure' }> {
	const r = rng(seed);
	return { type: 'measure', dir: dir ?? pick(r, ['r2d', 'd2r'] as const), r: between(r, 3, 10), turn: turnOf(r) };
}
