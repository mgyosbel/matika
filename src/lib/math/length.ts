import type { IconId } from '$lib/widgets/icons';
import { between, rng } from './random';
import { LONG, type LongThing } from './measure';

/** Length in cm and m (M2): palmos differ, the ruler from 0, the metre, choosing the unit, adding and comparing lengths. */

/** How long the drawn ruler is, in cm. */
export const RULER_CM = 15;

/** "15 cm": the number, a no-break space and the symbol (Spain notation). */
export const cm = (n: number) => `${n}\u00a0cm`;
export const m = (n: number) => `${n}\u00a0m`;

export type LengthUnit = 'cm' | 'm';

/** Everyday things and how long they are, more or less, in their natural unit. */
export const UNIT_THINGS = {
	lapiz: { one: 'lápiz', feminine: false, icon: 'lapiz', n: 15, unit: 'cm' },
	zapato: { one: 'zapato', feminine: false, icon: 'zapato', n: 20, unit: 'cm' },
	cuchara: { one: 'cuchara', feminine: true, icon: 'cuchara', n: 15, unit: 'cm' },
	libro: { one: 'libro', feminine: false, icon: 'libro', n: 25, unit: 'cm' },
	clase: { one: 'clase', feminine: true, icon: 'clase', n: 8, unit: 'm' },
	autobus: { one: 'autobús', feminine: false, icon: 'autobus', n: 12, unit: 'm' },
	piscina: { one: 'piscina', feminine: true, icon: 'piscina', n: 25, unit: 'm' },
	tren: { one: 'tren', feminine: false, icon: 'tren', n: 90, unit: 'm' }
} as const satisfies Record<string, { one: string; feminine: boolean; icon: IconId; n: number; unit: LengthUnit }>;
export type UnitThing = keyof typeof UNIT_THINGS;
const UNIT_THING_IDS = Object.keys(UNIT_THINGS) as UnitThing[];

/** Things measured on the ruler. */
const RULED: LongThing[] = ['lapiz', 'cinta', 'serpiente', 'estuche'];

export type LengthProblem =
	/** Two children measure the same thing (`size` squares) with their palmos (`widths` squares): whose palmo is bigger (or smaller)? Answered with the index. */
	| { type: 'palmos'; thing: LongThing; size: number; widths: [number, number]; ask: 'more' | 'less' }
	/** A thing on the ruler from `start` cm, `length` cm long: how long is it? `start` is 0 except on harder Steps. */
	| { type: 'read'; thing: LongThing; start: number; length: number }
	/** Before measuring: how long do you think it is? Any estimate within `tolerance` is accepted; the next Step measures it. */
	| { type: 'estimate'; thing: LongThing; length: number }
	/** Draw a line of `cm` cm from the 0: at which number does it end? */
	| { type: 'draw'; cm: number }
	/** 1 m is 100 cm: how many cm in 1 m (`have` 0), or how many cm are missing to 1 m. */
	| { type: 'metre'; have: number }
	/** How long is it, more or less: `n` cm or `n` m? Answered with the index in `units`. */
	| { type: 'unit'; thing: UnitThing; units: [LengthUnit, LengthUnit] }
	/** Two things from 0 on the ruler: how long together, or how much longer is one. */
	| { type: 'combine'; things: [LongThing, LongThing]; lengths: [number, number]; ask: 'sum' | 'diff' };

export const LENGTH_MISTAKES = [
	'ruler:counted-ticks',
	'ruler:from-one',
	'ruler:forgot-start',
	'ruler:read-start',
	'ruler:more-units-bigger',
	'ruler:cm-m-swapped',
	'ruler:strips-not-cm',
	'ruler:sum-for-diff',
	'ruler:estimate-far',
	'ruler:unknown'
] as const;
export type LengthMistake = (typeof LENGTH_MISTAKES)[number];

export const thingName = (t: LongThing) => LONG[t];

/** The index of the child with the bigger (or smaller) palmo. */
const palmoIndex = (p: Extract<LengthProblem, { type: 'palmos' }>) => (p.widths[0] > p.widths[1] === (p.ask === 'more') ? 0 : 1);

export function answerOfLength(p: LengthProblem): number {
	switch (p.type) {
		case 'palmos':
			return palmoIndex(p);
		case 'read':
		case 'estimate':
			return p.length;
		case 'draw':
			return p.cm;
		case 'metre':
			return 100 - p.have;
		case 'unit':
			return p.units.indexOf(UNIT_THINGS[p.thing].unit);
		case 'combine':
			return p.ask === 'sum' ? p.lengths[0] + p.lengths[1] : Math.abs(p.lengths[0] - p.lengths[1]);
	}
}

/** How far an estimate may be from the true length: about a third, at least 2 cm. */
export const tolerance = (length: number) => Math.max(2, Math.round(length * 0.3));

export const isCorrectLength = (p: LengthProblem, answer: number) =>
	p.type === 'estimate' ? Math.abs(answer - p.length) <= tolerance(p.length) : answer === answerOfLength(p);

export function diagnoseLength(p: LengthProblem, answer: number): LengthMistake {
	const c = answerOfLength(p);
	if (isCorrectLength(p, answer)) return 'ruler:unknown';
	switch (p.type) {
		case 'palmos':
			return answer === 1 - c ? 'ruler:more-units-bigger' : 'ruler:unknown';
		case 'read': {
			const end = p.start + p.length;
			if (p.start > 0 && answer === end) return p.start === 1 ? 'ruler:from-one' : 'ruler:forgot-start';
			if (p.start > 0 && answer === p.start) return 'ruler:read-start';
			if (answer === p.length + 1) return 'ruler:counted-ticks';
			if (p.start === 0 && answer === p.length - 1) return 'ruler:from-one';
			return 'ruler:unknown';
		}
		case 'estimate':
			return 'ruler:estimate-far';
		case 'draw':
			if (answer === p.cm + 1) return 'ruler:from-one';
			return answer === p.cm - 1 ? 'ruler:counted-ticks' : 'ruler:unknown';
		case 'metre':
			if (answer * 10 === c) return 'ruler:strips-not-cm';
			if (p.have === 0 && answer === 1) return 'ruler:cm-m-swapped';
			return 'ruler:unknown';
		case 'unit':
			return answer === 1 - c ? 'ruler:cm-m-swapped' : 'ruler:unknown';
		case 'combine':
			return p.ask === 'diff' && answer === p.lengths[0] + p.lengths[1] ? 'ruler:sum-for-diff' : 'ruler:unknown';
	}
}

const pick = <T>(r: () => number, xs: readonly T[]) => xs[between(r, 0, xs.length - 1)];

/** Palmo widths in squares, and the thing's size, a common multiple at most 24 squares. */
const PALMOS: [number, number, number][] = [
	[2, 3, 12],
	[2, 4, 16],
	[3, 4, 24],
	[2, 3, 18],
	[3, 6, 18],
	[4, 6, 24]
];

export function generatePalmos(seed: number, ask: 'more' | 'less'): Extract<LengthProblem, { type: 'palmos' }> {
	const r = rng(seed);
	const [a, b, size] = pick(r, PALMOS);
	return { type: 'palmos', thing: r() < 0.5 ? 'mesa' : 'alfombra', size, widths: r() < 0.5 ? [a, b] : [b, a], ask };
}

/** A thing on the ruler: from 0, or (`shifted`, a harder Step) from 1 or further. */
export function generateRead(seed: number, shifted = false, max = RULER_CM): Extract<LengthProblem, { type: 'read' }> {
	const r = rng(seed);
	const thing = pick(r, RULED);
	if (!shifted) return { type: 'read', thing, start: 0, length: between(r, 4, max) };
	const start = r() < 0.3 ? 1 : between(r, 2, 6);
	return { type: 'read', thing, start, length: between(r, 3, Math.min(max, RULER_CM - start)) };
}

/** The same thing and length as `generateRead(seed)`, to estimate before measuring it. */
export function generateEstimate(seed: number): Extract<LengthProblem, { type: 'estimate' }> {
	const { thing, length } = generateRead(seed);
	return { type: 'estimate', thing, length };
}

export function generateDraw(seed: number): Extract<LengthProblem, { type: 'draw' }> {
	return { type: 'draw', cm: between(rng(seed), 3, 12) };
}

/** `missing`: how many cm are missing from `have` (a ten) to 1 m; else how many cm make 1 m. */
export function generateMetre(seed: number, missing: boolean): Extract<LengthProblem, { type: 'metre' }> {
	return { type: 'metre', have: missing ? 10 * between(rng(seed), 1, 9) : 0 };
}

export function generateUnitChoice(seed: number): Extract<LengthProblem, { type: 'unit' }> {
	const r = rng(seed);
	return { type: 'unit', thing: pick(r, UNIT_THING_IDS), units: r() < 0.5 ? ['cm', 'm'] : ['m', 'cm'] };
}

export function generateCombine(seed: number, ask: 'sum' | 'diff'): Extract<LengthProblem, { type: 'combine' }> {
	const r = rng(seed);
	const a = pick(r, RULED);
	const b = pick(
		r,
		RULED.filter((t) => t !== a)
	);
	for (;;) {
		const lengths: [number, number] = [between(r, 3, 12), between(r, 3, 12)];
		if (Math.abs(lengths[0] - lengths[1]) >= 2 && lengths[0] + lengths[1] <= 20) return { type: 'combine', things: [a, b], lengths, ask };
	}
}
