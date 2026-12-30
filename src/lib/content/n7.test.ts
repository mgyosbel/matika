import { describe, expect, it } from 'vitest';
import { roman } from '$lib/activities/roman/activity';
import { answerOf, hasSubtractivePair, optionsFor, toRoman } from '$lib/math/roman';
import { BUILT } from './built';
import { checkInN7, CHECK_IN_SIZE, unitN7 } from './n7';

const EMOJI = /\p{Extended_Pictographic}/u;

describe('unitN7', () => {
	const unit = unitN7(42);
	const practice = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

	it('is built and registered with the roman Activity', () => {
		expect(BUILT.n7.activity).toBe(roman);
		expect(BUILT.n7.unit(1).id).toBe('n7');
	});

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore to paper', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(new Set(ranks)).toEqual(new Set([0, 1, 2, 3]));
		}
	});

	it('does not introduce subtractive pairs in L2 before L3 teaches subtraction', () => {
		for (const seed of [1, 7, 13, 42, 99]) {
			const l2 = unitN7(seed).lessons[1];
			for (const s of l2.steps) {
				if (s.kind === 'practice' && 'n' in s.problem) {
					expect(hasSubtractivePair(toRoman(s.problem.n))).toBe(false);
					if (s.problem.type === 'valid') expect(hasSubtractivePair(s.problem.wrong)).toBe(false);
				}
			}
		}
	});

	it('covers all 6 subtractive pairs, M (1000), centuries and chapters', () => {
		const numerals = practice.flatMap((s) => ('n' in s.problem ? [toRoman(s.problem.n)] : []));
		for (const pair of ['IV', 'IX', 'XL', 'XC', 'CD', 'CM']) {
			expect(numerals.some((r) => r.includes(pair))).toBe(true);
		}
		expect(numerals.includes('M')).toBe(true);
		expect(practice.some((s) => s.problem.type === 'context' && s.problem.context === 'siglo')).toBe(true);
		expect(practice.some((s) => s.problem.type === 'context' && s.problem.context === 'capitulo')).toBe(true);
	});

	it('keeps every numeral within 1..1000, every choice valid, and text emoji-free', () => {
		for (const s of practice) {
			const p = s.problem;
			if ('n' in p) {
				expect(p.n).toBeGreaterThanOrEqual(1);
				expect(p.n).toBeLessThanOrEqual(1000);
			}
			const opts = optionsFor(p);
			if (opts.length) {
				const ans = answerOf(p);
				expect(new Set(opts.map((o) => o.value)).size).toBe(opts.length);
				expect(opts.filter((o) => o.value === ans)).toHaveLength(1);
			}
		}
		for (const l of unit.lessons) for (const s of l.steps) expect(s.text).not.toMatch(EMOJI);
	});

	it('provides Refuerzo Steps and non-empty Worked explanations for every Practice Step', () => {
		for (const s of practice) {
			expect(roman.worked(s.problem).length).toBeGreaterThan(0);
			const ref = roman.refuerzo?.(s.problem);
			expect(ref?.kind).toBe('explore');
			expect(ref?.text).not.toMatch(EMOJI);
		}
	});
});

describe('checkInN7', () => {
	it('is tracked with a Reto', () => {
		expect(BUILT.n7.checkIn).toBeTypeOf('function');
	});

	it('mixes problem types without repeats', () => {
		const ps = checkInN7(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(roman.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['symbol', 'read', 'write', 'valid', 'context']));
	});
});
