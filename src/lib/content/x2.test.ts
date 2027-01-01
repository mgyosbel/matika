import { describe, expect, it } from 'vitest';
import { entryText, guideCaption, pictureOf, questionOf, tables, verdictOf } from '$lib/activities/tables/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOf, inTable, TABLES, TABLES_MISTAKES, valueOf, type TablesProblem } from '$lib/math/tables';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { checkInX2, CHECK_IN_SIZE, unitX2 } from './x2';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitX2(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX2(seed)];
const kind = (p: TablesProblem) => (p.type === 'product' ? p.ask : p.type);

function textsOf(p: TablesProblem): string[] {
	const texts = [questionOf(p), entryText(p), guideCaption(p), tables.worked(p), verdictOf(p)];
	for (const m of TABLES_MISTAKES) for (const sup of SUPPORTS) texts.push(tables.hint(p, m, sup));
	const r = tables.refuerzo!(p);
	if (r) {
		texts.push(r.text);
		if (r.kind === 'explore' && r.widget?.caption) texts.push(r.widget.caption);
	}
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitX2(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'explore' && s.widget?.caption) texts.push(s.widget.caption);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	for (const p of checkInX2(seed)) texts.push(...textsOf(p));
	return texts;
}

/** The hint shown for a wrong answer, at every support level. */
function wrongAnswers(p: TablesProblem): number[] {
	if (p.type === 'pattern' || p.type === 'turn') return p.options.map((_, i) => i).filter((i) => !tables.isCorrect(p, i));
	return Array.from({ length: 111 }, (_, a) => a).filter((a) => !tables.isCorrect(p, a));
}

describe('unitX2', () => {
	const unit = unitX2(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x2');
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

	it('goes groups → patterns → order → missing factor and word problems, with a table written in the notebook', () => {
		const asks = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [kind(s.problem)] : []))));
		expect(asks[0]).toEqual(new Set(['skip', 'times', 'table']));
		expect(asks[1]).toEqual(new Set(['pattern', 'times', 'table']));
		expect(asks[2]).toEqual(new Set(['turn', 'turned', 'times']));
		expect(asks[3]).toEqual(new Set(['missing', 'word', 'table']));
		// The missing factor only comes after every table is known.
		expect(
			unit.lessons
				.slice(0, 3)
				.flatMap((l) => l.steps)
				.some((s) => s.kind === 'practice' && s.problem.type === 'missing')
		).toBe(false);
	});

	it('asks only the 2, 5 and 10, from ×1 to ×10, with products up to 100, and never asks ×0', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) {
				expect(TABLES).toContain(p.t);
				if (p.type === 'pattern') continue;
				expect(p.n).toBeGreaterThanOrEqual(1);
				expect(p.n).toBeLessThanOrEqual(10);
				expect(p.n * p.t).toBeLessThanOrEqual(100);
			}
	});

	it('only explains ×0, flagged as not practised', () => {
		const zero = unit.lessons[0].steps.filter((s) => s.text.includes('0 × 5'));
		expect(zero).toHaveLength(1);
		expect(zero[0].kind).toBe('explore');
		expect(zero[0].text).toContain('no lo vamos a practicar');
	});

	it('never marks the turned product wrong', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const p of problems(seed)) {
				if (p.type === 'product') {
					expect(tables.isCorrect(p, p.n * p.t)).toBe(true);
					expect(tables.isCorrect({ ...p, ask: p.ask === 'turned' ? 'times' : 'turned' }, p.n * p.t)).toBe(true);
				}
				if (p.type === 'turn') p.options.forEach((o, i) => expect(tables.isCorrect(p, i)).toBe(valueOf(o) === p.n * p.t));
			}
	});

	it('never offers a right answer as a wrong option', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) {
				if (p.type === 'pattern') expect(p.options.filter((o) => inTable(p.t, o))).toHaveLength(1);
				if (p.type === 'turn') expect(p.options.filter((o) => valueOf(o) === p.n * p.t)).toHaveLength(1);
			}
	});

	it('gives a hint that names a number of the problem for every wrong answer, and a Refuerzo for every problem', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				for (const a of wrongAnswers(p))
					for (const sup of SUPPORTS) {
						const h = tables.hint(p, tables.diagnose(p, { support: sup, work: null, answer: a }), sup);
						expect(h).toContain(String(p.t));
						// A hint never gives away the answer as a sum.
						if (p.type === 'product') expect(h).not.toContain(`= ${p.n * p.t}`);
					}
				const r = tables.refuerzo!(p);
				expect(r?.kind === 'explore' && r.widget).toBeTruthy();
			}
	});

	it('mentions the picture only when there is one, and the missing-factor hint never names the answer as written', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed)) {
				expect(pictureOf(p) !== null).toBe(p.type === 'product' && p.ask === 'skip');
				if (p.type === 'missing') expect(tables.hint(p, 'tables:missing-copied', 'guided')).not.toMatch(new RegExp(`no es ${p.n}\\b`));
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

describe('checkInX2', () => {
	it('mixes every table and problem kind without repeats', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps = checkInX2(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(tables.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['product', 'pattern', 'turn', 'missing']));
			expect(new Set(ps.filter((p) => p.type === 'product' && p.ask === 'times').map((p) => p.t))).toEqual(new Set(TABLES));
		}
	});
});

describe('X2 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs X1 and N1 Completed, and is built and tracked with a Reto', () => {
		expect(prerequisites('x2')).toEqual([
			{ unit: 'x1', mastered: false },
			{ unit: 'n1', mastered: false }
		]);
		const built = new Set(['x1', 'n1', 'x2']);
		expect(unitStatuses(built, { x1: m('completed'), n1: m('in-progress') }).x2).toBe('locked');
		expect(unitStatuses(built, { x1: m('in-progress'), n1: m('completed') }).x2).toBe('locked');
		expect(unitStatuses(built, { x1: m('completed'), n1: m('completed') }).x2).toBe('available');
		expect(BUILT.x2.activity).toBe(tables);
		expect(BUILT.x2.unit(1).id).toBe('x2');
		expect(BUILT.x2.checkIn).toBeTypeOf('function');
	});
});
