import { type ClockTime } from './clock';
import { between, rng } from './random';

/**
 * Duración (M10): how long things last, elapsed time between two clock times, and changing hours to
 * minutes and minutes to seconds. Every time is a 12-hour clock time from 1:00 to 11:55, as on M4's
 * digital clock, so nothing crosses noon or midnight; every duration is a whole number of minutes.
 */

/** A story a word problem is told in: the school timetable, a recipe, a match, a film. */
export type Story = 'clase' | 'receta' | 'partido' | 'pelicula';

/** Something whose length a Learner estimates: in seconds, minutes or hours. */
export type Thing = 'palmada' | 'estornudo' | 'dientes' | 'ducha' | 'pelicula' | 'cole' | 'noche' | 'semaforo';

/** 0 seconds, 1 minutes, 2 hours: the answer to a `unit` problem. */
export const TIME_UNITS = ['segundos', 'minutos', 'horas'] as const;

export const THINGS: Record<Thing, { name: string; n: number; unit: 0 | 1 | 2 }> = {
	palmada: { name: 'dar una palmada', n: 1, unit: 0 },
	estornudo: { name: 'un estornudo', n: 2, unit: 0 },
	semaforo: { name: 'cruzar un paso de cebra', n: 10, unit: 0 },
	dientes: { name: 'lavarte los dientes', n: 3, unit: 1 },
	ducha: { name: 'darte una ducha', n: 10, unit: 1 },
	pelicula: { name: 'una película', n: 2, unit: 2 },
	cole: { name: 'un día de cole', n: 5, unit: 2 },
	noche: { name: 'dormir por la noche', n: 9, unit: 2 }
};

export type DurationProblem =
	/** Two clock times; how long from one to the other? Answer: minutes. `words` says the times as «las diez y media». */
	| { type: 'elapsed'; from: ClockTime; to: ClockTime; options: number[]; story?: Story; words?: true }
	/** A start time and a duration; when does it end? Answer: the end time in minutes from 0:00. */
	| { type: 'end'; from: ClockTime; minutes: number; options: number[]; story?: Story }
	/** An end time and a duration; when did it start? Answer: the start time in minutes from 0:00. */
	| { type: 'start'; to: ClockTime; minutes: number; options: number[]; story?: Story }
	/** n h and m min to minutes, or n min and m s to seconds. Answer: typed. */
	| { type: 'convert'; what: 'h-min' | 'min-s'; n: number; m: number }
	/** A number of minutes; which hours and minutes is it? Answer: minutes. */
	| { type: 'split'; minutes: number; options: number[] }
	/** How long something lasts: about n seconds, minutes or hours? Answer: an index in TIME_UNITS. */
	| { type: 'unit'; thing: Thing; options: number[] };

export type DurationType = DurationProblem['type'];

/**
 * How the times of an elapsed, end or start problem relate: whole hours, within one hour, crossing
 * the hour (under 1 h), long (over 1 h, crossing the hour) or quarter hours said in words.
 */
export type DurationKind = 'hours' | 'within' | 'cross' | 'long' | 'quarter';

/** Listed in diagnosis precedence: base 100 first. */
export const DURATION_MISTAKES = [
	'duration:base-100',
	'duration:hours-only',
	'duration:no-carry',
	'duration:swapped',
	'duration:hundred',
	'duration:wrong-unit',
	'duration:count-on',
	'duration:convert'
] as const;
export type DurationMistake = (typeof DURATION_MISTAKES)[number];

const NBSP = '\u00a0';

/** «45 min», «1 h», «1 h y 30 min» (ADR 0001): from 60 minutes on, always in hours and minutes. */
export function dur(n: number): string {
	const h = Math.floor(n / 60);
	const m = n % 60;
	if (!h) return `${m}${NBSP}min`;
	return m ? `${h}${NBSP}h y ${m}${NBSP}min` : `${h}${NBSP}h`;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** «1 minuto», «1 hora y 30 minutos»: for questions read aloud. */
export function durWords(n: number): string {
	const h = Math.floor(n / 60);
	const m = n % 60;
	const mins = plural(m, 'minuto', 'minutos');
	if (!h) return mins;
	const hours = plural(h, 'hora', 'horas');
	return m ? `${hours} y ${mins}` : hours;
}

export const minutesOf = ({ h, m }: ClockTime) => h * 60 + m;
export const timeAt = (n: number): ClockTime => ({ h: Math.floor(n / 60), m: n % 60 });

/** The count-on hops from one time to another: whole hours first, then 5 minutes at a time. */
export function hops(from: number, to: number): number[] {
	const out = [from];
	let at = from;
	while (at + 60 <= to) out.push((at += 60));
	while (at < to) out.push((at += 5));
	return out;
}

export function rightAnswer(p: DurationProblem): number {
	switch (p.type) {
		case 'elapsed':
			return minutesOf(p.to) - minutesOf(p.from);
		case 'end':
			return minutesOf(p.from) + p.minutes;
		case 'start':
			return minutesOf(p.to) - p.minutes;
		case 'convert':
			return p.n * 60 + p.m;
		case 'split':
			return p.minutes;
		case 'unit':
			return THINGS[p.thing].unit;
	}
}

export const isCorrectDuration = (p: DurationProblem, answer: number) => answer === rightAnswer(p);

/** The time a Learner gets by moving the hour by whole hours only, or by not carrying the hour. */
function slips(p: Extract<DurationProblem, { type: 'end' | 'start' }>) {
	const sign = p.type === 'end' ? 1 : -1;
	const known = p.type === 'end' ? p.from : p.to;
	const h = Math.floor(p.minutes / 60);
	const m = p.minutes % 60;
	return {
		hoursOnly: minutesOf(known) + sign * h * 60,
		noCarry: (known.h + sign * h) * 60 + ((((known.m + sign * m) % 60) + 60) % 60),
		swapped: minutesOf(known) - sign * p.minutes
	};
}

/** What a Learner gets subtracting the times as if an hour had 100 minutes: 11:20 − 10:45 = 75. */
const base100 = (from: ClockTime, to: ClockTime) => (to.h - from.h) * 100 + to.m - from.m;
const hoursOnly = (from: ClockTime, to: ClockTime) => (to.h - from.h) * 60;
/** What a Learner gets taking 1 h as 100 min (or 1 min as 100 s). */
const hundred = (n: number, m: number) => n * 100 + m;
/** 130 min split as if 1 h were 100 min: 1 h y 30 min. */
const splitHundred = (n: number) => (n >= 100 && n % 100 < 60 ? Math.floor(n / 100) * 60 + (n % 100) : null);

export function diagnoseDuration(p: DurationProblem, answer: number): DurationMistake {
	switch (p.type) {
		case 'elapsed':
			if (p.from.h !== p.to.h && answer === base100(p.from, p.to)) return 'duration:base-100';
			if (answer === hoursOnly(p.from, p.to)) return 'duration:hours-only';
			return 'duration:count-on';
		case 'end':
		case 'start': {
			const s = slips(p);
			if (p.minutes >= 60 && answer === s.hoursOnly) return 'duration:hours-only';
			if (answer === s.noCarry) return 'duration:no-carry';
			if (answer === s.swapped) return 'duration:swapped';
			return 'duration:count-on';
		}
		case 'convert':
			return answer === hundred(p.n, p.m) ? 'duration:hundred' : 'duration:convert';
		case 'split':
			return answer === splitHundred(p.minutes) ? 'duration:hundred' : 'duration:convert';
		case 'unit':
			return 'duration:wrong-unit';
	}
}

/** Wrong values worth offering, the likeliest mistake first; never the right value or an impossible one. */
export function wrongValues(p: DurationProblem): number[] {
	const right = rightAnswer(p);
	let list: (number | null)[];
	let ok = (v: number) => v > 0;
	switch (p.type) {
		case 'elapsed':
			list = [p.from.h !== p.to.h ? base100(p.from, p.to) : null, hoursOnly(p.from, p.to), right + 10, right - 10, right + 5, right + 60];
			break;
		case 'end':
		case 'start': {
			const s = slips(p);
			list = [s.noCarry, s.swapped, p.minutes >= 60 ? s.hoursOnly : null, right + 10, right - 10, right + 60];
			ok = (v) => v >= 60 && v < 720 && v % 5 === 0;
			break;
		}
		case 'split':
			list = [splitHundred(p.minutes), right - 10, right + 10, right - 20];
			break;
		case 'unit':
			list = [0, 1, 2];
			ok = () => true;
			break;
		case 'convert':
			list = [hundred(p.n, p.m)];
	}
	const out: number[] = [];
	for (const v of list) if (v !== null && v !== right && ok(v) && !out.includes(v)) out.push(v);
	return out;
}

/** The first wrong value and one more at random, shuffled with the right one. */
function pickOptions(r: () => number, right: number, wrongs: number[]): number[] {
	const out = [right, wrongs[0], wrongs[1 + between(r, 0, wrongs.length - 2)]];
	for (let i = out.length - 1; i > 0; i--) {
		const j = between(r, 0, i);
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

const five = (r: () => number, lo: number, hi: number) => 5 * between(r, lo / 5, hi / 5);

/** Two times `kind` apart, both from 1:00 to 11:55. */
function times(r: () => number, kind: DurationKind): [ClockTime, ClockTime] {
	switch (kind) {
		case 'hours': {
			const k = between(r, 1, 3);
			const h = between(r, 1, 11 - k);
			const m = five(r, 0, 55);
			return [
				{ h, m },
				{ h: h + k, m }
			];
		}
		case 'within': {
			const h = between(r, 1, 11);
			const a = five(r, 0, 40);
			return [
				{ h, m: a },
				{ h, m: five(r, a + 10, 55) }
			];
		}
		case 'cross':
		case 'long': {
			const k = kind === 'cross' ? 1 : 2;
			const h = between(r, 1, 11 - k);
			const a = five(r, 30, 55);
			return [
				{ h, m: a },
				{ h: h + k, m: five(r, 5, a - 5) }
			];
		}
		case 'quarter': {
			const k = between(r, 1, 2);
			const h = between(r, 1, 11 - k);
			const q = () => 15 * between(r, 0, 3);
			const a = q();
			let b = q();
			if (k === 1 && b === a) b = (a + 15) % 60;
			return [
				{ h, m: a },
				{ h: h + k, m: b }
			];
		}
	}
}

export function generateDuration(
	seed: number,
	{ type, kind = 'cross', story, what = 'h-min' }: { type: DurationType; kind?: DurationKind; story?: Story; what?: 'h-min' | 'min-s' }
): DurationProblem {
	const r = rng(seed);
	const tell = story ? { story } : {};
	let p: DurationProblem;
	switch (type) {
		case 'elapsed': {
			const [from, to] = times(r, kind);
			p = { type, from, to, options: [], ...tell, ...(kind === 'quarter' ? { words: true as const } : {}) };
			break;
		}
		case 'end':
		case 'start': {
			const [from, to] = times(r, kind);
			const minutes = minutesOf(to) - minutesOf(from);
			p = type === 'end' ? { type, from, minutes, options: [], ...tell } : { type, to, minutes, options: [], ...tell };
			break;
		}
		case 'convert':
			return { type, what, n: between(r, 1, 3), m: between(r, 0, 1) ? five(r, 10, 50) : 0 };
		case 'split': {
			const n = between(r, 0, 1) ? five(r, 65, 95) : five(r, 100, 155);
			p = { type, minutes: n % 60 === 0 ? n + 5 : n, options: [] };
			break;
		}
		case 'unit': {
			const things = Object.keys(THINGS) as Thing[];
			const thing = things[between(r, 0, things.length - 1)];
			const order = [0, 1, 2];
			for (let i = 2; i > 0; i--) {
				const j = between(r, 0, i);
				[order[i], order[j]] = [order[j], order[i]];
			}
			return { type, thing, options: order };
		}
	}
	p.options = pickOptions(r, rightAnswer(p), wrongValues(p));
	return p;
}
