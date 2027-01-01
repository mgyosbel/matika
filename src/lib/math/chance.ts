import type { IconId } from '$lib/widgets/icons';
import { between, rng } from './random';

/** The three words of E4, as answers: seguro, posible, imposible. */
export const SEGURO = 0;
export const POSIBLE = 1;
export const IMPOSIBLE = 2;
export const CLASS_WORDS = ['seguro', 'posible', 'imposible'] as const;

/** Ball colours. Each is drawn with its own fill pattern and letter as well, never colour alone. */
export const COLOURS = ['roja', 'azul', 'verde'] as const;
export type Colour = (typeof COLOURS)[number];
export const PLURAL: Record<Colour, string> = { roja: 'rojas', azul: 'azules', verde: 'verdes' };
export const LETTER: Record<Colour, string> = { roja: 'R', azul: 'A', verde: 'V' };

/** How many balls of each colour a bag holds. */
export type Balls = Record<Colour, number>;

/**
 * A reviewed everyday event: its classification must be true and uncontroversial for a 7-year-old in Spain.
 * `why` is a true reason, shown in the Worked explanation.
 */
export type ChanceEvent = { text: string; cls: number; why: string; icon?: IconId };

export const EVENTS: readonly ChanceEvent[] = [
	{ text: 'Mañana se hará de día.', cls: SEGURO, why: 'Después de cada noche, siempre se hace de día.', icon: 'sol' },
	{ text: 'Después del lunes llegará el martes.', cls: SEGURO, why: 'Después del lunes siempre viene el martes.' },
	{
		text: 'Al tirar un dado saldrá un número del 1 al 6.',
		cls: SEGURO,
		why: 'Un dado solo tiene números del 1 al 6, y siempre sale uno de ellos.',
		icon: 'dado'
	},
	{ text: 'Si sueltas una pelota, caerá hacia abajo.', cls: SEGURO, why: 'Lo que sueltas siempre cae hacia abajo.', icon: 'pelota' },
	{ text: 'Mañana lloverá.', cls: POSIBLE, why: 'Unos días llueve y otros no.', icon: 'lluvia' },
	{ text: 'Al tirar un dado saldrá un 6.', cls: POSIBLE, why: 'Puede salir el 6, pero también puede salir otro número.', icon: 'dado' },
	{ text: 'Mañana hará viento.', cls: POSIBLE, why: 'Unos días hace viento y otros no.', icon: 'viento' },
	{ text: 'Al lanzar una moneda saldrá cara.', cls: POSIBLE, why: 'Puede salir cara, pero también puede salir cruz.' },
	{ text: 'Un perro hablará contigo.', cls: IMPOSIBLE, why: 'Los perros ladran, pero no saben hablar como las personas.' },
	{ text: 'Al tirar un dado saldrá un 7.', cls: IMPOSIBLE, why: 'Un dado solo tiene números del 1 al 6: el 7 no está.', icon: 'dado' },
	{ text: 'Una vaca volará como un pájaro.', cls: IMPOSIBLE, why: 'Las vacas no tienen alas: no pueden volar.', icon: 'vaca' },
	{ text: 'Después del lunes llegará el viernes.', cls: IMPOSIBLE, why: 'Después del lunes siempre viene el martes, nunca el viernes.' }
];

/**
 * An E4 problem.
 * - event: classify an everyday event (answer SEGURO, POSIBLE or IMPOSIBLE).
 * - bag: one ball is taken without looking; classify «sacar una bola <target>».
 * - compare: which of the two colours in `pair` is more (or less) likely; the answer is its index in COLOURS.
 * - design (Paper): draw a bag of `size` balls where «sacar <target>» is `want`; the answer is how many target balls.
 */
export type EventProblem = { type: 'event'; event: number };
export type BagProblem = { type: 'bag'; balls: Balls; target: Colour };
export type CompareProblem = { type: 'compare'; balls: Balls; pair: [Colour, Colour]; ask: 'more' | 'less' };
export type DesignProblem = { type: 'design'; target: Colour; size: number; want: 'seguro' | 'imposible' };
export type ChanceProblem = EventProblem | BagProblem | CompareProblem | DesignProblem;

export const CHANCE_MISTAKES = [
	'chance:posible-as-seguro',
	'chance:unlikely-as-imposible',
	'chance:ignored-counts',
	'chance:imposible-as-posible',
	'chance:seguro-as-posible',
	'chance:design-not-imposible',
	'chance:design-not-seguro',
	'chance:misread'
] as const;
export type ChanceMistake = (typeof CHANCE_MISTAKES)[number];

export const total = (b: Balls) => COLOURS.reduce((s, c) => s + b[c], 0);

/** «1 bola roja», «3 bolas azules». */
export const ballsText = (c: Colour, n: number) => (n === 1 ? `1 bola ${c}` : `${n} bolas ${PLURAL[c]}`);

/** The bag's contents in words: «3 bolas rojas y 1 bola azul». */
export function bagText(b: Balls): string {
	const parts = COLOURS.filter((c) => b[c] > 0).map((c) => ballsText(c, b[c]));
	return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}` : parts[0];
}

/** Seguro only if every ball has the colour, imposible only if none does. */
export function classifyBag(b: Balls, target: Colour): number {
	if (b[target] === 0) return IMPOSIBLE;
	return b[target] === total(b) ? SEGURO : POSIBLE;
}

export function answerOf(p: ChanceProblem): number {
	switch (p.type) {
		case 'event':
			return EVENTS[p.event].cls;
		case 'bag':
			return classifyBag(p.balls, p.target);
		case 'compare': {
			const [a, b] = p.pair;
			const first = p.ask === 'more' ? p.balls[a] > p.balls[b] : p.balls[a] < p.balls[b];
			return COLOURS.indexOf(first ? a : b);
		}
		case 'design':
			return p.want === 'imposible' ? 0 : p.size;
	}
}

const empty = (): Balls => ({ roja: 0, azul: 0, verde: 0 });
const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
const others = (c: Colour) => COLOURS.filter((x) => x !== c);

/** A bag of 3 to 8 balls. `raro` is posible with a single ball of the target colour among many others. */
export function generateBag(seed: number, kind: 'seguro' | 'posible' | 'imposible' | 'raro'): BagProblem {
	const r = rng(seed);
	const target = pick(r, COLOURS);
	const [o1, o2] = others(target);
	const balls = empty();
	if (kind === 'seguro') balls[target] = between(r, 3, 6);
	else if (kind === 'imposible') {
		const [x, y] = r() < 0.5 ? [o1, o2] : [o2, o1];
		balls[x] = between(r, 3, 5);
		balls[y] = between(r, 0, 3);
	} else if (kind === 'raro') {
		balls[target] = 1;
		balls[pick(r, [o1, o2])] = between(r, 4, 7);
	} else {
		balls[target] = between(r, 1, 4);
		balls[o1] = between(r, 2, 3);
		if (r() < 0.4) balls[o2] = 1;
	}
	return { type: 'bag', balls, target };
}

/** Two colours whose counts differ by at least 2, at most 8 balls in all so they fit the bag. */
export function generateCompare(seed: number, ask: 'more' | 'less'): CompareProblem {
	const r = rng(seed);
	const a = pick(r, COLOURS);
	const b = pick(r, others(a));
	const lo = between(r, 1, 3);
	const hi = between(r, lo + 2, 8 - lo);
	const balls = empty();
	const aHigh = r() < 0.5;
	balls[a] = aHigh ? hi : lo;
	balls[b] = aHigh ? lo : hi;
	return { type: 'compare', balls, pair: [a, b], ask };
}

/**
 * An event of the given class from the reviewed list, other than those in `skip`;
 * the same seed with another `nth` gives another event.
 */
export function generateEvent(seed: number, cls: number, nth = 0, skip: readonly number[] = []): EventProblem {
	const ids = EVENTS.flatMap((e, i) => (e.cls === cls && !skip.includes(i) ? [i] : []));
	return { type: 'event', event: ids[(Math.floor(rng(seed)() * ids.length) + nth) % ids.length] };
}

export function generateDesign(seed: number, want: 'seguro' | 'imposible'): DesignProblem {
	const r = rng(seed);
	return { type: 'design', target: pick(r, COLOURS), size: between(r, 4, 6), want };
}

/** The Diagnosed mistake behind a wrong answer. */
export function diagnoseChance(p: ChanceProblem, answer: number): ChanceMistake {
	const c = answerOf(p);
	switch (p.type) {
		case 'compare':
			return 'chance:ignored-counts';
		case 'design':
			return p.want === 'imposible' ? 'chance:design-not-imposible' : 'chance:design-not-seguro';
		default:
			if (c === POSIBLE && answer === SEGURO) return 'chance:posible-as-seguro';
			if (c === POSIBLE && answer === IMPOSIBLE) return 'chance:unlikely-as-imposible';
			if (c === IMPOSIBLE && answer === POSIBLE) return 'chance:imposible-as-posible';
			if (c === SEGURO && answer === POSIBLE) return 'chance:seguro-as-posible';
			return 'chance:misread';
	}
}
