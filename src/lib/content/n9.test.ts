import { describe, expect, it } from 'vitest';
import { negative } from '$lib/activities/negative/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { answerOf, compareOptions, isCorrectNegative } from '$lib/math/negative';
import { BUILT } from './built';
import { CHECK_IN_SIZE, checkInN9, unitN9 } from './n9';

const EMOJI = /\p{Extended_Pictographic}/u;

describe('unitN9', () => {
	const unit = unitN9(42);
	const practice = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

	it('is built and registered with the negative Activity and requires n3 and s4', () => {
		expect(BUILT.n9.activity).toBe(negative);
		expect(BUILT.n9.unit(1).id).toBe('n9');
		expect(prerequisites('n9')).toEqual([
			{ unit: 'n3', mastered: false },
			{ unit: 's4', mastered: false }
		]);
	});

	it('has 4 Lessons of 8–15 Steps fading from explore to paper', () => {
		expect(unit.lessons).toHaveLength(4);
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(new Set(ranks)).toEqual(new Set([0, 1, 2, 3]));
		}
	});

	it('covers thermometer, sea level, elevator floors, and number line', () => {
		const contexts = new Set(practice.map((s) => s.problem.context));
		expect(contexts).toEqual(new Set(['temp', 'sea', 'floor', 'line']));
		const types = new Set(practice.map((s) => s.problem.type));
		expect(types).toEqual(new Set(['read', 'compare', 'order', 'change']));
	});

	it('keeps text emoji-free, colour-blind-safe, and compare choices valid', () => {
		for (const l of unit.lessons) {
			for (const s of l.steps) {
				expect(s.text).not.toMatch(EMOJI);
				expect(s.text).not.toMatch(/\b(rojo|roja|azul)\b/i);
				expect(s.text).not.toMatch(/\d (?:°C|m(?!\p{L}))/u);
			}
		}
		for (const s of practice) {
			const p = s.problem;
			expect(isCorrectNegative(p, answerOf(p))).toBe(true);
			if (p.type === 'compare') {
				const opts = compareOptions(p, false);
				expect(new Set(opts.map((o) => o.value)).size).toBe(opts.length);
				expect(opts.filter((o) => o.value === answerOf(p))).toHaveLength(1);
			}
		}
	});

	it('provides Refuerzo Steps and non-empty Worked explanations for every Practice Step', () => {
		for (const s of practice) {
			expect(negative.worked(s.problem).length).toBeGreaterThan(0);
			const ref = negative.refuerzo?.(s.problem);
			expect(ref?.kind).toBe('explore');
			expect(ref?.text).not.toMatch(EMOJI);
		}
	});
});

describe('checkInN9', () => {
	it('is tracked with a Reto', () => {
		expect(BUILT.n9.checkIn).toBeTypeOf('function');
	});

	it('mixes problem types and contexts without repeats', () => {
		const ps = checkInN9(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(negative.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['read', 'compare', 'order', 'change']));
	});
});
