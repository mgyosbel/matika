import { describe, expect, it } from 'vitest';
import { clock, options, question, walkTo } from '$lib/activities/clock/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { CLOCK_MISTAKES, handsOf, isCorrectClock, QUARTERS, sameHands, setHands, type ClockProblem, type Hands } from '$lib/math/clock';
import { BUILT } from './built';
import { checkInM3, CHECK_IN_SIZE, unitM3 } from './m3';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practiceOf = (seed: number) => unitM3(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

/** Every wrong answer worth trying: the other options, or every way of setting the clock. */
const wrongs = (p: ClockProblem): Hands[] => {
	const o = options(p);
	if (o) return o.map((x) => x.hands).filter((h) => !isCorrectClock(p, h));
	const all = Array.from({ length: 144 }, (_, i) => setHands((i % 12) + 1, Math.floor(i / 12) + 1));
	return all.filter((h) => !isCorrectClock(p, h));
};

describe('unitM3', () => {
	const unit = unitM3(42);

	it('is built on the clock Activity', () => {
		expect(BUILT.m3.activity).toBe(clock);
	});

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore to paper, and draws hands on paper', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(new Set(ranks)).toEqual(new Set([0, 1, 2, 3]));
			for (const s of l.steps) if (s.kind === 'practice' && s.support === 'paper') expect(s.text).toMatch(/^Dibuja en tu cuaderno un reloj/);
		}
	});

	it('covers every problem kind and every quarter hour', () => {
		const ps = [0, 1, 2, 3].flatMap(practiceOf).map((s) => s.problem);
		expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['read', 'digital', 'set', 'pick']));
		expect(new Set(ps.map((p) => p.time.m))).toEqual(new Set(QUARTERS));
	});

	it('asks, explains and hints every problem truthfully, at every support level, for many seeds', () => {
		for (let seed = 0; seed < 15; seed++)
			for (const s of practiceOf(seed)) {
				const p = s.problem;
				expect(clock.isCorrect(p, handsOf(p.time))).toBe(true);
				for (const t of [s.text, question(p), clock.worked(p)]) {
					expect(t).not.toMatch(/undefined|NaN|las una|la (dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b/);
					expect(t).not.toMatch(EMOJI);
				}
				const mistakes = new Set(wrongs(p).map((w) => clock.diagnose(p, { support: s.support, work: null, answer: w })));
				for (const m of mistakes) {
					expect(CLOCK_MISTAKES).toContain(m);
					for (const support of SUPPORTS) {
						const h = clock.hint(p, m, support);
						expect(h).not.toMatch(/undefined|NaN/);
						expect(h).not.toMatch(EMOJI);
						expect(h).not.toMatch(/coloreado|marcado/);
					}
				}
			}
	});

	it('offers each answer once, never as a wrong option', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const s of practiceOf(seed)) {
				const o = options(s.problem);
				if (!o) continue;
				expect(o.filter((x) => isCorrectClock(s.problem, x.hands))).toHaveLength(1);
				expect(o.filter((x, i) => o.findIndex((y) => sameHands(x.hands, y.hands)) !== i)).toEqual([]);
				const labels = o.flatMap((x) => (x.label ? [x.label] : []));
				expect(new Set(labels).size).toBe(labels.length);
			}
	});

	it('offers a Refuerzo that walks the hands up to the time', () => {
		const r = clock.refuerzo!({ type: 'read', time: { h: 3, m: 45 }, options: [] });
		expect(r).toMatchObject({ kind: 'explore', widget: { type: 'times', times: walkTo({ h: 3, m: 45 }) } });
		expect(walkTo({ h: 3, m: 45 })).toEqual([0, 15, 30, 45].map((m) => ({ h: 3, m })));
		expect(walkTo({ h: 1, m: 0 }).at(-1)).toEqual({ h: 1, m: 0 });
		expect(walkTo({ h: 1, m: 0 })[0]).toEqual({ h: 12, m: 0 });
	});

	it('needs N1 Completed', () => {
		expect(prerequisites('m3')).toEqual([{ unit: 'n1', mastered: false }]);
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.m3.unit(1).id).toBe('m3');
		expect(BUILT.m3.checkIn).toBeTypeOf('function');
	});
});

describe('checkInM3', () => {
	it('mixes problem kinds and quarter hours without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInM3(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(clock.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['read', 'digital', 'set', 'pick']));
			expect(new Set(ps.map((p) => p.time.m))).toEqual(new Set(QUARTERS));
		}
	});
});
