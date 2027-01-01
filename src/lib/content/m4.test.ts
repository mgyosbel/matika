import { describe, expect, it } from 'vitest';
import { clock, options, question, walkFives } from '$lib/activities/clock/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { CLOCK_MISTAKES, FIVES, handsOf, isCorrectClock, phrase, sameHands, setHands, timeOf, type ClockProblem, type Hands } from '$lib/math/clock';
import { BUILT } from './built';
import { checkInM4, CHECK_IN_SIZE, unitM4 } from './m4';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const NEW_MISTAKES = ['clock:menos-as-y', 'clock:hour-past-half', 'clock:number-as-minutes'];
/** Fired since M4's review split `clock:hour-past-half` by direction; the old id stays for old Attempts. */
const SPLIT_MISTAKES = ['clock:hour-past-half-next', 'clock:hour-past-half-prev'];
const practiceOf = (seed: number) => unitM4(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const BAD_WORDS = /undefined|NaN|las una|la (dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b|\b1 minutos|\bun minutos|\d minuto\b/;

/** Every wrong answer worth trying: the other options, or every way of setting the clock. */
const wrongs = (p: ClockProblem): Hands[] => {
	const o = options(p);
	if (o) return o.map((x) => x.hands).filter((h) => !isCorrectClock(p, h));
	const all = Array.from({ length: 144 }, (_, i) => setHands((i % 12) + 1, Math.floor(i / 12) + 1));
	return all.filter((h) => !isCorrectClock(p, h));
};

describe('unitM4', () => {
	const unit = unitM4(42);

	it('is built on the clock Activity, with M4 problems', () => {
		expect(BUILT.m4.activity).toBe(clock);
		for (const s of practiceOf(42)) expect(s.problem.fives).toBe(true);
	});

	it('appends its mistake ids after M3’s', () => {
		expect(CLOCK_MISTAKES.slice(6)).toEqual([...NEW_MISTAKES, ...SPLIT_MISTAKES]);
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

	it('covers every problem kind and every 5 minutes, «y» and «menos»', () => {
		const ps = Array.from({ length: 10 }, (_, i) => i)
			.flatMap(practiceOf)
			.map((s) => s.problem);
		expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['read', 'digital', 'set', 'pick']));
		expect(new Set(ps.map((p) => p.time.m))).toEqual(new Set(FIVES));
		expect(ps.some((p) => phrase(p.time).includes(' menos '))).toBe(true);
	});

	it('asks, explains and hints every problem truthfully, at every support level, for many seeds', () => {
		const seen = new Set<string>();
		for (let seed = 0; seed < 15; seed++)
			for (const s of practiceOf(seed)) {
				const p = s.problem;
				expect(clock.isCorrect(p, handsOf(p.time))).toBe(true);
				// The hour hand moves with the minutes: it sits on a number only at en punto.
				expect(handsOf(p.time).hour % 30 === 0).toBe(p.time.m === 0);
				expect(timeOf(handsOf(p.time))).toEqual(p.time);
				for (const t of [s.text, question(p), clock.worked(p), ...(options(p) ?? []).map((o) => o.label ?? '')]) {
					expect(t).not.toMatch(BAD_WORDS);
					expect(t).not.toMatch(EMOJI);
				}
				const mistakes = new Set(wrongs(p).map((w) => clock.diagnose(p, { support: s.support, work: null, answer: w })));
				for (const m of mistakes) {
					seen.add(m);
					expect(CLOCK_MISTAKES).toContain(m);
					for (const support of SUPPORTS) {
						const h = clock.hint(p, m, support);
						expect(h).not.toMatch(/undefined|NaN|coloreado|marcado/);
						expect(h).not.toMatch(EMOJI);
					}
				}
			}
		for (const m of [...NEW_MISTAKES.filter((m) => m !== 'clock:hour-past-half'), ...SPLIT_MISTAKES]) expect(seen).toContain(m);
	});

	it('mentions the blue minutes only where they show: guided reading Steps', () => {
		for (const s of practiceOf(3))
			if (/azules/.test(s.text)) expect(s.support === 'guided' && (s.problem.type === 'read' || s.problem.type === 'digital')).toBe(true);
	});

	it('gives hints that fit each problem kind', () => {
		const isDigitsOnly = (p: ClockProblem) => p.type === 'digital' || ((p.type === 'set' || p.type === 'pick') && p.show === 'digital');
		const phraseRead: ClockProblem = { type: 'read', time: { h: 2, m: 50 }, options: [], fives: true };
		const digitalRead: ClockProblem = { type: 'digital', time: { h: 2, m: 50 }, options: [], fives: true };
		const digitalSet: ClockProblem = { type: 'set', time: { h: 2, m: 50 }, show: 'digital', fives: true };
		const digitalPick: ClockProblem = { type: 'pick', time: { h: 2, m: 50 }, show: 'digital', options: [], fives: true };
		const phraseSet: ClockProblem = { type: 'set', time: { h: 2, m: 50 }, show: 'phrase', fives: true };
		const phrasePick: ClockProblem = { type: 'pick', time: { h: 2, m: 50 }, show: 'phrase', options: [], fives: true };

		for (const p of [digitalRead, digitalSet, digitalPick]) {
			expect(isDigitsOnly(p)).toBe(true);
			const h = clock.hint(p, 'clock:menos-as-y', 'guided');
			expect(h).toMatch(/reloj digital/);
			expect(h).toContain('2:50');
			expect(h).not.toMatch(/«menos»|«y»/);
		}
		for (const p of [phraseRead, phraseSet, phrasePick]) {
			expect(isDigitsOnly(p)).toBe(false);
			const h = clock.hint(p, 'clock:menos-as-y', 'guided');
			expect(h).toMatch(/«y»/);
			expect(h).toMatch(/«menos»/);
			expect(h).not.toMatch(/reloj digital/);
		}

		expect(clock.hint(digitalRead, 'clock:hour-past-half-next', 'guided')).toMatch(/reloj digital/);
		expect(clock.hint(digitalRead, 'clock:hour-past-half-next', 'guided')).not.toMatch(/«menos»/);
		expect(clock.hint(phraseRead, 'clock:hour-past-half-prev', 'guided')).toMatch(/«menos»/);
		expect(clock.hint(phraseRead, 'clock:hour-past-half-prev', 'guided')).not.toMatch(/reloj digital/);

		for (const m of ['clock:number-as-minutes', 'clock:minute-hand'] as const) {
			const h = clock.hint(phraseRead, m, 'guided');
			expect(h).toMatch(/5 en 5/);
			expect(h).not.toMatch(/y cuarto|y media|menos cuarto/);
		}
		expect(clock.hint(phraseRead, 'clock:hour-on-number', 'guided')).toMatch(/en punto/);
		expect(clock.hint(phraseRead, 'clock:hour-on-number', 'guided')).not.toMatch(/y cuarto|y media|menos cuarto/);
	});

	it('offers each answer once, never as a wrong option', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of [...practiceOf(seed).map((s) => s.problem), ...checkInM4(seed)]) {
				const o = options(p);
				if (!o) continue;
				expect(o.filter((x) => isCorrectClock(p, x.hands))).toHaveLength(1);
				expect(o.filter((x, i) => o.findIndex((y) => sameHands(x.hands, y.hands)) !== i)).toEqual([]);
				const labels = o.flatMap((x) => (x.label ? [x.label] : []));
				expect(new Set(labels).size).toBe(labels.length);
			}
	});

	it('offers a Refuerzo that counts the long hand in fives up to the time', () => {
		const p = practiceOf(5).find((s) => s.problem.time.m > 0)!.problem;
		expect(clock.refuerzo!(p)).toMatchObject({ kind: 'explore', widget: { type: 'times', times: walkFives(p.time), fives: true } });
		expect(walkFives({ h: 3, m: 50 }).at(-1)).toEqual({ h: 3, m: 50 });
		expect(walkFives({ h: 3, m: 50 })).toHaveLength(11);
	});

	it('needs M3 and X2 Completed', () => {
		expect(prerequisites('m4')).toEqual([
			{ unit: 'm3', mastered: false },
			{ unit: 'x2', mastered: false }
		]);
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.m4.unit(1).id).toBe('m4');
		expect(BUILT.m4.checkIn).toBeTypeOf('function');
	});
});

describe('checkInM4', () => {
	it('mixes problem kinds, «y» and «menos», without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInM4(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(clock.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['read', 'digital', 'set', 'pick']));
			expect(ps.some((p) => p.time.m < 30)).toBe(true);
			expect(ps.some((p) => p.time.m > 30)).toBe(true);
			for (const p of ps) expect(p.fives).toBe(true);
		}
	});
});
