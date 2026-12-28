import { describe, expect, it } from 'vitest';
import { options, question, ruler } from '$lib/activities/ruler/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { answerOfLength, LENGTH_MISTAKES, type LengthProblem } from '$lib/math/length';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { checkInM2, CHECK_IN_SIZE, unitM2 } from './m2';

const practiceOf = (seed: number) => unitM2(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

const wrongs = (p: LengthProblem) => {
	const o = options(p);
	const c = answerOfLength(p);
	return o ? o.map((_, i) => i).filter((i) => i !== c) : [c - 2, c - 1, c + 1, c + 2, c / 10, 1].filter((n) => n >= 0);
};

describe('unitM2', () => {
	const unit = unitM2(42);

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.id).toBe('m2');
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore on', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			expect(ranks).toContain(1);
			expect(ranks).toContain(2);
		}
	});

	it('covers every problem kind, a paper line to draw and the shifted ruler', () => {
		const steps = practiceOf(42);
		expect(new Set(steps.map((s) => s.problem.type))).toEqual(new Set(['palmos', 'read', 'estimate', 'draw', 'metre', 'unit', 'combine']));
		expect(steps.some((s) => s.problem.type === 'draw' && s.support === 'paper')).toBe(true);
		expect(steps.some((s) => s.problem.type === 'read' && s.problem.start > 0)).toBe(true);
	});

	it('puts things at 0 on the ruler, except on Steps flagged as harder', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const s of practiceOf(seed)) {
				const p = s.problem;
				if (p.type !== 'read') continue;
				if (p.start > 0) expect(s.text).toMatch(/Más difícil/);
				else expect(s.text).not.toMatch(/Más difícil/);
			}
		for (const seed of [1, 7, 100]) for (const p of checkInM2(seed)) if (p.type === 'read') expect(p.start).toBe(0);
	});

	it('follows every estimate with measuring the same thing from 0', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const l of unitM2(seed).lessons)
				l.steps.forEach((s, i) => {
					if (s.kind !== 'practice' || s.problem.type !== 'estimate') return;
					const next = l.steps[i + 1];
					expect(next.kind === 'practice' && next.problem).toEqual({ type: 'read', thing: s.problem.thing, start: 0, length: s.problem.length });
				});
	});

	it('shows no emoji in any text: Steps, questions, options, hints, worked examples, Refuerzos or the Reto', () => {
		const emoji = /\p{Extended_Pictographic}/u;
		const texts: string[] = [ruler.checkInText];
		const problems: LengthProblem[] = [];
		for (let seed = 0; seed < 30; seed++) {
			for (const l of unitM2(seed).lessons) {
				texts.push(l.title);
				for (const s of l.steps) {
					texts.push(s.text);
					if (s.kind === 'practice') problems.push(s.problem);
				}
			}
			problems.push(...checkInM2(seed));
		}
		for (const p of problems) {
			texts.push(question(p), ruler.worked(p), ...(options(p) ?? []));
			for (const m of LENGTH_MISTAKES) for (const sup of ['guided', 'independent', 'paper'] as const) texts.push(ruler.hint(p, m, sup));
			const r = ruler.refuerzo!(p);
			if (r) texts.push(r.text);
		}
		expectNoMatch(texts, emoji);
	});

	it('demos measure from 0', () => {
		for (const l of unit.lessons)
			for (const s of l.steps) if (s.kind === 'explore' && s.widget?.type === 'ruler') expect(s.widget.length).toBeGreaterThan(0);
	});

	it('asks, explains and hints every problem truthfully, for many seeds', () => {
		const bad: unknown[] = [];
		const hints: string[] = [];
		for (let seed = 0; seed < 50; seed++)
			for (const s of practiceOf(seed)) {
				const p = s.problem;
				const c = answerOfLength(p);
				const worked = ruler.worked(p);
				if (!ruler.isCorrect(p, c) || !/\?$/.test(question(p)) || /undefined|NaN/.test(worked)) bad.push(p);
				if (!worked.includes(String(p.type === 'palmos' || p.type === 'unit' ? '' : c))) bad.push(p);
				for (const w of wrongs(p)) {
					const m = ruler.diagnose(p, { support: s.support, work: null, answer: w });
					if (!(LENGTH_MISTAKES as readonly string[]).includes(m)) bad.push({ p, w, m });
					for (const support of ['guided', 'independent', 'paper'] as const) hints.push(ruler.hint(p, m, support));
				}
			}
		expect(bad).toEqual([]);
		expectNoMatch(hints, /undefined|NaN/);
	});

	it('writes lengths the Spain way: number, space, symbol', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const s of practiceOf(seed)) {
				const all = [s.text, question(s.problem), ruler.worked(s.problem), ...(options(s.problem) ?? [])].join(' ');
				expect(all).not.toMatch(/\d(cm|m)\b/);
				expect(all).not.toMatch(/\bcms\b|\bmts\b/);
			}
	});

	it('needs M1 and N2 Completed', () => {
		expect(prerequisites('m2')).toEqual([
			{ unit: 'm1', mastered: false },
			{ unit: 'n2', mastered: false }
		]);
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.m2.unit(1).id).toBe('m2');
		expect(BUILT.m2.checkIn).toBeTypeOf('function');
	});
});

describe('checkInM2', () => {
	it('mixes problem kinds without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInM2(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(ruler.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(5);
		}
	});
});
