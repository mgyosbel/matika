import { describe, expect, it } from 'vitest';
import {
	answerOf,
	CALENDAR_MISTAKES,
	daysInMonth,
	diagnoseCalendar,
	generateDateShift,
	generateGridCount,
	generateGridWeekday,
	generateMonthDays,
	generateMonthShift,
	generateSeason,
	generateWeekday,
	isLeap,
	MONTHS,
	optionsOf,
	seasonOf,
	weekday,
	WEEKDAYS,
	type CalendarProblem
} from './calendar';

describe('calendar maths', () => {
	it('starts the week on lunes and writes names in lowercase', () => {
		expect(WEEKDAYS[0]).toBe('lunes');
		expect(WEEKDAYS[6]).toBe('domingo');
		expect(MONTHS[0]).toBe('enero');
		for (const n of [...WEEKDAYS, ...MONTHS]) expect(n).toBe(n.toLowerCase());
	});

	it('knows leap years', () => {
		expect([2024, 2028, 2000, 1996].map(isLeap)).toEqual([true, true, true, true]);
		expect([2025, 2026, 1900, 2100].map(isLeap)).toEqual([false, false, false, false]);
	});

	it('knows the days in each month', () => {
		expect(Array.from({ length: 12 }, (_, i) => daysInMonth(2027, i + 1))).toEqual([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
		expect(daysInMonth(2028, 2)).toBe(29);
		expect(daysInMonth(1900, 2)).toBe(28);
		expect(daysInMonth(2000, 2)).toBe(29);
	});

	it('gives the weekday of known dates, lunes = 0', () => {
		expect(weekday(2000, 1, 1)).toBe(5); // sábado
		expect(weekday(1978, 12, 6)).toBe(2); // miércoles: la Constitución
		expect(weekday(1969, 7, 20)).toBe(6); // domingo
		expect(weekday(2024, 2, 29)).toBe(3); // jueves
		expect(weekday(2026, 12, 25)).toBe(4); // viernes
		expect(weekday(2027, 1, 1)).toBe(4); // viernes
		expect(weekday(2028, 3, 1)).toBe(2); // miércoles, after a 29 de febrero
		expect(weekday(2100, 3, 1)).toBe(0); // lunes, 2100 is not leap
	});

	it('puts dates in their season, Spain dates', () => {
		expect(seasonOf(1, 10)).toBe(3);
		expect(seasonOf(3, 10)).toBe(3);
		expect(seasonOf(3, 28)).toBe(0);
		expect(seasonOf(7, 4)).toBe(1);
		expect(seasonOf(9, 30)).toBe(2);
		expect(seasonOf(12, 28)).toBe(3);
	});
});

const all = (gen: (s: number) => CalendarProblem) => Array.from({ length: 200 }, (_, s) => gen(s));

describe('calendar problems', () => {
	const gens: ((s: number) => CalendarProblem)[] = [
		(s) => generateWeekday(s, { shifts: [1, -1], today: false }),
		(s) => generateWeekday(s, { shifts: [1, -1, 2, -2], today: true }),
		(s) => generateWeekday(s, { shifts: [3, 4, 5, 6], today: true }),
		(s) => generateMonthShift(s),
		(s) => generateMonthDays(s),
		(s) => generateSeason(s),
		(s) => generateGridWeekday(s),
		(s) => generateGridCount(s),
		(s) => generateDateShift(s)
	];

	it('offers the correct answer exactly once and distinct options', () => {
		for (const g of gens)
			for (const p of all(g)) {
				const o = optionsOf(p);
				if (!o) continue;
				expect(new Set(o).size).toBe(o.length);
				expect(o.filter((v) => v === answerOf(p))).toHaveLength(1);
			}
	});

	it('keeps season dates clear of the change-over', () => {
		for (const p of all(generateSeason)) {
			if (p.type !== 'season') continue;
			if ([3, 6, 9, 12].includes(p.month)) expect(p.day <= 12 || p.day >= 28).toBe(true);
		}
	});

	it('stays in the month and in a fixed range of years', () => {
		for (const p of [...all(generateGridWeekday), ...all(generateGridCount), ...all(generateDateShift)]) {
			if (!('year' in p)) continue;
			expect(p.year).toBeGreaterThanOrEqual(2025);
			expect(p.year).toBeLessThanOrEqual(2032);
			if (p.type === 'date-shift') expect(p.date + p.shift).toBeLessThanOrEqual(daysInMonth(p.year, p.month));
		}
	});

	it('asks febrero in a leap year about half of the time', () => {
		const leap = all((s) => generateMonthDays(s, true)).filter((p) => p.type === 'month-days' && isLeap(p.year)).length;
		expect(leap).toBeGreaterThan(70);
		expect(leap).toBeLessThan(130);
	});

	it('is deterministic', () => {
		for (const g of gens) expect(g(7)).toEqual(g(7));
	});
});

describe('diagnoseCalendar', () => {
	it('spots a week that starts on domingo', () => {
		expect(diagnoseCalendar({ type: 'week-first', options: [0, 2, 6] }, 6)).toBe('calendar:sunday-first');
		expect(diagnoseCalendar({ type: 'week-position', day: 2 }, 4)).toBe('calendar:sunday-first');
		expect(diagnoseCalendar({ type: 'week-position', day: 6 }, 1)).toBe('calendar:sunday-first');
		// One too many is always sunday-first; one too few is off-by-one.
		expect(diagnoseCalendar({ type: 'week-position', day: 2 }, 2)).toBe('calendar:off-by-one');
		expect(diagnoseCalendar({ type: 'week-position', day: 6 }, 6)).toBe('calendar:off-by-one');
	});

	it('spots counting today and swapping before and after', () => {
		const p: CalendarProblem = { type: 'weekday', from: 0, shift: 3, today: true, options: [0, 2, 3, 4] };
		expect(diagnoseCalendar(p, 2)).toBe('calendar:counted-today');
		expect(diagnoseCalendar(p, 4)).toBe('calendar:off-by-one');
		const back: CalendarProblem = { type: 'weekday', from: 0, shift: -1, today: true, options: [0, 1, 6] };
		expect(diagnoseCalendar(back, 1)).toBe('calendar:before-after');
		expect(diagnoseCalendar(back, 0)).toBe('calendar:counted-today');
		expect(diagnoseCalendar({ type: 'date-shift', year: 2027, month: 5, date: 14, shift: 3 }, 16)).toBe('calendar:counted-today');
	});

	it('spots month slips, month lengths and leap years', () => {
		expect(diagnoseCalendar({ type: 'month-shift', month: 3, shift: 1, options: [2, 4, 5] }, 2)).toBe('calendar:before-after');
		expect(diagnoseCalendar({ type: 'month-shift', month: 3, shift: 1, options: [2, 4, 5] }, 5)).toBe('calendar:month-order');
		expect(diagnoseCalendar({ type: 'month-position', month: 8 }, 7)).toBe('calendar:month-order');
		expect(diagnoseCalendar({ type: 'month-days', month: 4, year: 2027, options: [28, 29, 30, 31] }, 31)).toBe('calendar:month-length');
		expect(diagnoseCalendar({ type: 'month-days', month: 2, year: 2028, options: [28, 29, 30, 31] }, 28)).toBe('calendar:leap-year');
	});

	it('spots taking the 1st for a lunes', () => {
		// 1 de mayo de 2027 is sábado, so the 14 is viernes; as if the 1 were lunes it would be domingo.
		const p: CalendarProblem = { type: 'grid-weekday', year: 2027, month: 5, date: 14, options: [3, 4, 5, 6] };
		expect(answerOf(p)).toBe(4);
		expect(diagnoseCalendar(p, 6)).toBe('calendar:date-weekday');
		expect(diagnoseCalendar(p, 3)).toBe('calendar:off-by-one');
	});

	it('only reports known mistakes', () => {
		expect(CALENDAR_MISTAKES).toContain(diagnoseCalendar({ type: 'grid-count', year: 2027, month: 5, day: 0 }, 9));
	});
});
