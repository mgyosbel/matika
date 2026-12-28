import { describe, expect, it } from 'vitest';
import { answerOf, hiddenOptions, problems, type TwoStepProblem } from '$lib/activities/problems/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { isTrue, PROBLEMS_MISTAKES } from '$lib/math/problems';
import { midOf, twoStepAnswer, twoStepModels, twoStepParts, twoStepText, TWO_STEP_TYPES } from '$lib/math/two-step';
import type { UnitMastery } from '$lib/progress/mastery';
import { BUILT } from './built';
import { checkInS10, CHECK_IN_SIZE, unitS10 } from './s10';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitS10(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

describe('unitS10', () => {
	const unit = unitS10(42);

	it('has 3 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(3);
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
			expect(ranks[0]).toBe(0);
			for (const r of [1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('goes find the hidden question → two entries → one entry, whole problems only after step by step', () => {
		const tasks = unit.lessons.map(
			(l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' && s.support !== 'paper' ? [s.problem.task] : [])))
		);
		expect(tasks).toEqual([new Set(['hidden']), new Set(['steps']), new Set(['whole'])]);
		const paper = unitS10(1).lessons.map((l) => l.steps.flatMap((s) => (s.kind === 'practice' && s.support === 'paper' ? [s.problem.task] : [])));
		expect(paper[0].every((t) => t === 'hidden')).toBe(true);
		for (const l of paper.slice(1)) expect(l.every((t) => t === 'whole')).toBe(true);
	});

	it('asks to draw both bars on the paper Steps after bars are taught', () => {
		for (const l of unit.lessons.slice(1))
			for (const s of l.steps) if (s.kind === 'practice' && s.support === 'paper') expect(s.text).toMatch(/dos barras|las barras de los dos pasos/);
		for (const s of unit.lessons[0].steps) expect(s.text).not.toMatch(/barras/);
	});

	it('uses every story type, the «menos» trap included', () => {
		expect(new Set(practice(3).map((s) => s.problem.story.type))).toEqual(new Set(TWO_STEP_TYPES));
	});

	it('shows true linked bar models in every explore Step, with the numbers its text says', () => {
		for (const l of unit.lessons)
			for (const s of l.steps) {
				if (s.kind !== 'explore' || !s.widget) continue;
				const st = s.widget.two;
				for (const m of twoStepModels(st)) expect(isTrue(m)).toBe(true);
				for (const n of s.text.match(/\d+/g) ?? []) expect([st.a, st.b, st.c, midOf(st), twoStepAnswer(st), 1, 2]).toContain(Number(n));
			}
	});

	it('mentions the bars in a Step text only where they are on screen or drawn on paper', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const s of practice(seed)) if (/Mira las barras/.test(s.text)) expect(s.support).toBe('guided');
	});

	it('uses no emoji, no money and true singulars in every text, story, option, hint and worked example', () => {
		const texts: string[] = [];
		for (let seed = 1; seed < 40; seed++)
			for (const l of unitS10(seed).lessons)
				for (const s of l.steps) {
					texts.push(s.text);
					if (s.kind !== 'practice') continue;
					const p = s.problem;
					const t = twoStepParts(p.story);
					texts.push(twoStepText(p.story), problems.worked(p), ...t.frame, ...t.midFrame, ...t.why);
					if (p.task === 'hidden') texts.push(...hiddenOptions(p));
					const r = problems.refuerzo!(p);
					if (r) texts.push(r.text);
					for (const m of PROBLEMS_MISTAKES) for (const sup of SUPPORTS) texts.push(problems.hint(p, m, sup));
					texts.push(problems.prompt!(p, { support: s.support, work: null }) ?? '', problems.prompt!(p, { support: s.support, work: 0 }) ?? '');
				}
		for (const t of texts) {
			expect(t).not.toMatch(/\p{Extended_Pictographic}/u);
			expect(t).not.toMatch(/\b1 (?!es\b)[a-záéíóúñ]+s\b/);
			expect(t).not.toMatch(/\b([02-9]|\d\d) (cromo|niño|canica|gol|paloma|pulsera|pegatina)\b/);
			expect(t).not.toMatch(/€|euro|dinero|precio|cuesta/);
		}
	}, 30_000);

	it('never offers a correct answer as a wrong option', () => {
		for (let seed = 0; seed < 60; seed++)
			for (const { problem: p } of practice(seed)) {
				if (p.task !== 'hidden') continue;
				const opts = hiddenOptions(p);
				expect(new Set(opts).size).toBe(3);
				expect(opts.filter((o) => o === twoStepParts(p.story).hidden)).toHaveLength(1);
				expect(opts[answerOf(p)]).toBe(twoStepParts(p.story).hidden);
			}
	});

	it('diagnoses each task, checks step 1, and keeps hints true without bars', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const { problem: p, support } of practice(seed)) {
				const d = (answer: number) => problems.diagnose(p, { answer, support, work: null });
				expect(problems.isCorrect(p, answerOf(p))).toBe(true);
				if (p.task === 'hidden') {
					expect(d(p.order.indexOf(1))).toBe('problems:final-first');
					expect(d(p.order.indexOf(2))).toBe('problems:known-question');
				} else {
					expect(d(midOf(p.story))).toBe('problems:step-one-only');
					for (const m of PROBLEMS_MISTAKES) expect(problems.hint(p, m, support)).not.toMatch(/barra|dibujo/);
				}
				const prompt = (work: number | null) => problems.prompt!(p, { support, work });
				if (p.task === 'steps') {
					expect(prompt(null)).toMatch(/Primero/);
					expect(prompt(midOf(p.story))).toBeNull();
					const wrongMid = problems.diagnose(p, { answer: answerOf(p) + 1, support, work: midOf(p.story) + 1 });
					expect(wrongMid).toBe('problems:step-one-wrong');
					expect(problems.hint(p, wrongMid, support)).toMatch(new RegExp(`Revisa el paso 1.*${p.story.a} . ${p.story.b}`));
				} else expect(prompt(null)).toBeNull();
			}
	});

	it('works every whole problem out in two true steps', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const { problem: p } of practice(seed)) {
				if (p.task === 'hidden') continue;
				const w = problems.worked(p);
				expect(w).toContain(`= ${midOf(p.story)}.`);
				expect(w).toContain(`= ${twoStepAnswer(p.story)}.`);
			}
	});
});

describe('checkInS10', () => {
	it('asks every story type to be solved in one entry, without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps: TwoStepProblem[] = checkInS10(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(problems.key)).size).toBe(CHECK_IN_SIZE);
			expect(ps.every((p) => p.task === 'whole')).toBe(true);
			expect(new Set(ps.map((p) => p.story.type))).toEqual(new Set(TWO_STEP_TYPES));
		}
	});
});

describe('S10 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs S9 Mastered and S7a Completed', () => {
		expect(prerequisites('s10')).toEqual([
			{ unit: 's9', mastered: true },
			{ unit: 's7a', mastered: false }
		]);
		const built = new Set(['s9', 's7a', 's10']);
		const done = { s9: m('mastered'), s7a: m('completed') };
		expect(unitStatuses(built, { ...done, s9: m('completed') }).s10).toBe('locked');
		expect(unitStatuses(built, { ...done, s7a: m('in-progress') }).s10).toBe('locked');
		expect(unitStatuses(built, done).s10).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.s10.activity).toBe(problems);
		expect(BUILT.s10.unit(1).id).toBe('s10');
		expect(BUILT.s10.checkIn).toBeTypeOf('function');
	});
});
