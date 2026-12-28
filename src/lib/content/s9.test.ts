import { describe, expect, it } from 'vitest';
import { answerOf, modelOptions, problems, questionOptions, type ProblemsProblem } from '$lib/activities/problems/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOfStory, barModel, isTrue, PROBLEMS_MISTAKES, solveModel, storyParts, storyText, STORY_TYPES } from '$lib/math/problems';
import type { UnitMastery } from '$lib/progress/mastery';
import { BUILT } from './built';
import { checkInS9, CHECK_IN_SIZE, unitS9 } from './s9';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitS9(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

describe('unitS9', () => {
	const unit = unitS9(42);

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
			expect(ranks[0]).toBe(0);
			for (const r of [1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('goes find the question → choose the bars → fill in the bars → solve, every paper Step a solve', () => {
		const tasks = unit.lessons.map(
			(l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' && s.support !== 'paper' ? [s.problem.task] : [])))
		);
		expect(tasks).toEqual([new Set(['question']), new Set(['model']), new Set(['label']), new Set(['solve'])]);
		for (const s of practice(1)) if (s.support === 'paper') expect(s.problem.task).toBe('solve');
	});

	it('uses every story type, and draws bars only after they are taught', () => {
		expect(new Set(practice(3).map((s) => s.problem.story.type))).toEqual(new Set(STORY_TYPES));
		const l1 = unit.lessons[0].steps;
		for (const s of l1) {
			if (s.kind === 'explore') expect(s.widget?.bars).toBe(false);
			else expect(s.text).not.toMatch(/barras/);
		}
	});

	it('shows true bar models in every explore Step, with the numbers its text says', () => {
		for (const l of unit.lessons)
			for (const s of l.steps) {
				if (s.kind !== 'explore' || !s.widget) continue;
				expect(isTrue(barModel(s.widget.story, 'right'))).toBe(true);
				for (const n of s.text.match(/\d+/g) ?? []) {
					const st = s.widget.story;
					expect([st.x, st.y, answerOfStory(st)]).toContain(Number(n));
				}
			}
	});

	it('mentions the bars in a Step text only where they are on screen or drawn on paper', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const s of practice(seed)) {
				if (!/Mira las barras/.test(s.text)) continue;
				expect(['model', 'label', 'solve']).toContain(s.problem.task);
				if (s.problem.task === 'solve') expect(s.support).toBe('guided');
			}
	});

	it('uses no emoji and true singulars in every text, story, option, hint and worked example', () => {
		const texts: string[] = [];
		for (let seed = 1; seed < 40; seed++)
			for (const l of unitS9(seed).lessons)
				for (const s of l.steps) {
					texts.push(s.text);
					if (s.kind !== 'practice') continue;
					const p = s.problem;
					texts.push(storyText(p.story), problems.worked(p), ...storyParts(p.story).frame);
					if (p.task === 'question') texts.push(...questionOptions(p));
					const r = problems.refuerzo!(p);
					if (r) texts.push(r.text);
					for (const m of PROBLEMS_MISTAKES) for (const sup of SUPPORTS) texts.push(problems.hint(p, m, sup));
				}
		for (const t of texts) {
			expect(t).not.toMatch(/\p{Extended_Pictographic}/u);
			expect(t).not.toMatch(/\b1 (?!es\b)[a-záéíóúñ]+s\b/);
			expect(t).not.toMatch(/\b([02-9]|\d\d) (cromo|niño|gorrión|canica|página|vaso|gol|vez|pegatina|paloma|pulsera)\b/);
			expect(t).not.toMatch(/€|euro|dinero/);
		}
	}, 30_000);

	it('never offers a correct answer as a wrong option', () => {
		for (let seed = 0; seed < 60; seed++)
			for (const { problem: p } of practice(seed)) {
				if (p.task === 'question') {
					const opts = questionOptions(p);
					expect(new Set(opts).size).toBe(3);
					expect(opts.filter((o) => o === storyParts(p.story).question)).toHaveLength(1);
				}
				if (p.task === 'model') {
					const [a, b] = modelOptions(p);
					const ok = answerOfStory(p.story);
					expect([solveModel(a), solveModel(b)].filter((v) => v === ok)).toHaveLength(1);
					expect(solveModel(modelOptions(p)[p.right])).toBe(ok);
				}
				if (p.task === 'label') expect(p.story.x).not.toBe(p.story.y);
			}
	});

	it('diagnoses each task, and keeps hints honest about the bars', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const { problem: p, support } of practice(seed)) {
				const d = (answer: number) => problems.diagnose(p, { answer, support, work: null });
				expect(problems.isCorrect(p, answerOf(p))).toBe(true);
				if (p.task === 'question') expect(d((answerOf(p) + 1) % 3)).toBe('problems:known-question');
				if (p.task === 'model') expect(d(1 - p.right)).toBe('problems:wrong-model');
				if (p.task === 'label') expect(d(p.story[p.blank === 'x' ? 'y' : 'x'])).toBe('problems:wrong-label');
				if (p.task === 'solve')
					for (const m of PROBLEMS_MISTAKES) expect(problems.hint(p, m, support)).not.toMatch(/barra|dibujo/);
			}
	});
});

describe('checkInS9', () => {
	it('asks every story type to be solved, without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps: ProblemsProblem[] = checkInS9(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(problems.key)).size).toBe(CHECK_IN_SIZE);
			expect(ps.every((p) => p.task === 'solve')).toBe(true);
			expect(new Set(ps.map((p) => p.story.type))).toEqual(new Set(STORY_TYPES));
		}
	});
});

describe('S9 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });
	const built = new Set(['n1', 'n2', 's1', 's2', 's3', 's4', 's9']);
	const before = { n1: m('completed'), n2: m('completed'), s1: m('mastered'), s2: m('completed'), s3: m('completed') };

	it('needs S4 Completed', () => {
		expect(prerequisites('s9')).toEqual([{ unit: 's4', mastered: false }]);
		expect(unitStatuses(built, { ...before, s4: m('in-progress') }).s9).toBe('locked');
		expect(unitStatuses(built, { ...before, s4: m('completed') }).s9).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.s9.activity).toBe(problems);
		expect(BUILT.s9.unit(1).id).toBe('s9');
		expect(BUILT.s9.checkIn).toBeTypeOf('function');
	});
});
