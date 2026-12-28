import { between, rng } from './random';

/** Mass and capacity (M8): heavier or lighter on a balanza, kilos and gramos, reading a kitchen scale, litros, medio and cuarto. */

/** "250 g", "3 kg", "2 l": the number, a no-break space and the symbol (Spain notation, ADR 0001). */
export const g = (n: number) => `${n}\u00a0g`;
export const kg = (n: number) => `${n}\u00a0kg`;
export const l = (n: number) => `${n}\u00a0l`;
export const grams = g;
/** The words, with singular and plural: "1 kilo", "2 kilos". */
export const kilos = (n: number) => `${n} ${n === 1 ? 'kilo' : 'kilos'}`;
export const gramos = (n: number) => `${n} ${n === 1 ? 'gramo' : 'gramos'}`;
export const litros = (n: number) => `${n} ${n === 1 ? 'litro' : 'litros'}`;

export type MassUnit = 'g' | 'kg';

/**
 * Everyday things: how much they weigh in grams, and how big they look on a picture (1 small to 3 big).
 * The look is only for drawing: which is heavier always comes from `grams`.
 */
export const MASS_THINGS = {
	globo: { one: 'globo', feminine: false, look: 3, grams: 5 },
	pelota: { one: 'pelota de playa', feminine: true, look: 3, grams: 100 },
	piedra: { one: 'piedra', feminine: true, look: 1, grams: 300 },
	lapiz: { one: 'lápiz', feminine: false, look: 1, grams: 10 },
	goma: { one: 'goma', feminine: true, look: 1, grams: 20 },
	huevo: { one: 'huevo', feminine: false, look: 1, grams: 60 },
	manzana: { one: 'manzana', feminine: true, look: 2, grams: 200 },
	zapato: { one: 'zapato', feminine: false, look: 2, grams: 400 },
	libro: { one: 'libro', feminine: false, look: 2, grams: 500 },
	mochila: { one: 'mochila', feminine: true, look: 3, grams: 3000 },
	silla: { one: 'silla', feminine: true, look: 3, grams: 5000 },
	perro: { one: 'perro', feminine: false, look: 3, grams: 20000 },
	nino: { one: 'niño', feminine: false, look: 3, grams: 30000 }
} as const;
export type MassThing = keyof typeof MASS_THINGS;

/** Things put on the scale with any weight: a box or a tin of something. */
export const PARCELS = {
	caja: { one: 'caja', feminine: true },
	lata: { one: 'lata', feminine: true }
} as const;
export type Parcel = keyof typeof PARCELS;
export type ScaleThing = MassThing | Parcel;

export const nameOf = (t: ScaleThing): { one: string; feminine: boolean } => (t in PARCELS ? PARCELS[t as Parcel] : MASS_THINGS[t as MassThing]);

/** The natural amount of a thing: "200 g" for an apple, "3 kg" for a mochila. */
export const natural = (t: MassThing): { n: number; unit: MassUnit } => {
	const gr = MASS_THINGS[t].grams;
	return gr < 1000 ? { n: gr, unit: 'g' } : { n: gr / 1000, unit: 'kg' };
};

/** On a balanza. */
const WEIGHED: MassThing[] = ['globo', 'pelota', 'piedra', 'lapiz', 'goma', 'huevo', 'manzana', 'zapato', 'libro', 'mochila'];
/** Grams or kilos? */
const UNIT_CHOICE: MassThing[] = ['lapiz', 'huevo', 'manzana', 'zapato', 'libro', 'mochila', 'silla', 'perro', 'nino'];
/** Guessed, then weighed on the scale. */
export const CHECKED: MassThing[] = ['manzana', 'zapato', 'libro', 'mochila'];

/** A kitchen scale dial: up to `max`, a mark every `step`, a number every `label`. */
export const DIALS = {
	g: { max: 1000, step: 100, label: 500 },
	kg: { max: 5, step: 0.5, label: 1 }
} as const;
export type Dial = keyof typeof DIALS;

/** The needle sweeps 270°, from -135° (0) to 135° (max); 0° points up. */
const SWEEP = 270;
const START = -135;

export const needleAngle = (dial: Dial, value: number) => START + (SWEEP * value) / DIALS[dial].max;

/** The mark the needle points at, from its angle. */
export function readNeedle(dial: Dial, angle: number): number {
	const { max, step } = DIALS[dial];
	const v = ((angle - START) / SWEEP) * max;
	return Math.min(max, Math.max(0, Math.round(v / step) * step));
}

export type DialMark = { value: number; angle: number; major: boolean };

export function dialMarks(dial: Dial): DialMark[] {
	const { max, step, label } = DIALS[dial];
	return Array.from({ length: Math.round(max / step) + 1 }, (_, i) => {
		const value = i * step;
		return { value, angle: needleAngle(dial, value), major: Math.abs(value / label - Math.round(value / label)) < 1e-9 };
	});
}

/** The jug's marks, in quarters of a litre, and how each is read. */
export const JUG = [
	{ quarters: 1, label: 'un cuarto de litro' },
	{ quarters: 2, label: 'medio litro' },
	{ quarters: 4, label: '1 litro' }
] as const;

export const BUCKET_MAX = 10;

export type MassProblem =
	/** A thing on each pan of a balanza: which weighs more (or less)? Answered with the index. */
	| { type: 'heavier'; things: [MassThing, MassThing]; ask: 'heavy' | 'light' }
	/** A thing on a kitchen scale whose needle points at `value` (g or kg). */
	| { type: 'scale'; dial: Dial; thing: ScaleThing; value: number }
	/** kilos to gramos (`n` kilos), medio or cuarto de kilo in gramos, or how many bottles of medio or cuarto de litro fill 1 litro. */
	| { type: 'convert'; what: 'kg-g' | 'half-kg' | 'quarter-kg' | 'half-l' | 'quarter-l'; n: number }
	/** How much does it weigh, more or less: `n` g or `n` kg? Answered with the index in `units`. */
	| { type: 'unit'; thing: MassThing; units: [MassUnit, MassUnit] }
	/** A 1-litre jug filled up to a mark: answered with the index in JUG. */
	| { type: 'jug'; quarters: 1 | 2 | 4 }
	/** A bucket marked every litre, filled to `litres`. */
	| { type: 'bucket'; litres: number };

/** Ids, checked in this order when more than one fits (see diagnoseMass). */
export const MASS_MISTAKES = [
	'mass:bigger-heavier',
	'mass:heavy-light-swapped',
	'mass:counted-marks',
	'mass:wrong-mark',
	'mass:kg-g',
	'mass:half-quarter',
	'mass:unknown'
] as const;
export type MassMistake = (typeof MASS_MISTAKES)[number];

/** The index of the heavier thing, from the weights alone. */
export const heavierIndex = (things: [MassThing, MassThing]) => (MASS_THINGS[things[0]].grams > MASS_THINGS[things[1]].grams ? 0 : 1);

const CONVERT = { 'half-kg': 500, 'quarter-kg': 250, 'half-l': 2, 'quarter-l': 4 } as const;

export function answerOfMass(p: MassProblem): number {
	switch (p.type) {
		case 'heavier': {
			const h = heavierIndex(p.things);
			return p.ask === 'heavy' ? h : 1 - h;
		}
		case 'scale':
			return p.value;
		case 'convert':
			return p.what === 'kg-g' ? p.n * 1000 : CONVERT[p.what];
		case 'unit':
			return p.units.indexOf(natural(p.thing).unit);
		case 'jug':
			return JUG.findIndex((j) => j.quarters === p.quarters);
		case 'bucket':
			return p.litres;
	}
}

export const isCorrectMass = (p: MassProblem, answer: number) => answer === answerOfMass(p);

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/**
 * A wrong answer's mistake. Where two fit, the more specific one wins: on the kg dial, reading 1 kg
 * as 2 is «counted marks» (each half-kilo mark taken as a kilo) before «wrong mark»; on the jug, a
 * cuarto for a medio (or back) is «half for quarter» before «wrong mark».
 */
export function diagnoseMass(p: MassProblem, answer: number): MassMistake {
	const c = answerOfMass(p);
	if (answer === c) return 'mass:unknown';
	switch (p.type) {
		case 'heavier': {
			const [a, b] = p.things.map((t) => MASS_THINGS[t].look);
			if (answer !== 0 && answer !== 1) return 'mass:unknown';
			if (a !== b) {
				const bigger = a > b ? 0 : 1;
				if (answer === (p.ask === 'heavy' ? bigger : 1 - bigger)) return 'mass:bigger-heavier';
			}
			return 'mass:heavy-light-swapped';
		}
		case 'scale': {
			const { step } = DIALS[p.dial];
			if (near(answer, p.value / step)) return 'mass:counted-marks';
			if (near(Math.abs(answer - c), step) || (p.dial === 'kg' && near(Math.abs(answer - c), 1))) return 'mass:wrong-mark';
			if (p.dial === 'g' ? near(answer, c / 1000) : near(answer, c * 1000)) return 'mass:kg-g';
			return 'mass:unknown';
		}
		case 'convert':
			switch (p.what) {
				case 'kg-g':
					return [p.n, p.n * 10, p.n * 100].includes(answer) ? 'mass:kg-g' : 'mass:unknown';
				case 'half-kg':
					return answer === 250 ? 'mass:half-quarter' : 'mass:unknown';
				case 'quarter-kg':
					return answer === 500 ? 'mass:half-quarter' : 'mass:unknown';
				case 'half-l':
					return answer === 4 ? 'mass:half-quarter' : 'mass:unknown';
				case 'quarter-l':
					return answer === 2 ? 'mass:half-quarter' : 'mass:unknown';
			}
			break;
		case 'unit':
			return answer === 1 - c ? 'mass:kg-g' : 'mass:unknown';
		case 'jug': {
			const q = JUG[answer]?.quarters;
			if (q === undefined) return 'mass:unknown';
			return q + p.quarters === 3 ? 'mass:half-quarter' : 'mass:wrong-mark';
		}
		case 'bucket':
			return Math.abs(answer - c) === 1 ? 'mass:wrong-mark' : 'mass:unknown';
	}
	return 'mass:unknown';
}

const pick = <T>(r: () => number, xs: readonly T[]) => xs[between(r, 0, xs.length - 1)];

/** Two things at least twice as heavy as one another; with `trap`, the heavier one looks smaller. */
export function generateHeavier(seed: number, ask: 'heavy' | 'light', trap = false): Extract<MassProblem, { type: 'heavier' }> {
	const r = rng(seed);
	const pairs: [MassThing, MassThing][] = [];
	for (const a of WEIGHED)
		for (const b of WEIGHED) {
			const [ta, tb] = [MASS_THINGS[a], MASS_THINGS[b]];
			if (ta.grams < 2 * tb.grams) continue;
			if (trap ? ta.look < tb.look : ta.look >= tb.look) pairs.push([a, b]);
		}
	const [heavy, light] = pick(r, pairs);
	return { type: 'heavier', things: r() < 0.5 ? [heavy, light] : [light, heavy], ask };
}

/** A box or a tin on the scale, at a mark: 100 g to 900 g, or 1 kg to 5 kg. */
export function generateScale(seed: number, dial: Dial): Extract<MassProblem, { type: 'scale' }> {
	const r = rng(seed);
	const thing: Parcel = r() < 0.5 ? 'caja' : 'lata';
	return { type: 'scale', dial, thing, value: dial === 'g' ? 100 * between(r, 1, 9) : between(r, 1, 5) };
}

/** The same thing as `generateUnitChoice(seed, true)`, on the scale. */
export function generateChecked(seed: number): Extract<MassProblem, { type: 'scale' }> {
	const thing = pick(rng(seed), CHECKED);
	const { n, unit } = natural(thing);
	return { type: 'scale', dial: unit, thing, value: n };
}

export function generateConvert(seed: number, what: Extract<MassProblem, { type: 'convert' }>['what']): Extract<MassProblem, { type: 'convert' }> {
	return { type: 'convert', what, n: what === 'kg-g' ? between(rng(seed), 1, 5) : 1 };
}

/** Grams or kilos for an everyday thing; `checked` picks one the next Step weighs on the scale. */
export function generateUnitChoice(seed: number, checked = false): Extract<MassProblem, { type: 'unit' }> {
	const r = rng(seed);
	const thing = checked ? pick(r, CHECKED) : pick(rng(seed + 7), UNIT_CHOICE);
	return { type: 'unit', thing, units: rng(seed + 3)() < 0.5 ? ['g', 'kg'] : ['kg', 'g'] };
}

export function generateJug(seed: number): Extract<MassProblem, { type: 'jug' }> {
	return { type: 'jug', quarters: JUG[between(rng(seed), 0, JUG.length - 1)].quarters };
}

export function generateBucket(seed: number): Extract<MassProblem, { type: 'bucket' }> {
	return { type: 'bucket', litres: between(rng(seed), 1, BUCKET_MAX - 1) };
}
