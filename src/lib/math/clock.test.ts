import { describe, expect, it } from 'vitest';
import {
	CLOCK_MISTAKES,
	diagnoseClock,
	digital,
	generateClock,
	handsOf,
	hourWord,
	isCorrectClock,
	phrase,
	setHands,
	timeOf,
	type ClockProblem,
	type ClockTime
} from './clock';

const t = (h: number, m: number): ClockTime => ({ h, m });
const read = (h: number, m: number): ClockProblem => ({ type: 'read', time: t(h, m), options: [] });

describe('clock hands', () => {
	it('points the minute hand at 12, 3, 6 or 9', () => {
		expect([0, 15, 30, 45].map((m) => handsOf(t(4, m)).minute)).toEqual([0, 90, 180, 270]);
	});
	it('puts the hour hand on its number only at en punto, and between numbers otherwise', () => {
		expect(handsOf(t(3, 0)).hour).toBe(90);
		expect(handsOf(t(3, 15)).hour).toBe(97.5);
		expect(handsOf(t(2, 30)).hour).toBe(75);
		expect(handsOf(t(3, 45)).hour).toBe(112.5);
		expect(handsOf(t(12, 30)).hour).toBe(15);
	});
	it('reads the time back from the hands', () => {
		for (let h = 1; h <= 12; h++) for (const m of [0, 15, 30, 45]) expect(timeOf(handsOf(t(h, m)))).toEqual(t(h, m));
	});
	it('sets the hands like a real clock: the hour hand moves on with the minutes', () => {
		expect(setHands(2, 6)).toEqual(handsOf(t(2, 30)));
		expect(setHands(12, 12)).toEqual(handsOf(t(12, 0)));
		expect(setHands(3, 9)).toEqual(handsOf(t(3, 45)));
	});
});

describe('saying the time, as in Spain', () => {
	it('says la una but las dos, and en punto', () => {
		expect(phrase(t(1, 0))).toBe('la una en punto');
		expect(phrase(t(2, 0))).toBe('las dos en punto');
		expect(phrase(t(12, 0))).toBe('las doce en punto');
		expect(hourWord(11)).toBe('once');
	});
	it('says y cuarto and y media with the hour that has passed', () => {
		expect(phrase(t(3, 15))).toBe('las tres y cuarto');
		expect(phrase(t(1, 30))).toBe('la una y media');
	});
	it('says menos cuarto with the NEXT hour', () => {
		expect(phrase(t(3, 45))).toBe('las cuatro menos cuarto');
		expect(phrase(t(12, 45))).toBe('la una menos cuarto');
		expect(phrase(t(11, 45))).toBe('las doce menos cuarto');
	});
	it('writes the time digitally, 12-hour', () => {
		expect(digital(t(3, 0))).toBe('3:00');
		expect(digital(t(12, 45))).toBe('12:45');
		expect(digital(t(9, 15))).toBe('9:15');
	});
});

describe('diagnosis', () => {
	it('grades by the hands', () => {
		expect(isCorrectClock(read(2, 30), handsOf(t(2, 30)))).toBe(true);
		expect(isCorrectClock(read(2, 30), handsOf(t(3, 30)))).toBe(false);
	});
	it('spots the hands swapped', () => {
		expect(diagnoseClock(read(3, 30), handsOf(t(6, 15)))).toBe('clock:swapped-hands');
		// Setting the clock: the long hand on the 2 and the short one on the 6.
		expect(diagnoseClock({ type: 'set', time: t(2, 30), show: 'phrase' }, setHands(6, 2))).toBe('clock:swapped-hands');
	});
	it('spots the wrong hour at menos cuarto, both ways', () => {
		// 3:45 read as «las tres menos cuarto».
		expect(diagnoseClock(read(3, 45), handsOf(t(2, 45)))).toBe('clock:menos-cuarto-hour');
		// «las cuatro menos cuarto» set with the hour on the 4.
		expect(diagnoseClock({ type: 'set', time: t(3, 45), show: 'phrase' }, setHands(4, 9))).toBe('clock:menos-cuarto-hour');
	});
	it('spots the hour hand pointing exactly at the number', () => {
		const p: ClockProblem = { type: 'pick', time: t(2, 30), show: 'phrase', options: [] };
		expect(diagnoseClock(p, { hour: 60, minute: 180 })).toBe('clock:hour-on-number');
	});
	it('spots reading the next number at y cuarto and y media', () => {
		expect(diagnoseClock(read(2, 30), handsOf(t(3, 30)))).toBe('clock:hour-next');
		expect(diagnoseClock(read(5, 15), handsOf(t(6, 15)))).toBe('clock:hour-next');
	});
	it('spots a misread minute hand, and anything else as the hour hand', () => {
		expect(diagnoseClock(read(5, 15), handsOf(t(5, 45)))).toBe('clock:minute-hand');
		expect(diagnoseClock(read(5, 15), handsOf(t(8, 15)))).toBe('clock:hour-hand');
	});
});

describe('generateClock', () => {
	const kinds = ['read', 'digital', 'set', 'pick'] as const;
	it('makes quarter-hour times with the minutes asked for', () => {
		for (let s = 0; s < 50; s++)
			for (const type of kinds) {
				const p = generateClock(s, { type, minutes: [30, 45] });
				expect([30, 45]).toContain(p.time.m);
				expect(p.time.h).toBeGreaterThanOrEqual(1);
				expect(p.time.h).toBeLessThanOrEqual(12);
			}
	});
	it('offers 3 distinct options with exactly one right, every wrong one diagnosed', () => {
		for (let s = 0; s < 200; s++)
			for (const type of ['read', 'digital', 'pick'] as const)
				for (const m of [0, 15, 30, 45]) {
					const p = generateClock(s, { type, minutes: [m] });
					if (p.type === 'set') throw new Error();
					const hands = p.type === 'pick' ? p.options : p.options.map(handsOf);
					expect(hands).toHaveLength(3);
					expect(new Set(hands.map((x) => JSON.stringify(x))).size).toBe(3);
					expect(hands.filter((x) => isCorrectClock(p, x))).toHaveLength(1);
					for (const x of hands) if (!isCorrectClock(p, x)) expect(CLOCK_MISTAKES).toContain(diagnoseClock(p, x));
					if (p.type !== 'pick') for (const o of p.options) expect([0, 15, 30, 45]).toContain(o.m);
				}
	});
	it('shows the hour hand on the number as a wrong clock when it should sit between numbers', () => {
		const ps = Array.from({ length: 40 }, (_, s) => generateClock(s, { type: 'pick', minutes: [30] }));
		expect(ps.some((p) => p.type === 'pick' && p.options.some((o) => diagnoseClock(p, o) === 'clock:hour-on-number'))).toBe(true);
	});
	it('offers «las tres menos cuarto» against «las cuatro menos cuarto»', () => {
		const ps = Array.from({ length: 40 }, (_, s) => generateClock(s, { type: 'read', minutes: [45] }));
		for (const p of ps) if (p.type === 'read') expect(p.options).toContainEqual(t(((p.time.h + 10) % 12) + 1, 45));
	});
});
