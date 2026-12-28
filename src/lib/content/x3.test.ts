import { describe, expect, it } from 'vitest';
import { entryText, guideCaption, pictureOf, questionOf, tables, verdictOf } from '$lib/activities/tables/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOf, splitOf, startOf, TABLES_MISTAKES, TABLES_X3_MISTAKES, valueOf, X3_TABLES, type TablesProblem } from '$lib/math/tables';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { checkInX3, CHECK_IN_SIZE, unitX3 } from './x3';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const MISTAKES = [...TABLES_MISTAKES, ...TABLES_X3_MISTAKES];
const practice = (seed: number) => unitX3(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX3(seed)];
const kind = (p: TablesProblem) => (p.type === 'product' ? p.ask : p.type);

function textsOf(p: TablesProblem): string[] {
	const texts = [questionOf(p), entryText(p), guideCaption(p), tables.worked(p), verdictOf(p)];
	for (const m of MISTAKES) for (const sup of SUPPORTS) texts.push(tables.hint(p, m, sup));
	const r = tables.refuerzo!(p);
	if (r) {
		texts.push(r.text);
		if (r.kind === 'explore' && r.widget?.caption) texts.push(r.widget.caption);
	}
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitX3(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'explore' && s.widget?.caption) texts.push(s.widget.caption);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	for (const p of checkInX3(seed)) texts.push(...textsOf(p));
	return texts;
}

function wrongAnswers(p: TablesProblem): number[] {
	if (p.type === 'pattern' || p.type === 'turn') return p.options.map((_, i) => i).filter((i) => !tables.isCorrect(p, i));
	return Array.from({ length: 111 }, (_, a) => a).filter((a) => !tables.isCorrect(p, a));
}

describe('unitX3', () => {
	const unit = unitX3(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x3');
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

	it('goes groups → strategies → order → missing factor and word problems', () => {
		const asks = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [kind(s.problem)] : []))));
		expect(asks[0]).toEqual(new Set(['skip', 'times', 'table']));
		expect(asks[1]).toEqual(new Set(['strategy', 'times']));
		expect(asks[2]).toEqual(new Set(['turn', 'turned', 'times']));
		expect(asks[3]).toEqual(new Set(['missing', 'word', 'table']));
	});

	it('works out ×4 by doubling twice and ×6 by doubling ×3 or by ×5 and one more, all three in Lesson 2', () => {
		const ss = unit.lessons[1].steps.flatMap((s) => (s.kind === 'practice' && s.problem.type === 'strategy' ? [s.problem] : []));
		expect(new Set(ss.map((p) => `${p.t}-${p.how}`))).toEqual(new Set(['4-double', '6-double', '6-five']));
	});

	it('asks only the 3, 4 and 6, from ×1 to ×10, with products up to 60', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) {
				if (p.type === 'pattern') throw new Error('no patterns in X3');
				expect(X3_TABLES).toContain(p.t);
				expect(p.n).toBeGreaterThanOrEqual(1);
				expect(p.n).toBeLessThanOrEqual(10);
				expect(p.n * p.t).toBeLessThanOrEqual(60);
			}
	});

	it('shows each strategy honestly: the picture splits every group into the two parts the words use', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const p of problems(seed)) {
				if (p.type !== 'strategy') continue;
				const pic = pictureOf(p)!;
				expect(pic).toEqual({ rows: p.n, cols: p.t, counts: false, split: splitOf(p) });
				const a = startOf(p);
				const P = p.n * p.t;
				if (p.how === 'five') expect(a + p.n).toBe(P);
				else expect(2 * a).toBe(P);
				expect(tables.worked(p)).toContain(`${a} + ${p.how === 'five' ? p.n : a} = ${P}`);
				// The guided caption starts the strategy but leaves the answer to the Learner.
				expect(guideCaption(p)).toContain(`= ${a}`);
				expect(guideCaption(p)).not.toContain(String(P));
			}
	});

	it('never marks the turned product wrong', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const p of problems(seed)) {
				if (p.type === 'product') {
					expect(tables.isCorrect(p, p.n * p.t)).toBe(true);
					expect(tables.isCorrect({ ...p, ask: p.ask === 'turned' ? 'times' : 'turned' }, p.n * p.t)).toBe(true);
				}
				if (p.type === 'strategy') expect(tables.isCorrect(p, p.n * p.t)).toBe(true);
				if (p.type === 'turn') p.options.forEach((o, i) => expect(tables.isCorrect(p, i)).toBe(valueOf(o) === p.n * p.t));
			}
	});

	it('never offers a right answer as a wrong option', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) if (p.type === 'turn') expect(p.options.filter((o) => valueOf(o) === p.n * p.t)).toHaveLength(1);
	});

	it('diagnoses only ids the Activity declares, and double-once only for ×4 and ×6', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed))
				for (const a of wrongAnswers(p)) {
					const m = tables.diagnose(p, { support: 'independent', work: null, answer: a });
					expect(tables.mistakes).toContain(m);
					if (m === 'tables:double-once') {
						expect(p.type === 'product' || p.type === 'strategy').toBe(true);
						if (p.type === 'product' || p.type === 'strategy') expect(a * 2).toBe(p.n * p.t);
					}
				}
	});

	it('gives a hint for every wrong answer at every support that names the table and never the answer, and a Refuerzo for every problem', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				for (const a of wrongAnswers(p))
					for (const sup of SUPPORTS) {
						const h = tables.hint(p, tables.diagnose(p, { support: sup, work: null, answer: a }), sup);
						expect(h).toContain(String(p.t));
						if (p.type === 'product' || p.type === 'strategy') expect(h).not.toContain(`= ${p.n * p.t}`);
					}
				const r = tables.refuerzo!(p);
				expect(r?.kind === 'explore' && r.widget).toBeTruthy();
			}
	});

	it('gives a Worked explanation that ends at the answer', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed)) {
				const want = p.type === 'pattern' ? p.options[answerOf(p)] : p.n * p.t;
				expect(tables.worked(p)).toContain(`= ${want}`);
			}
	});

	it('uses no emoji, and agrees in number and gender', () => {
		expectNoMatch(
			Array.from({ length: 20 }, (_, seed) => allTexts(seed)).flat(),
			/\p{Extended_Pictographic}/u,
			/\b1 (galletas|huevos|lápices|manzanas|platos|cajas|estuches|cestas|grupos|veces)\b/,
			/\b([02-9]|\d\d) (galleta|huevo|lápiz|manzana|plato|caja|estuche|cesta|grupo|vez)\b/,
			/\b(cuántos) (galletas|manzanas)|\b(cuántas) (huevos|lápices)/i,
			/cada (una?) (plato|estuche|grupo)|cada (uno) (caja|cesta)/,
			/las mismas|los mismos (galletas|huevos)/,
			/undefined|NaN/
		);
	});
});

describe('checkInX3', () => {
	it('mixes every table, a strategy and every problem kind without repeats', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps = checkInX3(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(tables.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['product', 'strategy', 'turn', 'missing']));
			expect(new Set(ps.filter((p) => p.type === 'product' && p.ask === 'times').map((p) => p.t))).toEqual(new Set(X3_TABLES));
		}
	});
});

describe('X3 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs X2 Mastered, and is built and tracked with a Reto', () => {
		expect(prerequisites('x3')).toEqual([{ unit: 'x2', mastered: true }]);
		const built = new Set(['x2', 'x3']);
		expect(unitStatuses(built, { x2: m('completed') }).x3).toBe('locked');
		expect(unitStatuses(built, { x2: m('mastered') }).x3).toBe('available');
		expect(BUILT.x3.activity).toBe(tables);
		expect(BUILT.x3.unit(1).id).toBe('x3');
		expect(BUILT.x3.checkIn).toBeTypeOf('function');
	});
});
