import { describe, expect, it } from 'vitest';
import { duration, options, question } from '$lib/activities/duration/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { DURATION_MISTAKES, dur, rightAnswer, type DurationProblem } from '$lib/math/duration';
import { BUILT } from './built';
import { checkInM10, CHECK_IN_SIZE, unitM10 } from './m10';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const BAD_WORDS = /undefined|NaN|las 1:|la ([2-9]|1[0-2]):|\b1 (minutos|horas|segundos)\b|\b([02-9]|\d\d+) (minuto|hora|segundo)\b(?!s)/;
const practiceOf = (seed: number) => unitM10(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

/** Wrong answers worth trying: the other options, or typed slips. */
const wrongs = (p: DurationProblem): number[] => {
	const o = options(p);
	if (o) return o.map((x) => x.value).filter((v) => !duration.isCorrect(p, v));
	return [rightAnswer(p) + 10, rightAnswer(p) - 1, p.type === 'convert' ? p.n * 100 + p.m : 0];
};

describe('unitM10', () => {
	const unit = unitM10(42);

	it('is built on its own duration Activity, tracked with a Reto', () => {
		expect(BUILT.m10.activity).toBe(duration);
		expect(BUILT.m10.unit(1).id).toBe('m10');
		expect(BUILT.m10.checkIn).toBeTypeOf('function');
	});

	it('prefixes every mistake id with the Activity', () => {
		for (const m of DURATION_MISTAKES) expect(m).toMatch(/^duration:/);
		expect(DURATION_MISTAKES[0]).toBe('duration:base-100');
	});

	it('has 4 Lessons of 8–15 Steps that fade support, each with a Paper Step', () => {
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

	it('covers every problem kind, crossing the hour, and the three stories', () => {
		const ps = Array.from({ length: 5 }, (_, i) => i)
			.flatMap(practiceOf)
			.map((s) => s.problem);
		expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['elapsed', 'end', 'start', 'convert', 'split', 'unit']));
		expect(ps.some((p) => p.type === 'elapsed' && p.from.m > p.to.m)).toBe(true);
		expect(new Set(ps.flatMap((p) => ('story' in p && p.story ? [p.story] : [])))).toEqual(new Set(['partido', 'receta', 'clase', 'pelicula']));
		expect(ps.some((p) => p.type === 'elapsed' && p.words)).toBe(true);
	});

	it('asks, explains and hints every problem truthfully, at every support level, for many seeds', () => {
		const seen = new Set<string>();
		for (let seed = 0; seed < 30; seed++)
			for (const s of [...practiceOf(seed), ...checkInM10(seed).map((problem) => ({ problem, text: '', support: 'independent' as const }))]) {
				const p = s.problem;
				expect(duration.isCorrect(p, rightAnswer(p))).toBe(true);
				for (const t of [s.text, question(p), duration.worked(p), ...(options(p) ?? []).map((o) => o.label)]) {
					expect(t).not.toMatch(BAD_WORDS);
					expect(t).not.toMatch(EMOJI);
				}
				for (const w of wrongs(p)) {
					const m = duration.diagnose(p, { support: s.support, work: null, answer: w });
					seen.add(m);
					expect(DURATION_MISTAKES).toContain(m);
					for (const support of SUPPORTS) {
						const h = duration.hint(p, m, support);
						expect(h).not.toMatch(/undefined|NaN/);
						expect(h.length).toBeGreaterThan(20);
						expect(h).not.toMatch(EMOJI);
						// Each hint fits its problem kind.
						if (p.type === 'start') expect(h).not.toMatch(/hacia delante|después de las/);
						if (p.type === 'end') expect(h).not.toMatch(/hacia atrás|antes de las/);
						if (p.type === 'unit') expect(h).toMatch(/segundo/);
						if (p.type === 'convert' && p.what === 'min-s') expect(h).toMatch(/segundos/);
					}
				}
				const refuerzo = duration.refuerzo!(p);
				expect(refuerzo?.kind).toBe('explore');
				if (refuerzo?.kind === 'explore' && refuerzo.widget) expect(refuerzo.widget.to).toBeGreaterThan(refuerzo.widget.from);
			}
		for (const m of ['duration:base-100', 'duration:hours-only', 'duration:no-carry', 'duration:swapped', 'duration:hundred', 'duration:wrong-unit'])
			expect(seen).toContain(m);
	});

	it('offers each answer once and never a right answer as a wrong one', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const p of [...practiceOf(seed).map((s) => s.problem), ...checkInM10(seed)]) {
				const o = options(p);
				if (!o) continue;
				expect(o.filter((x) => duration.isCorrect(p, x.value))).toHaveLength(1);
				expect(new Set(o.map((x) => x.label)).size).toBe(o.length);
				// «90 min» and «1 h y 30 min» are the same: every duration is written one way only.
				if (p.type === 'elapsed' || p.type === 'split') for (const x of o) expect(x.label).toBe(dur(x.value));
			}
	});

	it('builds its worked text, not patches it', () => {
		expect(duration.worked({ type: 'split', minutes: 130, options: [] })).toBe(
			'60 minutos son 1 hora; 120 minutos son 2 horas. De 130 minutos sobran 10 minutos: 2\u00a0h y 10\u00a0min.'
		);
		expect(duration.worked({ type: 'unit', thing: 'palmada', options: [] })).toMatch(/^Dar una palmada dura más o menos 1 segundo\./);
		expect(duration.worked({ type: 'unit', thing: 'cole', options: [] })).toMatch(/^Un día de cole dura unas 5 horas\./);
	});

	it('writes singular units for one', () => {
		const p: DurationProblem = { type: 'unit', thing: 'palmada', options: [0, 1, 2] };
		expect(options(p)!.map((o) => o.label)).toEqual(['1 segundo', '1 minuto', '1 hora']);
		expect(question({ type: 'convert', what: 'min-s', n: 1, m: 0 })).toBe('¿Cuántos segundos son 1 minuto?');
		expect(question({ type: 'convert', what: 'h-min', n: 1, m: 0 })).toBe('¿Cuántos minutos son 1 hora?');
	});

	it('says the times like M4: «la 1:30», «las 10:45», or in words', () => {
		expect(question({ type: 'elapsed', from: { h: 1, m: 30 }, to: { h: 2, m: 15 }, options: [] })).toBe('¿Cuánto tiempo pasa desde la 1:30 hasta las 2:15?');
		expect(question({ type: 'elapsed', from: { h: 10, m: 30 }, to: { h: 11, m: 45 }, options: [], words: true })).toBe(
			'¿Cuánto tiempo pasa desde las diez y media hasta las doce menos cuarto?'
		);
	});

	it('explains 10:45 to 11:20 by counting on', () => {
		const p: DurationProblem = { type: 'elapsed', from: { h: 10, m: 45 }, to: { h: 11, m: 20 }, options: [] };
		expect(duration.worked(p)).toBe('Desde las 10:45 contamos 35 minutos hasta las 11:20. En total, 35 minutos: 35\u00a0min.');
		const q: DurationProblem = { type: 'elapsed', from: { h: 9, m: 50 }, to: { h: 11, m: 20 }, options: [] };
		expect(duration.worked(q)).toBe(
			'Desde las 9:50 contamos 1 hora hasta las 10:50, y 30 minutos más hasta las 11:20. En total, 1 hora y 30 minutos: 1\u00a0h y 30\u00a0min.'
		);
	});

	it('needs M4 Mastered and S6 Completed', () => {
		expect(prerequisites('m10')).toEqual([
			{ unit: 'm4', mastered: true },
			{ unit: 's6', mastered: false }
		]);
	});
});

describe('checkInM10', () => {
	it('mixes problem kinds without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInM10(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(duration.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(5);
		}
	});
});
