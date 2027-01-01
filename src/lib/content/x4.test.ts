import { describe, expect, it } from 'vitest';
import { entryText, guideCaption, pictureOf, questionOf, tables, verdictOf } from '$lib/activities/tables/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import {
	answerOf,
	crossedOf,
	inTable,
	planOf,
	splitOf,
	startOf,
	TABLES_MISTAKES,
	TABLES_X3_MISTAKES,
	TABLES_X4_MISTAKES,
	valueOf,
	X4_TABLES,
	type TablesProblem
} from '$lib/math/tables';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { checkInX4, CHECK_IN_SIZE, unitX4 } from './x4';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const MISTAKES = [...TABLES_MISTAKES, ...TABLES_X3_MISTAKES, ...TABLES_X4_MISTAKES];
const practice = (seed: number) => unitX4(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX4(seed)];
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
	for (const l of unitX4(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'explore' && s.widget?.caption) texts.push(s.widget.caption);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	for (const p of checkInX4(seed)) texts.push(...textsOf(p));
	return texts;
}

function wrongAnswers(p: TablesProblem): number[] {
	if (p.type === 'pattern' || p.type === 'turn') return p.options.map((_, i) => i).filter((i) => !tables.isCorrect(p, i));
	return Array.from({ length: 111 }, (_, a) => a).filter((a) => !tables.isCorrect(p, a));
}

describe('unitX4', () => {
	const unit = unitX4(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x4');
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

	it('goes ×8 → ×9 and its pattern → ×7 and the order → missing factor and word problems', () => {
		const asks = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [kind(s.problem)] : []))));
		expect(asks[0]).toEqual(new Set(['strategy', 'times']));
		expect(asks[1]).toEqual(new Set(['strategy', 'pattern', 'times']));
		expect(asks[2]).toEqual(new Set(['strategy', 'turn', 'known', 'times']));
		expect(asks[3]).toEqual(new Set(['missing', 'word', 'table']));
		const plans = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' && s.problem.type === 'strategy' ? [planOf(s.problem)] : []))));
		expect(plans.slice(0, 3)).toEqual([new Set(['8-double']), new Set(['9-ten']), new Set(['7-five'])]);
	});

	it('asks only the 7, 8 and 9 (and the 9 for patterns), from ×1 to ×10, with products up to 90', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) {
				if (p.type === 'pattern') {
					expect(p.t).toBe(9);
					continue;
				}
				expect(X4_TABLES).toContain(p.t);
				expect(p.n).toBeGreaterThanOrEqual(1);
				expect(p.n).toBeLessThanOrEqual(10);
				expect(p.n * p.t).toBeLessThanOrEqual(90);
			}
	});

	it('states the ×9 digit pattern only for the table of 9, with its range', () => {
		const texts = allTexts(42);
		for (const t of texts) if (/cifras/.test(t)) expect(t).toMatch(/9/);
		const explores = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'explore' ? [s.text] : [])));
		expect(explores.some((t) => /cifras/.test(t) && /1 × 9/.test(t) && /10 × 9/.test(t))).toBe(true);
		for (let seed = 0; seed < 50; seed++)
			for (const p of problems(seed))
				if (p.type === 'pattern')
					for (const o of p.options)
						expect(inTable(9, o)).toBe(
							String(o)
								.split('')
								.reduce((a, d) => a + Number(d), 0) === 9
						);
	});

	it('shows each strategy honestly: the picture splits every group as the words say', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const p of problems(seed)) {
				if (p.type !== 'strategy') continue;
				const pic = pictureOf(p)!;
				const a = startOf(p);
				const P = p.n * p.t;
				const plan = planOf(p);
				if (plan === '9-ten') {
					expect(pic).toEqual({ rows: p.n, cols: 10, counts: false, split: 9, crossed: 1 });
					expect(crossedOf(p)).toBe(1);
					expect(a - p.n).toBe(P);
					expect(tables.worked(p)).toContain(`${a} − ${p.n} = ${P}`);
				} else if (plan === '8-double') {
					expect(pic).toEqual({ rows: p.n, cols: 8, counts: false, split: 4 });
					expect(tables.worked(p)).toContain(`${2 * p.n} + ${2 * p.n} = ${a}`);
					expect(tables.worked(p)).toContain(`${a} + ${a} = ${P}`);
				} else {
					expect(plan).toBe('7-five');
					expect(pic).toEqual({ rows: p.n, cols: 7, counts: false, split: 5 });
					expect(splitOf(p)).toBe(5);
					expect(tables.worked(p)).toContain(`${a} + ${2 * p.n} = ${P}`);
				}
				expect(guideCaption(p)).toContain(`= ${a}`);
				expect(guideCaption(p)).not.toContain(String(P));
			}
	});

	it('turns known facts: n × t is t × n of the table of n', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const p of problems(seed)) {
				if (p.type !== 'product' || p.ask !== 'known') continue;
				expect(p.n).toBeLessThanOrEqual(6);
				expect(guideCaption(p)).toContain(`${p.n} × ${p.t} = ${p.t} × ${p.n}`);
				expect(guideCaption(p)).toContain(`tabla del ${p.n}`);
				expect(tables.worked(p)).toContain(`= ${p.n * p.t}`);
			}
	});

	it('uses no timers', () => {
		expectNoMatch(allTexts(1), /segundos|deprisa|rápido|tiempo/i);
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

	it('diagnoses only ids the Activity declares, and double-once only when doubled once too few, minus-one only for ×9', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed))
				for (const a of wrongAnswers(p)) {
					const m = tables.diagnose(p, { support: 'independent', work: null, answer: a });
					expect(tables.mistakes).toContain(m);
					if (m === 'tables:double-once') {
						expect(p.type === 'product' || p.type === 'strategy').toBe(true);
						if (p.type === 'product' || p.type === 'strategy') expect(a * 2).toBe(p.n * p.t);
					}
					if (m === 'tables:minus-one') {
						if (p.type !== 'product' && p.type !== 'strategy') throw new Error();
						expect(p.t).toBe(9);
						expect(a).toBe(p.n * 10 - 1);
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

describe('checkInX4', () => {
	it('mixes every table, a strategy and every problem kind without repeats', () => {
		const fact = (p: TablesProblem) => (p.type === 'pattern' ? '' : `${Math.min(p.n, p.t)} × ${Math.max(p.n, p.t)}`);
		for (let seed = 0; seed < 200; seed++) {
			const ps = checkInX4(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(tables.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map(fact)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['product', 'strategy', 'turn', 'missing']));
			expect(ps.some((p) => p.type === 'product' && p.ask === 'known')).toBe(true);
			expect(new Set(ps.filter((p) => p.type === 'product' && p.ask === 'times').map((p) => p.t))).toEqual(new Set(X4_TABLES));
		}
	});
});

describe('X4 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs X3 Mastered, and is built and tracked with a Reto', () => {
		expect(prerequisites('x4')).toEqual([{ unit: 'x3', mastered: true }]);
		const built = new Set(['x3', 'x4']);
		expect(unitStatuses(built, { x3: m('completed') }).x4).toBe('locked');
		expect(unitStatuses(built, { x3: m('mastered') }).x4).toBe('available');
		expect(BUILT.x4.activity).toBe(tables);
		expect(BUILT.x4.unit(1).id).toBe('x4');
		expect(BUILT.x4.checkIn).toBeTypeOf('function');
	});
});
