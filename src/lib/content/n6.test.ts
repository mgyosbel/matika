import { describe, expect, it } from 'vitest';
import { estimateAsk, round } from '$lib/activities/round/activity';
import { answerOf, decider } from '$lib/math/rounding';
import { BUILT } from './built';
import { checkInN6, CHECK_IN_SIZE, unitN6 } from './n6';

const EMOJI = /\p{Extended_Pictographic}/u;

describe('unitN6', () => {
	const unit = unitN6(42);
	const practice = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

	it('is built', () => {
		expect(BUILT.n6.activity).toBe(round);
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

	it('says that a 5 rounds up, and practises it at both places', () => {
		const text = unit.lessons.flatMap((l) => l.steps.map((s) => s.text)).join(' ');
		expect(text).toMatch(/justo en medio.*hacia arriba/);
		for (const to of [10, 100])
			expect(practice.some((s) => s.problem.type === 'round' && s.problem.to === to && decider(s.problem.n, to) === 5)).toBe(true);
	});

	it('covers rounding to tens and hundreds, and estimating sums and differences', () => {
		const ps = practice.map((s) => s.problem);
		expect(ps.some((p) => p.type === 'round' && p.to === 10)).toBe(true);
		expect(ps.some((p) => p.type === 'round' && p.to === 100)).toBe(true);
		for (const op of ['+', '-']) for (const to of [10, 100]) expect(ps.some((p) => p.type === 'estimate' && p.op === op && p.to === to)).toBe(true);
	});

	it('keeps answers within 0–999 and the text emoji-free', () => {
		for (const s of practice) {
			expect(answerOf(s.problem)).toBeGreaterThan(0);
			expect(answerOf(s.problem)).toBeLessThanOrEqual(999);
		}
		for (const l of unit.lessons) for (const s of l.steps) expect(s.text).not.toMatch(EMOJI);
	});
});

describe('estimate instructions', () => {
	it('say to round each number first, at every support level', () => {
		const unit = unitN6(42);
		for (const l of unit.lessons)
			for (const s of l.steps)
				if (s.kind === 'practice' && s.problem.type === 'estimate')
					expect(s.text).toContain(`Redondea cada número a la ${s.problem.to === 10 ? 'decena' : 'centena'} y calcula.`);
	});
	it('are shown on the Widget too, so the Reto says it', () => {
		expect(estimateAsk(10)).toBe('Redondea cada número a la decena y calcula.');
		expect(estimateAsk(100)).toBe('Redondea cada número a la centena y calcula.');
	});
});

describe('checkInN6', () => {
	it('is built and tracked with a Reto', () => {
		expect(BUILT.n6.unit(1).id).toBe('n6');
		expect(BUILT.n6.checkIn).toBeTypeOf('function');
	});

	it('mixes rounding and estimating without repeats', () => {
		const ps = checkInN6(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(round.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['round', 'estimate']));
		expect(new Set(ps.map((p) => p.to))).toEqual(new Set([10, 100]));
	});
});
