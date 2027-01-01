import { describe, expect, it } from 'vitest';
import { answerOf, combined, type CombinedProblem } from '$lib/activities/combined/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { COMBINED_MISTAKES, evaluate, firstOp, opsOf, simulate, stepsOf, storyExpr, storyParts } from '$lib/math/combined';
import type { UnitMastery } from '$lib/progress/mastery';
import { BUILT } from './built';
import { checkInX15, CHECK_IN_SIZE, unitX15 } from './x15';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitX15(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX15(seed)];
const EMOJI = /\p{Extended_Pictographic}/u;
const exprOf = (p: CombinedProblem) => (p.task === 'story' ? storyExpr(p.story) : p.expr);

/** Every wrong answer worth trying, with the written work it comes with. */
function wrongAnswers(p: CombinedProblem): { answer: number; work: number | null }[] {
	if (p.task === 'story') return [{ answer: 1 - answerOf(p), work: null }];
	const ops = opsOf(p.expr).map((o) => o.id);
	if (p.task === 'pick') return ops.filter((i) => i !== answerOf(p)).map((answer) => ({ answer, work: null }));
	const out: { answer: number; work: number | null }[] = [];
	for (let n = 0; n <= 150; n++) if (n !== answerOf(p)) out.push({ answer: n, work: p.task === 'step' ? firstOp(p.expr) : null });
	if (p.task === 'step') for (const o of opsOf(p.expr)) if (o.id !== firstOp(p.expr)) out.push({ answer: o.value ?? 0, work: o.id });
	return out;
}

describe('unitX15', () => {
	const unit = unitX15(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x15');
		expect(unit.lessons).toHaveLength(4);
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			for (const r of [0, 1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('is tracked, registered and locked until X7 and S7a are Completed', () => {
		expect(BUILT.x15.checkIn).toBeDefined();
		expect(BUILT.x15.activity.id).toBe('combined');
		expect(checkInX15(1)).toHaveLength(CHECK_IN_SIZE);
		expect(prerequisites('x15').map((p) => p.unit)).toEqual(['x7', 's7a']);
		const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });
		const built = new Set(['x7', 's7a', 'x15']);
		expect(unitStatuses(built, { x7: m('completed') }).x15).toBe('locked');
		expect(unitStatuses(built, { x7: m('completed'), s7a: m('completed') }).x15).toBe('available');
	});

	it('computes every answer with the evaluator: whole, never negative on the way, divisions exact', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) {
				const e = exprOf(p);
				for (const s of stepsOf(e)) {
					expect(Number.isInteger(s.value)).toBe(true);
					expect(s.value).toBeGreaterThanOrEqual(0);
				}
				if (p.task === 'eval') expect(answerOf(p)).toBe(evaluate(e));
				if (p.task === 'step') expect(answerOf(p)).toBe(stepsOf(e)[0].value);
				if (p.task === 'pick') expect(answerOf(p)).toBe(firstOp(e));
				if (p.task === 'story') expect(evaluate(storyParts(p.story).options[1 - answerOf(p)])).not.toBe(evaluate(e));
			}
	});

	it('only practises expressions where a faulty order gives a different answer', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed))
				if (p.task !== 'story') {
					const right = stepsOf(p.expr)
						.map((s) => s.op)
						.join();
					const faulty = (['brackets-ignored', 'left-to-right', 'right-to-left'] as const)
						.map((o) => simulate(p.expr, o))
						.filter((s) => s.order.join() !== right);
					expect(faulty.length).toBeGreaterThan(0);
					for (const s of faulty) expect(s.value).not.toBe(evaluate(p.expr));
				}
	});

	it('offers every operation as an option, one of them right, and the same two story expressions (without and with brackets) whatever the answer', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				if (p.task === 'pick') {
					const ids = opsOf(p.expr).map((o) => o.id);
					expect(ids.filter((i) => combined.isCorrect(p, i))).toHaveLength(1);
				}
				if (p.task === 'story') {
					const opts = storyParts(p.story).options;
					expect(opts.filter((o) => o.includes('('))).toHaveLength(1);
					expect(new Set(opts.map((o) => o.replace(/[()]/g, ''))).size).toBe(1);
					expect([0, 1].filter((i) => combined.isCorrect(p, i))).toHaveLength(1);
				}
			}
	});

	it('gives a hint for every wrong answer that never gives the answer, at every support level, and a Refuerzo', () => {
		for (let seed = 0; seed < 6; seed++)
			for (const p of problems(seed)) {
				const ans = answerOf(p);
				for (const w of wrongAnswers(p))
					for (const sup of SUPPORTS) {
						const m = combined.diagnose(p, { support: sup, ...w });
						expect(COMBINED_MISTAKES).toContain(m);
						const h = combined.hint(p, m, sup);
						expect(h.length).toBeGreaterThan(10);
						if (p.task === 'step' || p.task === 'eval') expect(h).not.toMatch(new RegExp(`(^|[^\\d])${ans}([^\\d]|$)`));
						if (p.task === 'pick') for (const o of opsOf(p.expr)) expect(h).not.toContain(o.text);
						if (p.task === 'story') for (const o of storyParts(p.story).options) expect(h).not.toContain(o);
						// The underline is only shown on a guided eval Step.
						if (!(p.task === 'eval' && sup === 'guided')) expect(h).not.toMatch(/subrayad/);
					}
				const r = combined.refuerzo!(p);
				expect(r?.kind === 'explore' && r.widget?.expr).toBe(exprOf(p));
			}
	}, 30_000);

	it('diagnoses every mistake somewhere, with the faulty orders before a slip', () => {
		const seen = new Set<string>();
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed)) for (const w of wrongAnswers(p)) seen.add(combined.diagnose(p, { support: 'independent', ...w }));
		for (const m of COMBINED_MISTAKES) expect(seen).toContain(m);
	}, 30_000);

	it('puts the right story expression in either position for every story type, and never refers to a position', () => {
		const at = new Map<string, Set<number>>();
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed))
				if (p.task === 'story') {
					at.set(p.story.type, (at.get(p.story.type) ?? new Set()).add(answerOf(p)));
					const texts = [combined.worked(p), combined.refuerzo!(p)!.text, ...SUPPORTS.map((s) => combined.hint(p, 'combined:story-brackets', s))];
					for (const t of texts) expect(t).not.toMatch(/primera|segunda|de arriba|de abajo/i);
				}
		expect(at.size).toBe(4);
		for (const s of at.values()) expect(s).toEqual(new Set([0, 1]));
	});

	it('asks for the operation before the value on a step Step', () => {
		const p = practice(3).find((s) => s.problem.task === 'step')!.problem;
		expect(combined.prompt!(p, { support: 'guided', work: null })).toMatch(/toca/i);
		expect(combined.prompt!(p, { support: 'guided', work: 0 })).toBeNull();
	});

	it('gives a Worked explanation that ends at the answer', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				const w = combined.worked(p);
				if (p.task === 'eval') expect(w).toMatch(new RegExp(`= ${answerOf(p)}\\.$`));
				if (p.task === 'step') expect(w).toMatch(new RegExp(`= ${answerOf(p)}\\.$`));
				if (p.task === 'pick') expect(w).toMatch(/^Primero va la (suma|resta|multiplicación|división) /);
				if (p.task === 'story') expect(w.endsWith(`${storyExpr(p.story)}.`)).toBe(true);
			}
	});

	it('agrees in number, uses Spain notation and no emoji', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				const texts = [combined.worked(p), combined.refuerzo!(p)!.text, ...COMBINED_MISTAKES.flatMap((m) => SUPPORTS.map((s) => combined.hint(p, m, s)))];
				if (p.task === 'story') texts.push(Object.values(storyParts(p.story)).flat().join(' '));
				for (const t of texts) {
					expect(t).not.toMatch(EMOJI);
					expect(t).not.toMatch(/\b1 (bolsas|canicas|filas|huevos|cromos|amigos|paquetes|galletas)\b/);
					expect(t).not.toMatch(/[÷/*]|\d -/);
				}
			}
		for (const l of unit.lessons) for (const s of l.steps) expect(s.text).not.toMatch(EMOJI);
	});
});
