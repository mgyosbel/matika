import { describe, expect, it } from 'vitest';
import {
	DURATION_MISTAKES,
	diagnoseDuration,
	dur,
	durWords,
	generateDuration,
	isCorrectDuration,
	minutesOf,
	rightAnswer,
	timeAt,
	wrongValues,
	type DurationKind,
	type DurationProblem
} from './duration';

const t = (h: number, m: number) => ({ h, m });

describe('durations and times', () => {
	it('writes durations with symbols, no-break spaces and an hour form from 60 min on', () => {
		expect(dur(45)).toBe('45\u00a0min');
		expect(dur(60)).toBe('1\u00a0h');
		expect(dur(90)).toBe('1\u00a0h y 30\u00a0min');
		expect(dur(120)).toBe('2\u00a0h');
	});

	it('says durations in words, singular and plural', () => {
		expect(durWords(1)).toBe('1 minuto');
		expect(durWords(35)).toBe('35 minutos');
		expect(durWords(60)).toBe('1 hora');
		expect(durWords(61)).toBe('1 hora y 1 minuto');
		expect(durWords(150)).toBe('2 horas y 30 minutos');
	});

	it('counts minutes from 0:00 and back', () => {
		expect(minutesOf(t(10, 45))).toBe(645);
		expect(timeAt(680)).toEqual(t(11, 20));
	});
});

describe('the base-100 mistake comes first', () => {
	const elapsed = (from: { h: number; m: number }, to: { h: number; m: number }): DurationProblem => ({ type: 'elapsed', from, to, options: [] });

	it('10:45 → 11:20 is 35 min, and 75 is base 100', () => {
		const p = elapsed(t(10, 45), t(11, 20));
		expect(rightAnswer(p)).toBe(35);
		expect(diagnoseDuration(p, 75)).toBe('duration:base-100');
		expect(diagnoseDuration(p, 60)).toBe('duration:hours-only');
	});

	it('wins when base 100 and hours only give the same answer', () => {
		const p = elapsed(t(10, 50), t(11, 10));
		expect(diagnoseDuration(p, 60)).toBe('duration:base-100');
	});

	it('then hours only, no carry and swapped, in that order', () => {
		const p: DurationProblem = { type: 'end', from: t(5, 30), minutes: 50, options: [] };
		expect(diagnoseDuration(p, minutesOf(t(4, 40)))).toBe('duration:swapped');
		expect(diagnoseDuration(p, minutesOf(t(5, 20)))).toBe('duration:no-carry');
		// 5:40 + 30 min: forgetting the hour and going back both give 5:10.
		expect(diagnoseDuration({ type: 'end', from: t(5, 40), minutes: 30, options: [] }, minutesOf(t(5, 10)))).toBe('duration:no-carry');
		const long: DurationProblem = { type: 'start', to: t(9, 10), minutes: 100, options: [] };
		expect(diagnoseDuration(long, minutesOf(t(8, 10)))).toBe('duration:hours-only');
	});

	it('diagnoses 1 h = 100 min in conversions', () => {
		expect(diagnoseDuration({ type: 'convert', what: 'h-min', n: 2, m: 0 }, 200)).toBe('duration:hundred');
		expect(diagnoseDuration({ type: 'convert', what: 'min-s', n: 2, m: 0 }, 200)).toBe('duration:hundred');
		expect(diagnoseDuration({ type: 'split', minutes: 130, options: [] }, 90)).toBe('duration:hundred');
	});
});

describe('generated problems', () => {
	const KINDS: { type: DurationProblem['type']; kind?: DurationKind }[] = [
		{ type: 'elapsed', kind: 'hours' },
		{ type: 'elapsed', kind: 'within' },
		{ type: 'elapsed', kind: 'cross' },
		{ type: 'elapsed', kind: 'long' },
		{ type: 'elapsed', kind: 'quarter' },
		{ type: 'end', kind: 'cross' },
		{ type: 'end', kind: 'long' },
		{ type: 'start', kind: 'cross' },
		{ type: 'start', kind: 'long' },
		{ type: 'convert' },
		{ type: 'split' },
		{ type: 'unit' }
	];
	const all = KINDS.flatMap((k) => Array.from({ length: 300 }, (_, s) => generateDuration(s, k)));

	it('never crosses midnight or noon: every time is from 1:00 to 11:55', () => {
		for (const p of all) {
			if (p.type !== 'elapsed' && p.type !== 'end' && p.type !== 'start') continue;
			const times = p.type === 'elapsed' ? [p.from, p.to] : p.type === 'end' ? [p.from, timeAt(rightAnswer(p))] : [p.to, timeAt(rightAnswer(p))];
			for (const x of times) {
				expect(x.h).toBeGreaterThanOrEqual(1);
				expect(x.h).toBeLessThanOrEqual(11);
				expect(x.m % 5).toBe(0);
			}
		}
	});

	it('computes every duration in minutes', () => {
		for (const p of all) {
			if (p.type === 'elapsed') expect(rightAnswer(p)).toBe(minutesOf(p.to) - minutesOf(p.from));
			if (p.type === 'end') expect(rightAnswer(p)).toBe(minutesOf(p.from) + p.minutes);
			if (p.type === 'start') expect(rightAnswer(p)).toBe(minutesOf(p.to) - p.minutes);
			if (p.type === 'convert') expect(rightAnswer(p)).toBe(p.n * 60 + p.m);
			if (p.type === 'split') expect(rightAnswer(p)).toBe(p.minutes);
		}
	});

	it('offers the right answer once and no other right answer', () => {
		for (const p of all) {
			if (!('options' in p)) continue;
			const right = p.options.filter((o) => isCorrectDuration(p, o));
			expect(right).toHaveLength(1);
			expect(new Set(p.options).size).toBe(p.options.length);
			expect(p.options.length).toBeGreaterThanOrEqual(3);
		}
	});

	it('offers wrong answers that are real durations and times', () => {
		for (const p of all) {
			if (p.type === 'elapsed' || p.type === 'split') for (const o of p.options) expect(o).toBeGreaterThan(0);
			if (p.type === 'end' || p.type === 'start')
				for (const o of p.options) {
					expect(o).toBeGreaterThanOrEqual(60);
					expect(o).toBeLessThan(720);
				}
		}
	});

	it('offers the likeliest mistake first among the wrong values', () => {
		const p = generateDuration(3, { type: 'elapsed', kind: 'cross' });
		if (p.type !== 'elapsed') throw new Error();
		expect(diagnoseDuration(p, wrongValues(p)[0])).toBe('duration:base-100');
	});

	it('crosses the hour in cross problems', () => {
		for (const p of all) if (p.type === 'elapsed' && p.from.m > p.to.m) expect(p.to.h).toBeGreaterThan(p.from.h);
		expect(all.some((p) => p.type === 'elapsed' && p.from.m > p.to.m)).toBe(true);
	});

	it('diagnoses every wrong option with a known id', () => {
		for (const p of all) {
			const values = 'options' in p ? p.options : [rightAnswer(p) + 5, p.type === 'convert' ? p.n * 100 + p.m : 1];
			for (const v of values) if (!isCorrectDuration(p, v)) expect(DURATION_MISTAKES).toContain(diagnoseDuration(p, v));
		}
	});
});
