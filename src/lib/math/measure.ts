import { between, rng } from './random';

/** Measuring and comparing (M1): longer and shorter, taller and shorter, non-standard units, heavier and lighter, holds more and less. */

type Name = { one: string; feminine: boolean };

/** Things drawn lying down, compared by length. */
export const LONG = {
	lapiz: { one: 'lápiz', feminine: false },
	cinta: { one: 'cinta', feminine: true },
	serpiente: { one: 'serpiente', feminine: true },
	estuche: { one: 'estuche', feminine: false },
	mesa: { one: 'mesa', feminine: true },
	alfombra: { one: 'alfombra', feminine: true }
} as const satisfies Record<string, Name>;
export type LongThing = keyof typeof LONG;

/** Things drawn standing on the floor, compared by height. */
export const TALL = {
	torre: { one: 'torre', feminine: true },
	flor: { one: 'flor', feminine: true },
	farola: { one: 'farola', feminine: true }
} as const satisfies Record<string, Name>;
export type TallThing = keyof typeof TALL;

export type Thing = LongThing | TallThing;
export const nameOf = (t: Thing): Name => (t in LONG ? LONG[t as LongThing] : TALL[t as TallThing]);

/** Non-standard units. `cubitos` is how many cubitos one unit covers in a picture that shows two kinds. */
export const UNITS = {
	cubito: { one: 'cubito', many: 'cubitos', cubitos: 1 },
	clip: { one: 'clip', many: 'clips', cubitos: 2 },
	palmo: { one: 'palmo', many: 'palmos', cubitos: 4 },
	paso: { one: 'paso', many: 'pasos', cubitos: 6 }
} as const;
export type UnitKind = keyof typeof UNITS;

/** What each thing is measured with, and how many units long it can be. */
const MEASURED: { thing: LongThing; unit: UnitKind; lo: number; hi: number }[] = [
	{ thing: 'lapiz', unit: 'clip', lo: 2, hi: 5 },
	{ thing: 'estuche', unit: 'cubito', lo: 4, hi: 10 },
	{ thing: 'cinta', unit: 'clip', lo: 3, hi: 8 },
	{ thing: 'cinta', unit: 'cubito', lo: 3, hi: 10 },
	{ thing: 'mesa', unit: 'palmo', lo: 4, hi: 8 },
	{ thing: 'alfombra', unit: 'paso', lo: 3, hi: 6 }
];

/** Things put on a balanza: `look` is how big it is drawn (1–3), `weight` orders them from light to heavy. */
export const WEIGHTS = {
	globo: { one: 'globo', feminine: false, look: 3, weight: 1 },
	pelota: { one: 'pelota de playa', feminine: true, look: 3, weight: 2 },
	lapiz: { one: 'lápiz', feminine: false, look: 1, weight: 3 },
	goma: { one: 'goma', feminine: true, look: 1, weight: 4 },
	manzana: { one: 'manzana', feminine: true, look: 2, weight: 5 },
	estuche: { one: 'estuche', feminine: false, look: 2, weight: 6 },
	botella: { one: 'botella de agua', feminine: true, look: 2, weight: 7 },
	mochila: { one: 'mochila', feminine: true, look: 3, weight: 9 }
} as const;
export type WeighThing = keyof typeof WEIGHTS;
const WEIGH_IDS = Object.keys(WEIGHTS) as WeighThing[];

/** Containers, filled with equal vasos of water. `tall` is how tall it is drawn (1–3). */
export const CONTAINERS = {
	botella: { one: 'botella', feminine: true, tall: 3, lo: 2, hi: 5 },
	jarra: { one: 'jarra', feminine: true, tall: 2, lo: 3, hi: 8 },
	cubo: { one: 'cubo', feminine: false, tall: 1, lo: 4, hi: 10 }
} as const;
export type Container = keyof typeof CONTAINERS;
const CONTAINER_IDS = Object.keys(CONTAINERS) as Container[];

export type Dim = 'length' | 'height';
export type Ask = 'more' | 'less';

export type MeasureProblem =
	/** Which of two is longer/shorter (or taller/shorter)? `starts` is where each begins, in squares; [0, 0] is aligned. Answered with the index. */
	| { type: 'compare'; dim: Dim; things: [Thing, Thing]; sizes: [number, number]; starts: [number, number]; ask: Ask }
	/** Three things from a common start: the longest, the shortest or the one in the middle. */
	| { type: 'order'; things: [LongThing, LongThing, LongThing]; sizes: [number, number, number]; ask: Ask | 'middle' }
	/** How many units long is it? Units laid end to end. */
	| { type: 'count'; thing: LongThing; unit: UnitKind; size: number }
	/** Two children measure the same thing; one lays the units with gaps or overlaps. Who measured well? Answered with the index. */
	| { type: 'which-right'; thing: LongThing; unit: UnitKind; size: number; wrong: 'gaps' | 'overlap'; off: number; right: 0 | 1 }
	/** The same thing measured with cubitos and with clips: which needs more (or fewer)? Answered with the index of the unit. */
	| { type: 'unit-size'; thing: LongThing; cubitos: number; units: [UnitKind, UnitKind]; ask: Ask }
	/** Two things on a balanza: which is heavier (or lighter)? */
	| { type: 'weigh'; things: [WeighThing, WeighThing]; ask: Ask }
	/** Two containers and the vasos each fills: which holds more (or less)? */
	| { type: 'capacity'; things: [Container, Container]; glasses: [number, number]; ask: Ask }
	/** How many vasos does the container fill? */
	| { type: 'capacity-count'; thing: Container; glasses: number };

export const MEASURE_MISTAKES = [
	'measure:more-less-swapped',
	'measure:not-aligned',
	'measure:off-by-one',
	'measure:gaps-overlaps',
	'measure:bigger-unit-more',
	'measure:bigger-heavier',
	'measure:taller-more',
	'measure:unknown'
] as const;
export type MeasureMistake = (typeof MEASURE_MISTAKES)[number];

const pickIndex = (ns: readonly number[], ask: Ask) => ns.indexOf(ask === 'more' ? Math.max(...ns) : Math.min(...ns));

/** How many units child `row` laid down in a which-right problem. */
export const rowUnits = (p: Extract<MeasureProblem, { type: 'which-right' }>, row: 0 | 1 | number) =>
	row === p.right ? p.size : p.wrong === 'gaps' ? p.size - p.off : p.size + p.off;

export function answerOf(p: MeasureProblem): number {
	switch (p.type) {
		case 'compare':
			return pickIndex(p.sizes, p.ask);
		case 'order':
			if (p.ask === 'middle') return p.sizes.indexOf([...p.sizes].sort((a, b) => a - b)[1]);
			return pickIndex(p.sizes, p.ask);
		case 'count':
			return p.size;
		case 'which-right':
			return p.right;
		case 'unit-size':
			return pickIndex(
				p.units.map((u) => p.cubitos / UNITS[u].cubitos),
				p.ask
			);
		case 'weigh':
			return pickIndex(
				p.things.map((t) => WEIGHTS[t].weight),
				p.ask
			);
		case 'capacity':
			return pickIndex(p.glasses, p.ask);
		case 'capacity-count':
			return p.glasses;
	}
}

export const isCorrectMeasure = (p: MeasureProblem, answer: number) => answer === answerOf(p);

export function diagnoseMeasure(p: MeasureProblem, answer: number): MeasureMistake {
	const c = answerOf(p);
	if (answer === c) return 'measure:unknown';
	switch (p.type) {
		case 'compare':
			if (p.starts[0] !== p.starts[1]) return 'measure:not-aligned';
			return answer === 0 || answer === 1 ? 'measure:more-less-swapped' : 'measure:unknown';
		case 'order':
			if (p.ask !== 'middle' && answer === pickIndex(p.sizes, p.ask === 'more' ? 'less' : 'more')) return 'measure:more-less-swapped';
			return 'measure:unknown';
		case 'count':
		case 'capacity-count':
			return Math.abs(answer - c) === 1 ? 'measure:off-by-one' : 'measure:unknown';
		case 'which-right':
			return answer === 1 - c ? 'measure:gaps-overlaps' : 'measure:unknown';
		case 'unit-size':
			return answer === 1 - c ? 'measure:bigger-unit-more' : 'measure:unknown';
		case 'weigh': {
			if (answer !== 1 - c) return 'measure:unknown';
			const [a, b] = p.things.map((t) => WEIGHTS[t]);
			const heavier = a.weight > b.weight ? 0 : 1;
			const bigLight = WEIGHTS[p.things[heavier]].look < WEIGHTS[p.things[1 - heavier]].look;
			return bigLight ? 'measure:bigger-heavier' : 'measure:more-less-swapped';
		}
		case 'capacity': {
			if (answer !== 1 - c) return 'measure:unknown';
			const more = p.glasses[0] > p.glasses[1] ? 0 : 1;
			const taller = CONTAINERS[p.things[0]].tall > CONTAINERS[p.things[1]].tall ? 0 : 1;
			return taller !== more ? 'measure:taller-more' : 'measure:more-less-swapped';
		}
	}
}

function shuffle<T>(r: () => number, xs: readonly T[]): T[] {
	const out = [...xs];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

const COMPARE_LONG: LongThing[] = ['lapiz', 'cinta', 'serpiente'];
const COMPARE_TALL: TallThing[] = ['torre', 'flor', 'farola'];

/** `n` sizes in lo..hi, each at least 2 apart, in random order. */
function spreadSizes(r: () => number, n: number, lo: number, hi: number): number[] {
	for (;;) {
		const xs = Array.from({ length: n }, () => between(r, lo, hi));
		const s = [...xs].sort((a, b) => a - b);
		if (s.every((x, i) => i === 0 || x - s[i - 1] >= 2)) return xs;
	}
}

/**
 * Two things, aligned at a common start, or (`unaligned`, lengths only) starting at different places
 * with the shorter one sticking out further right: the mistake the Step is about. At most 14 squares wide.
 */
export function generateCompare(seed: number, dim: Dim, ask: Ask, unaligned = false): Extract<MeasureProblem, { type: 'compare' }> {
	const r = rng(seed);
	const pool = dim === 'length' ? COMPARE_LONG : COMPARE_TALL;
	const things = shuffle(r, pool).slice(0, 2) as [Thing, Thing];
	if (!unaligned) return { type: 'compare', dim, things, sizes: spreadSizes(r, 2, 3, 10) as [number, number], starts: [0, 0], ask };
	const long = between(r, 6, 9);
	const short = long - between(r, 2, 3);
	const shortStart = between(r, long - short + 1, 14 - short);
	const longFirst = r() < 0.5;
	return {
		type: 'compare',
		dim: 'length',
		things,
		sizes: longFirst ? [long, short] : [short, long],
		starts: longFirst ? [0, shortStart] : [shortStart, 0],
		ask
	};
}

export function generateOrder(seed: number, ask: Ask | 'middle'): Extract<MeasureProblem, { type: 'order' }> {
	const r = rng(seed);
	return {
		type: 'order',
		things: shuffle(r, COMPARE_LONG) as [LongThing, LongThing, LongThing],
		sizes: spreadSizes(r, 3, 3, 12) as [number, number, number],
		ask
	};
}

/** A thing and its usual unit, at most `max` units long. */
export function generateCount(seed: number, max = 10): Extract<MeasureProblem, { type: 'count' }> {
	const r = rng(seed);
	const m = MEASURED[between(r, 0, MEASURED.length - 1)];
	return { type: 'count', thing: m.thing, unit: m.unit, size: between(r, Math.min(m.lo, max), Math.min(m.hi, max)) };
}

export function generateWhichRight(seed: number): Extract<MeasureProblem, { type: 'which-right' }> {
	const r = rng(seed);
	const m = MEASURED[between(r, 0, MEASURED.length - 1)];
	const size = between(r, Math.max(m.lo, 4), Math.max(m.hi, 6));
	const wrong = r() < 0.5 ? 'gaps' : 'overlap';
	return { type: 'which-right', thing: m.thing, unit: m.unit, size, wrong, off: between(r, 1, 2), right: r() < 0.5 ? 0 : 1 };
}

export function generateUnitSize(seed: number, ask: Ask): Extract<MeasureProblem, { type: 'unit-size' }> {
	const r = rng(seed);
	return {
		type: 'unit-size',
		thing: r() < 0.5 ? 'cinta' : 'estuche',
		cubitos: 2 * between(r, 3, 6),
		units: r() < 0.5 ? ['cubito', 'clip'] : ['clip', 'cubito'],
		ask
	};
}

/** Two things of different weight; `bigLight` forces the bigger-looking one to be the lighter. */
export function generateWeigh(seed: number, ask: Ask, bigLight = false): Extract<MeasureProblem, { type: 'weigh' }> {
	const r = rng(seed);
	for (;;) {
		const [a, b] = shuffle(r, WEIGH_IDS);
		const [x, y] = [WEIGHTS[a], WEIGHTS[b]];
		if (bigLight && Math.sign(x.look - y.look) !== -Math.sign(x.weight - y.weight)) continue;
		if (bigLight && x.look === y.look) continue;
		return { type: 'weigh', things: [a, b], ask };
	}
}

export function generateCapacity(seed: number, ask: Ask): Extract<MeasureProblem, { type: 'capacity' }> {
	const r = rng(seed);
	const [a, b] = shuffle(r, CONTAINER_IDS);
	for (;;) {
		const g: [number, number] = [between(r, CONTAINERS[a].lo, CONTAINERS[a].hi), between(r, CONTAINERS[b].lo, CONTAINERS[b].hi)];
		if (g[0] !== g[1]) return { type: 'capacity', things: [a, b], glasses: g, ask };
	}
}

export function generateCapacityCount(seed: number): Extract<MeasureProblem, { type: 'capacity-count' }> {
	const r = rng(seed);
	const thing = CONTAINER_IDS[between(r, 0, CONTAINER_IDS.length - 1)];
	return { type: 'capacity-count', thing, glasses: between(r, CONTAINERS[thing].lo, CONTAINERS[thing].hi) };
}
