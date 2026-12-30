import { describe, expect, it } from 'vitest';
import { bigNumbers } from '$lib/activities/big-numbers/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { answerOf, bigNumberWord, formatBig, nameOptions, type BigNumberProblem } from '$lib/math/big-numbers';
import { BUILT } from './built';
import { CHECK_IN_SIZE, checkInN8, unitN8 } from './n8';

const EMOJI = /\p{Extended_Pictographic}/u;

describe('unitN8', () => {
	const unit = unitN8(42);
	const steps = unit.lessons.flatMap((l) => l.steps);
	const practice = steps.flatMap((s) => (s.kind === 'practice' ? [s] : []));
	const has = (f: (p: BigNumberProblem) => boolean) => practice.some((s) => f(s.problem));

	it('is built and registered with the big-numbers Activity', () => {
		expect(BUILT.n8.activity).toBe(bigNumbers);
		expect(BUILT.n8.unit(1).id).toBe('n8');
		expect(BUILT.n8.checkIn).toBeTypeOf('function');
	});

	it('requires N5 Mastered (★)', () => {
		expect(prerequisites('n8')).toEqual([{ unit: 'n5', mastered: true }]);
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

	it('covers millions, narrow no-break spaces, agreement, zero-padding, decomposing, comparing and ordering', () => {
		expect(has((p) => p.type === 'place' && p.ask === 'digit')).toBe(true);
		expect(has((p) => p.type === 'place' && p.ask === 'value')).toBe(true);
		expect(has((p) => p.type === 'word' && p.n === 1000000)).toBe(true);
		expect(has((p) => p.type === 'name' && p.n === 1000000)).toBe(true);
		expect(has((p) => p.type === 'name' && p.n === 2000000)).toBe(true);
		expect(has((p) => p.type === 'name' && p.n === 21000000)).toBe(true);
		expect(has((p) => p.type === 'compose')).toBe(true);
		expect(has((p) => p.type === 'split')).toBe(true);
		expect(has((p) => p.type === 'compare')).toBe(true);
		expect(has((p) => p.type === 'order' && p.dir === 'asc')).toBe(true);
		expect(has((p) => p.type === 'order' && p.dir === 'desc')).toBe(true);

		const text = steps.map((s) => s.text).join(' ');
		expect(text).toContain(formatBig(1000000));
		expect(text).not.toMatch(/\d[.,]\d{3}/);
		expect(text).toContain('unidades de millón');
	});

	it('never uses device emoji, colour-only cues, or wrong agreement in step text', () => {
		for (const s of steps) {
			expect(s.text).not.toMatch(EMOJI);
			expect(s.text).not.toMatch(/roj|verde|azul|morad/i);
			expect(s.text).not.toMatch(/\b1 (unidades|decenas|centenas|millones)\b|\bcuántos (unidades|decenas|centenas)\b/i);
		}
	});

	it('keeps all name choices unique and includes the exact Spanish word once', () => {
		for (const s of practice) {
			if (s.problem.type === 'name') {
				const opts = nameOptions(s.problem.n);
				const ans = answerOf(s.problem);
				expect(opts).toHaveLength(3);
				expect(opts.filter((o) => o.value === ans)).toHaveLength(1);
				expect(opts.find((o) => o.value === ans)!.label).toBe(bigNumberWord(s.problem.n));
				expect(new Set(opts.map((o) => o.value)).size).toBe(3);
				expect(new Set(opts.map((o) => o.label)).size).toBe(3);
			}
		}
	});

	it('provides Refuerzo Steps and Worked explanations for every Practice Step', () => {
		for (const s of practice) {
			expect(bigNumbers.worked(s.problem).length).toBeGreaterThan(0);
			const ref = bigNumbers.refuerzo?.(s.problem);
			expect(ref?.kind).toBe('explore');
			expect(ref?.text).not.toMatch(EMOJI);
		}
	});
});

describe('checkInN8', () => {
	it('mixes all 7 problem types without repeats', () => {
		const ps = checkInN8(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(bigNumbers.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['place', 'word', 'name', 'compose', 'split', 'compare', 'order']));
	});
});
