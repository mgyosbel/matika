import { describe, expect, it } from 'vitest';
import {
	CLOCK_MISTAKES,
	diagnoseClock,
	FIVES,
	generateClock,
	handsOf,
	isCorrectClock,
	phrase,
	setHands,
	timeOf,
	type ClockProblem,
	type ClockTime
} from './clock';

const t = (h: number, m: number): ClockTime => ({ h, m });
const read = (h: number, m: number): ClockProblem => ({ type: 'read', time: t(h, m), options: [], fives: true });
const set = (h: number, m: number): ClockProblem => ({ type: 'set', time: t(h, m), show: 'phrase', fives: true });

describe('minutes on the clock (M4)', () => {
	it('moves the minute hand 6 degrees a minute, 30 for each number', () => {
		expect(FIVES.map((m) => handsOf(t(4, m)).minute)).toEqual(FIVES.map((m) => m * 6));
	});
	it('moves the hour hand on with the minutes: never on the number at 3:45 or 3:50', () => {
		expect(handsOf(t(3, 10)).hour).toBe(95);
		expect(handsOf(t(3, 45)).hour).toBe(112.5);
		expect(handsOf(t(3, 50)).hour).toBe(115);
		for (const m of FIVES) if (m) expect(handsOf(t(3, m)).hour % 30).not.toBe(0);
	});
	it('reads every 5-minute time back from its hands', () => {
		for (let h = 1; h <= 12; h++) for (const m of FIVES) expect(timeOf(handsOf(t(h, m)))).toEqual(t(h, m));
	});
	it('sets the minute hand by number: the 2 is 10 minutes, the 11 is 55', () => {
		expect(setHands(3, 2)).toEqual(handsOf(t(3, 10)));
		expect(setHands(3, 11)).toEqual(handsOf(t(3, 55)));
	});
});

describe('saying minutes, as in Spain', () => {
	it('says y cinco … y veinticinco with the hour passed', () => {
		expect(phrase(t(3, 5))).toBe('las tres y cinco');
		expect(phrase(t(3, 10))).toBe('las tres y diez');
		expect(phrase(t(1, 20))).toBe('la una y veinte');
		expect(phrase(t(3, 25))).toBe('las tres y veinticinco');
	});
	it('says menos with the next hour past y media', () => {
		expect(phrase(t(2, 50))).toBe('las tres menos diez');
		expect(phrase(t(2, 35))).toBe('las tres menos veinticinco');
		expect(phrase(t(12, 40))).toBe('la una menos veinte');
		expect(phrase(t(12, 55))).toBe('la una menos cinco');
	});
	it('keeps y cuarto, y media and menos cuarto', () => {
		expect(phrase(t(3, 15))).toBe('las tres y cuarto');
		expect(phrase(t(3, 30))).toBe('las tres y media');
		expect(phrase(t(3, 45))).toBe('las cuatro menos cuarto');
	});
	it('says odd minutes with «minuto» or «minutos»', () => {
		expect(phrase(t(3, 1))).toBe('las tres y un minuto');
		expect(phrase(t(3, 2))).toBe('las tres y dos minutos');
		expect(phrase(t(3, 11))).toBe('las tres y once minutos');
		expect(phrase(t(3, 59))).toBe('las cuatro menos un minuto');
	});
});

describe('diagnosing minutes', () => {
	it('spots «menos» read as «y», both ways', () => {
		// 2:50 «las tres menos diez» read as «las tres y diez».
		expect(diagnoseClock(read(2, 50), handsOf(t(3, 10)))).toBe('clock:menos-as-y');
		expect(diagnoseClock(set(2, 50), setHands(3, 2))).toBe('clock:menos-as-y');
		// 3:10 «las tres y diez» read as «las tres menos diez».
		expect(diagnoseClock(read(3, 10), handsOf(t(2, 50)))).toBe('clock:menos-as-y');
		expect(diagnoseClock(read(3, 45), handsOf(t(4, 15)))).toBe('clock:menos-as-y');
	});
	it('spots the hour read from the wrong number past y media, by direction', () => {
		// The number coming up, as on a digital clock: 3:50 read as 4:50.
		expect(diagnoseClock(read(3, 50), handsOf(t(4, 50)))).toBe('clock:hour-past-half-next');
		expect(diagnoseClock(read(12, 35), handsOf(t(1, 35)))).toBe('clock:hour-past-half-next');
		// The hour gone by said with «menos»: 3:50 «las cuatro menos diez» said as «las tres menos diez».
		expect(diagnoseClock(read(3, 50), handsOf(t(2, 50)))).toBe('clock:hour-past-half-prev');
	});
	it('keeps the old hour-past-half id for old Attempts, and appends the split ones', () => {
		expect(CLOCK_MISTAKES.slice(-3)).toEqual(['clock:number-as-minutes', 'clock:hour-past-half-next', 'clock:hour-past-half-prev']);
		expect(CLOCK_MISTAKES).toContain('clock:hour-past-half');
	});
	it('spots the number the long hand points at read as the minutes', () => {
		expect(diagnoseClock(read(3, 15), handsOf(t(3, 3)))).toBe('clock:number-as-minutes');
		expect(diagnoseClock(read(3, 50), handsOf(t(3, 10)))).toBe('clock:number-as-minutes');
		expect(diagnoseClock(read(3, 0), handsOf(t(3, 12)))).toBe('clock:number-as-minutes');
	});
	it('reads the next number before y media as the hour', () => {
		expect(diagnoseClock(read(3, 20), handsOf(t(4, 20)))).toBe('clock:hour-next');
	});
	it('keeps its precedence: swapped hands, then the menos cuarto hour, then the new mistakes', () => {
		// 6:10 with the hands swapped reads 2:30.
		expect(diagnoseClock(read(6, 10), handsOf(t(2, 30)))).toBe('clock:swapped-hands');
		// At 3:45, «las tres menos cuarto» is both the menos cuarto hour and the wrong hour past y media.
		expect(diagnoseClock(read(3, 45), handsOf(t(2, 45)))).toBe('clock:menos-cuarto-hour');
		// At 6:30, 6:06 is the 6 read as minutes, not just a misread minute hand.
		expect(diagnoseClock(read(6, 30), handsOf(t(6, 6)))).toBe('clock:number-as-minutes');
		expect(diagnoseClock(read(3, 20), handsOf(t(3, 25)))).toBe('clock:minute-hand');
		expect(diagnoseClock(read(3, 20), handsOf(t(7, 20)))).toBe('clock:hour-hand');
	});
	it('leaves quarter-hour problems without `fives` as M3 diagnosed them', () => {
		const m3: ClockProblem = { type: 'read', time: t(3, 45), options: [] };
		expect(diagnoseClock(m3, handsOf(t(4, 15)))).toBe('clock:hour-hand');
	});
});

describe('generateClock in 5-minute steps', () => {
	it('offers 3 distinct options, exactly one right and every wrong one diagnosed', () => {
		for (let s = 0; s < 150; s++)
			for (const type of ['read', 'digital', 'pick'] as const)
				for (const m of FIVES) {
					const p = generateClock(s, { type, minutes: [m], fives: true });
					expect(p.fives).toBe(true);
					if (p.type === 'set') throw new Error();
					const hands = p.type === 'pick' ? p.options : p.options.map(handsOf);
					expect(hands).toHaveLength(3);
					expect(new Set(hands.map((x) => JSON.stringify(x))).size).toBe(3);
					expect(hands.filter((x) => isCorrectClock(p, x))).toHaveLength(1);
					for (const x of hands) if (!isCorrectClock(p, x)) expect(CLOCK_MISTAKES).toContain(diagnoseClock(p, x));
					// Apart from the hands swapped, a wrong face never shows a time a child can't tell from 5 minutes.
					if (p.type === 'pick')
						for (const x of p.options) if (diagnoseClock(p, x) !== 'clock:swapped-hands') expect(timeOf(x).m % 5).toBe(0);
				}
	});
	it('offers «menos» against «y» past y media', () => {
		const ps = Array.from({ length: 40 }, (_, s) => generateClock(s, { type: 'read', minutes: [50], fives: true }));
		for (const p of ps) if (p.type === 'read') expect(p.options).toContainEqual(t(((p.time.h) % 12) + 1, 10));
	});
});
