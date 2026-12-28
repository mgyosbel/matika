import { between, rng } from './random';

/** La hora (M3): reading and setting an analogue clock at en punto, y cuarto, y media and menos cuarto, 12-hour only. */

/** A time on a 12-hour clock: h from 1 to 12, m in minutes. M3 uses only quarter hours. */
export type ClockTime = { h: number; m: number };

/**
 * Where the hands point, in degrees clockwise from the 12. This is the clock Activity's answer: a
 * read time is the hands of that time, a set clock is its hands, and a chosen clock is its picture.
 */
export type Hands = { hour: number; minute: number };

export type ClockShow = 'phrase' | 'digital';

export type ClockProblem =
	/** A clock face; choose what time it says, in words. */
	| { type: 'read'; time: ClockTime; options: ClockTime[] }
	/** A clock face; choose the digital clock that says the same. */
	| { type: 'digital'; time: ClockTime; options: ClockTime[] }
	/** A time in words or digits; set the hands. */
	| { type: 'set'; time: ClockTime; show: ClockShow }
	/** A time in words or digits; choose the clock face that shows it. */
	| { type: 'pick'; time: ClockTime; show: ClockShow; options: Hands[] };

export type ClockType = ClockProblem['type'];

export const CLOCK_MISTAKES = [
	'clock:swapped-hands',
	'clock:menos-cuarto-hour',
	'clock:hour-on-number',
	'clock:hour-next',
	'clock:minute-hand',
	'clock:hour-hand'
] as const;
export type ClockMistake = (typeof CLOCK_MISTAKES)[number];

export const QUARTERS = [0, 15, 30, 45] as const;

const HOURS = ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once'];

/** 1–12, wrapping 13 to 1 and 0 to 12. */
export const wrapHour = (h: number) => ((((h - 1) % 12) + 12) % 12) + 1;
export const nextHour = (h: number) => wrapHour(h + 1);
export const prevHour = (h: number) => wrapHour(h - 1);

export const hourWord = (h: number) => HOURS[h % 12];
/** «la una», «las dos». */
export const theHour = (h: number) => (wrapHour(h) === 1 ? 'la una' : `las ${hourWord(h)}`);

/** How the time is said in Spain: «las tres y cuarto», «las cuatro menos cuarto» (with the next hour). */
export function phrase({ h, m }: ClockTime): string {
	switch (m) {
		case 0:
			return `${theHour(h)} en punto`;
		case 15:
			return `${theHour(h)} y cuarto`;
		case 30:
			return `${theHour(h)} y media`;
		case 45:
			return `${theHour(nextHour(h))} menos cuarto`;
	}
	return m < 30 ? `${theHour(h)} y ${m}` : `${theHour(nextHour(h))} menos ${60 - m}`;
}

/** A 12-hour digital clock: «3:00», «12:45». */
export const digital = ({ h, m }: ClockTime) => `${h}:${String(m).padStart(2, '0')}`;

const norm = (a: number) => ((a % 360) + 360) % 360;
const same = (a: number, b: number) => Math.abs(norm(a) - norm(b)) < 0.01;
export const sameHands = (a: Hands, b: Hands) => same(a.hour, b.hour) && same(a.minute, b.minute);

/** The hands of a real clock: the hour hand moves on half a degree a minute, so it sits between numbers. */
export const handsOf = ({ h, m }: ClockTime): Hands => ({ hour: (h % 12) * 30 + m / 2, minute: m * 6 });

/** The time a clock's hands show, reading the hour as the last number the hour hand has passed. */
export function timeOf({ hour, minute }: Hands): ClockTime {
	const m = Math.round(norm(minute) / 6) % 60;
	return { h: wrapHour(Math.round((norm(hour) - m / 2) / 30)), m };
}

/** Setting a clock: the long hand on number `minuteAt`, the hour hand on `hour` moved on by those minutes. */
export const setHands = (hour: number, minuteAt: number): Hands => handsOf({ h: wrapHour(hour), m: (minuteAt % 12) * 5 });

export const isCorrectClock = (p: ClockProblem, answer: Hands) => sameHands(answer, handsOf(p.time));

/** The time a Learner who swaps the hands would set or read: the hour taken from the long hand and the minutes from the short one. */
const swappedTime = ({ h, m }: ClockTime): ClockTime => ({ h: wrapHour(m / 5), m: (h % 12) * 5 });
const eq = (a: ClockTime, b: ClockTime) => a.h === b.h && a.m === b.m;

export function diagnoseClock(p: ClockProblem, answer: Hands): ClockMistake {
	const right = handsOf(p.time);
	if (same(answer.hour, right.minute) && same(answer.minute, right.hour)) return 'clock:swapped-hands';
	if (same(answer.hour % 30, 0) && !same(answer.minute, 0)) return 'clock:hour-on-number';
	const t = timeOf(answer);
	const { h, m } = p.time;
	if (m === 45 && t.m === 45 && (t.h === prevHour(h) || t.h === nextHour(h))) return 'clock:menos-cuarto-hour';
	if (eq(t, swappedTime(p.time))) return 'clock:swapped-hands';
	if ((m === 15 || m === 30) && t.m === m && t.h === nextHour(h)) return 'clock:hour-next';
	if (t.h === h && t.m !== m) return 'clock:minute-hand';
	return 'clock:hour-hand';
}

const isQuarter = (t: ClockTime) => (QUARTERS as readonly number[]).includes(t.m);

/** Wrong times worth offering, the likeliest mistake first; quarter hours only. */
function wrongTimes(time: ClockTime): ClockTime[] {
	const { h, m } = time;
	const swapped = swappedTime(time);
	const list =
		m === 45
			? [{ h: prevHour(h), m: 45 }, { h, m: 15 }, swapped, { h: nextHour(h), m: 45 }]
			: m === 0
				? [{ h, m: 30 }, swapped, { h: prevHour(h), m: 0 }, { h: nextHour(h), m: 0 }]
				: [{ h: nextHour(h), m }, swapped, { h, m: m === 30 ? 0 : 45 }, { h: prevHour(h), m }];
	return list.filter((t) => isQuarter(t) && !eq(t, time));
}

/** Wrong clock faces: the hour hand on the number, the hands swapped, then wrong times. */
function wrongFaces(time: ClockTime): Hands[] {
	const right = handsOf(time);
	const onNumber = { hour: (time.m === 45 ? nextHour(time.h) % 12 : time.h % 12) * 30, minute: right.minute };
	const list = [...(time.m ? [onNumber] : []), { hour: right.minute, minute: right.hour }, ...wrongTimes(time).map(handsOf)];
	return list.filter((x) => !sameHands(x, right));
}

/** The first wrong option and one more at random, distinct, shuffled with the right one. */
function pickOptions<T>(r: () => number, right: T, wrongs: T[], key: (x: T) => string): T[] {
	const unique = wrongs.filter((x, i) => wrongs.findIndex((y) => key(y) === key(x)) === i && key(x) !== key(right));
	const second = unique[1 + between(r, 0, unique.length - 2)];
	const out = [right, unique[0], second];
	for (let i = out.length - 1; i > 0; i--) {
		const j = between(r, 0, i);
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

export function generateClock(
	seed: number,
	{ type, minutes, show = 'phrase' }: { type: ClockType; minutes: readonly number[]; show?: ClockShow }
): ClockProblem {
	const r = rng(seed);
	const time = { h: between(r, 1, 12), m: minutes[between(r, 0, minutes.length - 1)] };
	switch (type) {
		case 'read':
		case 'digital':
			return { type, time, options: pickOptions(r, time, wrongTimes(time), digital) };
		case 'set':
			return { type, time, show };
		case 'pick':
			return { type, time, show, options: pickOptions(r, handsOf(time), wrongFaces(time), (x) => `${norm(x.hour)}/${norm(x.minute)}`) };
	}
}
