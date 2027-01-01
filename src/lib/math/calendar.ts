import { between, rng } from './random';

/** The calendar (M5): days of the week, months, seasons and reading a monthly calendar. Weekdays count from lunes = 0; months from enero = 1. */

/** The week starts on lunes, as in Spain. Names are lowercase (RAE). */
export const WEEKDAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'] as const;
export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'] as const;
/** Northern-hemisphere seasons, from primavera; each starts around `start` (day, month). */
export const SEASONS = [
	{ name: 'primavera', start: [21, 3] },
	{ name: 'verano', start: [21, 6] },
	{ name: 'otoño', start: [23, 9] },
	{ name: 'invierno', start: [21, 12] }
] as const;

export const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const daysInMonth = (y: number, m: number) => (m === 2 && isLeap(y) ? 29 : LENGTHS[m - 1]);

/** The weekday of a Gregorian date, lunes = 0 (Sakamoto's method). */
export function weekday(y: number, m: number, d: number): number {
	const t = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
	const yy = m < 3 ? y - 1 : y;
	const sunday0 = (yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) + t[m - 1] + d) % 7;
	return (sunday0 + 6) % 7;
}

/** The season of a date (index in SEASONS). */
export function seasonOf(m: number, d: number): number {
	const after = (s: number) => m > SEASONS[s].start[1] || (m === SEASONS[s].start[1] && d >= SEASONS[s].start[0]);
	for (let s = 3; s >= 0; s--) if (after(s)) return s;
	return 3;
}

/** How many times weekday `day` falls in a month. */
export const countWeekday = (y: number, m: number, day: number) =>
	Array.from({ length: daysInMonth(y, m) }, (_, i) => weekday(y, m, i + 1)).filter((w) => w === day).length;

export const wrap7 = (n: number) => ((n % 7) + 7) % 7;
export const wrap12 = (n: number) => ((((n - 1) % 12) + 12) % 12) + 1;

export type CalendarProblem =
	/** Which weekday is `shift` days from `from`? `today` asks it as «Hoy es…; ¿qué día será mañana?». Answered with the weekday. */
	| { type: 'weekday'; from: number; shift: number; today: boolean; options: number[] }
	/** Which is the first day of the week? Answered with the weekday. */
	| { type: 'week-first'; options: number[] }
	/** Which place (1–7) has this weekday in the week? */
	| { type: 'week-position'; day: number }
	/** The month just after (shift 1) or before (shift −1). Answered with the month. */
	| { type: 'month-shift'; month: number; shift: 1 | -1; options: number[] }
	/** Which place (1–12) has this month? */
	| { type: 'month-position'; month: number }
	/** How many days has this month (in this year)? Answered with the number of days. */
	| { type: 'month-days'; month: number; year: number; options: number[] }
	/** Which season is this date in? Answered with the season index. */
	| { type: 'season'; month: number; day: number; options: number[] }
	/** On a calendar of a month: which weekday is the `date`? Answered with the weekday. */
	| { type: 'grid-weekday'; year: number; month: number; date: number; options: number[] }
	/** On a calendar of a month: how many of weekday `day` are there? */
	| { type: 'grid-count'; year: number; month: number; day: number }
	/** On a calendar of a month: today is the `date`; which date is `shift` days later? */
	| { type: 'date-shift'; year: number; month: number; date: number; shift: number };

export const CALENDAR_MISTAKES = [
	'calendar:sunday-first',
	'calendar:counted-today',
	'calendar:before-after',
	'calendar:off-by-one',
	'calendar:month-order',
	'calendar:month-length',
	'calendar:leap-year',
	'calendar:date-weekday',
	'calendar:season',
	'calendar:unknown'
] as const;
export type CalendarMistake = (typeof CALENDAR_MISTAKES)[number];

export function answerOf(p: CalendarProblem): number {
	switch (p.type) {
		case 'weekday':
			return wrap7(p.from + p.shift);
		case 'week-first':
			return 0;
		case 'week-position':
			return p.day + 1;
		case 'month-shift':
			return wrap12(p.month + p.shift);
		case 'month-position':
			return p.month;
		case 'month-days':
			return daysInMonth(p.year, p.month);
		case 'season':
			return seasonOf(p.month, p.day);
		case 'grid-weekday':
			return weekday(p.year, p.month, p.date);
		case 'grid-count':
			return countWeekday(p.year, p.month, p.day);
		case 'date-shift':
			return p.date + p.shift;
	}
}

/** The values offered, in calendar order; null when the answer is typed. */
export const optionsOf = (p: CalendarProblem): number[] | null => ('options' in p ? p.options : null);

export const isCorrectCalendar = (p: CalendarProblem, answer: number) => answer === answerOf(p);

/** «As if the 1 were a lunes»: the weekday a date would have then. */
export const asIfFirstMonday = (date: number) => wrap7(date - 1);

export function diagnoseCalendar(p: CalendarProblem, a: number): CalendarMistake {
	const c = answerOf(p);
	if (a === c) return 'calendar:unknown';
	switch (p.type) {
		case 'weekday': {
			const sign = Math.sign(p.shift);
			if (a === wrap7(p.from + p.shift - sign)) return 'calendar:counted-today';
			// Far shifts wrap round the week, so «the other way» only reads as a mistake for ayer, mañana and two days.
			if (Math.abs(p.shift) <= 2 && a === wrap7(p.from - p.shift)) return 'calendar:before-after';
			if (a === wrap7(c + sign)) return 'calendar:off-by-one';
			return 'calendar:unknown';
		}
		case 'week-first':
			return a === 6 ? 'calendar:sunday-first' : 'calendar:unknown';
		case 'week-position':
			// Counting from domingo puts every day one place later (and domingo first), so one too many always
			// reads as sunday-first; off-by-one is left for one too few.
			if (a === wrap7(p.day + 1) + 1) return 'calendar:sunday-first';
			return Math.abs(a - c) === 1 ? 'calendar:off-by-one' : 'calendar:unknown';
		case 'month-shift':
			return a === wrap12(p.month - p.shift) ? 'calendar:before-after' : 'calendar:month-order';
		case 'month-position':
			return 'calendar:month-order';
		case 'month-days':
			return p.month === 2 && (a === 28 || a === 29) ? 'calendar:leap-year' : 'calendar:month-length';
		case 'season':
			return 'calendar:season';
		case 'grid-weekday':
			if (a === asIfFirstMonday(p.date)) return 'calendar:date-weekday';
			return a === wrap7(c + 1) || a === wrap7(c - 1) ? 'calendar:off-by-one' : 'calendar:unknown';
		case 'grid-count':
			return Math.abs(a - c) === 1 ? 'calendar:off-by-one' : 'calendar:unknown';
		case 'date-shift':
			if (a === c - 1) return 'calendar:counted-today';
			return a === c + 1 ? 'calendar:off-by-one' : 'calendar:unknown';
	}
}

const pick = <T>(r: () => number, xs: readonly T[]): T => xs[between(r, 0, xs.length - 1)];
const year = (r: () => number) => between(r, 2025, 2032);

/** The correct answer once, then the likely mistakes, filled up to `n` from `pool`, in calendar order. */
function choices(r: () => number, correct: number, likely: number[], pool: number[], n = 4): number[] {
	const out = [correct];
	for (const x of likely) if (out.length < n && !out.includes(x)) out.push(x);
	while (out.length < n) {
		const x = pick(r, pool);
		if (!out.includes(x)) out.push(x);
	}
	return out.sort((a, b) => a - b);
}

const DAYS = [0, 1, 2, 3, 4, 5, 6];
const MONTH_IDS = Array.from({ length: 12 }, (_, i) => i + 1);

export function generateWeekday(seed: number, o: { shifts: number[]; today: boolean }): Extract<CalendarProblem, { type: 'weekday' }> {
	const r = rng(seed);
	const from = between(r, 0, 6);
	const shift = pick(r, o.shifts);
	const sign = Math.sign(shift);
	const c = wrap7(from + shift);
	return {
		type: 'weekday',
		from,
		shift,
		today: o.today,
		options: choices(r, c, [wrap7(c - sign), Math.abs(shift) <= 2 ? wrap7(from - shift) : wrap7(c + sign), wrap7(c + sign)], DAYS)
	};
}

export function generateWeekFirst(seed: number): Extract<CalendarProblem, { type: 'week-first' }> {
	return { type: 'week-first', options: choices(rng(seed), 0, [6], DAYS, 3) };
}

export const generateWeekPosition = (seed: number): Extract<CalendarProblem, { type: 'week-position' }> => ({
	type: 'week-position',
	day: between(rng(seed), 1, 6)
});

export function generateMonthShift(seed: number): Extract<CalendarProblem, { type: 'month-shift' }> {
	const r = rng(seed);
	const month = between(r, 1, 12);
	const shift = r() < 0.5 ? 1 : -1;
	const c = wrap12(month + shift);
	return { type: 'month-shift', month, shift, options: choices(r, c, [wrap12(month - shift), wrap12(c + shift)], MONTH_IDS) };
}

export const generateMonthPosition = (seed: number): Extract<CalendarProblem, { type: 'month-position' }> => ({
	type: 'month-position',
	month: between(rng(seed), 2, 12)
});

/** `february` forces febrero, in a leap year (2028 or 2032) half of the time. */
export function generateMonthDays(seed: number, february = false): Extract<CalendarProblem, { type: 'month-days' }> {
	const r = rng(seed);
	const month = february ? 2 : pick(r, [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
	const y = february ? (r() < 0.5 ? pick(r, [2028, 2032]) : pick(r, [2025, 2026, 2027, 2029, 2030, 2031])) : year(r);
	return { type: 'month-days', month, year: y, options: [28, 29, 30, 31] };
}

export function generateSeason(seed: number): Extract<CalendarProblem, { type: 'season' }> {
	const r = rng(seed);
	const month = between(r, 1, 12);
	const day = [3, 6, 9, 12].includes(month) ? (r() < 0.5 ? between(r, 1, 12) : between(r, 28, 30)) : between(r, 1, 28);
	return { type: 'season', month, day, options: [0, 1, 2, 3] };
}

export function generateGridWeekday(seed: number): Extract<CalendarProblem, { type: 'grid-weekday' }> {
	const r = rng(seed);
	const y = year(r);
	const month = between(r, 1, 12);
	const date = between(r, 8, 28);
	const c = weekday(y, month, date);
	return { type: 'grid-weekday', year: y, month, date, options: choices(r, c, [asIfFirstMonday(date), wrap7(c + 1), wrap7(c - 1)], DAYS) };
}

export function generateGridCount(seed: number): Extract<CalendarProblem, { type: 'grid-count' }> {
	const r = rng(seed);
	return { type: 'grid-count', year: year(r), month: between(r, 1, 12), day: between(r, 0, 6) };
}

export function generateDateShift(seed: number): Extract<CalendarProblem, { type: 'date-shift' }> {
	const r = rng(seed);
	const y = year(r);
	const month = between(r, 1, 12);
	const shift = between(r, 2, 7);
	return { type: 'date-shift', year: y, month, date: between(r, 1, daysInMonth(y, month) - shift), shift };
}
