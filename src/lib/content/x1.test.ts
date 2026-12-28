import { describe, expect, it } from 'vitest';
import { groups, pictureOf, questionOf, verdictOf } from '$lib/activities/groups/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOf, EQUAL, GROUPS_MISTAKES, MAX_PRODUCT, NOT_EQUAL, type GroupsProblem } from '$lib/math/groups';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { checkInX1, CHECK_IN_SIZE, unitX1 } from './x1';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitX1(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX1(seed)];

function textsOf(p: GroupsProblem): string[] {
	const texts = [questionOf(p), groups.worked(p), verdictOf(p)];
	for (const m of GROUPS_MISTAKES) for (const sup of SUPPORTS) texts.push(groups.hint(p, m, sup));
	const r = groups.refuerzo!(p);
	if (r) texts.push(r.text);
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitX1(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'explore' && s.widget?.caption) texts.push(s.widget.caption);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	for (const p of checkInX1(seed)) texts.push(...textsOf(p));
	return texts;
}

describe('unitX1', () => {
	const unit = unitX1(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x1');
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

	it('goes equal groups → sums → × → rows and word problems, with a drawing in the notebook', () => {
		const asks = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type === 'total' ? s.problem.ask : s.problem.type] : []))));
		expect(asks[0]).toEqual(new Set(['equal', 'count', 'draw']));
		expect(asks[1]).toEqual(new Set(['sum', 'count']));
		expect(asks[2]).toEqual(new Set(['expression', 'times']));
		expect(asks[3]).toEqual(new Set(['array', 'word', 'draw']));
	});

	it('keeps at most 5 groups of at most 10, products at most 50, in pictures too', () => {
		for (let seed = 0; seed < 100; seed++) {
			for (const p of problems(seed))
				if (p.type === 'equal') {
					expect(p.sizes.length).toBeLessThanOrEqual(5);
					expect(Math.max(...p.sizes)).toBeLessThanOrEqual(10);
				} else {
					expect(p.groups).toBeLessThanOrEqual(5);
					expect(p.size).toBeLessThanOrEqual(10);
					expect(p.groups * p.size).toBeLessThanOrEqual(MAX_PRODUCT);
				}
		}
	});

	it('asks equal and unequal groups, and unequal ones are clearly unequal', () => {
		for (let seed = 0; seed < 100; seed++) {
			const eqs = problems(seed).filter((p) => p.type === 'equal');
			expect(new Set(eqs.map(answerOf))).toEqual(new Set([EQUAL, NOT_EQUAL]));
			for (const p of eqs) if (answerOf(p) === NOT_EQUAL) expect(Math.max(...p.sizes) - Math.min(...p.sizes)).toBeGreaterThanOrEqual(2);
		}
	});

	it('marks the product right whatever the order, and never the turned product wrong', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const p of problems(seed))
				if (p.type === 'total') {
					expect(groups.isCorrect(p, p.groups * p.size)).toBe(true);
					expect(groups.isCorrect({ ...p, groups: p.size, size: p.groups }, p.groups * p.size)).toBe(true);
				} else if (p.type === 'expression') {
					const value = p.options.map((o) => (o.op === '×' ? o.a * o.b : o.a + o.b));
					value.forEach((v, i) => expect(groups.isCorrect(p, i)).toBe(v === p.groups * p.size));
				}
	});

	it('shows a picture except in word problems and drawings, and gives every problem a Refuerzo with a picture', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed)) {
				const none = p.type === 'total' && (p.ask === 'word' || p.ask === 'draw');
				expect(pictureOf(p) === null).toBe(none);
				const r = groups.refuerzo!(p);
				expect(r?.kind === 'explore' && r.widget).toBeTruthy();
			}
	});

	it('gives a Worked explanation that ends at the answer', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed))
				if (p.type !== 'equal') expect(groups.worked(p)).toContain(`${p.groups * p.size}`);
	});

	it('uses no emoji, and agrees in number and gender', () => {
		expectNoMatch(
			Array.from({ length: 20 }, (_, seed) => allTexts(seed)).flat(),
			/\p{Extended_Pictographic}/u,
			/\b1 (galletas|huevos|lápices|manzanas|sillas|círculos|platos|cajas|estuches|cestas|filas|grupos)\b/,
			/\b([02-9]|\d\d) (galleta|huevo|lápiz|manzana|silla|círculo|plato|caja|estuche|cesta|fila|grupo)\b/,
			/\b(todos|los|cuántos|mismos) (galletas|manzanas|sillas|cajas|cestas|filas)|\b(todas|las|cuántas|mismas) (huevos|lápices|círculos|platos|estuches|grupos)/i,
			/cada (una?) (plato|estuche|grupo)|cada (uno) (caja|cesta|fila)/,
			/undefined|NaN/
		);
	});
});

describe('checkInX1', () => {
	it('mixes every problem kind without repeats', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps = checkInX1(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(groups.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['equal', 'total', 'expression']));
		}
	});
});

describe('X1 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs S4 Completed, and is built and tracked with a Reto', () => {
		expect(prerequisites('x1')).toEqual([{ unit: 's4', mastered: false }]);
		const built = new Set(['s4', 'x1']);
		expect(unitStatuses(built, { s4: m('in-progress') }).x1).toBe('locked');
		expect(unitStatuses(built, { s4: m('completed') }).x1).toBe('available');
		expect(BUILT.x1.activity).toBe(groups);
		expect(BUILT.x1.unit(1).id).toBe('x1');
		expect(BUILT.x1.checkIn).toBeTypeOf('function');
	});
});
