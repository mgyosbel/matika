import { describe, expect, it } from 'vitest';
import { hintFor, longMultiplication, questionOf, workedLongMul } from '$lib/activities/long-multiplication/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { answerOf, faultyProducts, isX8, LONG_MUL_MISTAKES, storyText, type LongMulProblem } from '$lib/math/long-multiplication';
import { unitStatuses } from '$lib/curriculum/status';
import type { UnitMastery } from '$lib/progress/mastery';
import { formatNumber } from '$lib/math/format';
import { BUILT } from './built';
import { checkInX8, CHECK_IN_SIZE, unitX8 } from './x8';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitX8(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX8(seed)];
const EMOJI = /\p{Extended_Pictographic}/u;

function textsOf(p: LongMulProblem): string[] {
	const texts = [questionOf(p), workedLongMul(p)];
	if (p.type === 'long-story') texts.push(storyText(p));
	for (const m of LONG_MUL_MISTAKES) for (const sup of SUPPORTS) texts.push(longMultiplication.hint(p, m, sup));
	const r = longMultiplication.refuerzo!(p);
	if (r) texts.push(r.text);
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitX8(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	for (const p of checkInX8(seed)) texts.push(...textsOf(p));
	return texts;
}

const wrongAnswers = (p: LongMulProblem) => {
	const c = answerOf(p);
	const f = Object.values(faultyProducts(p)).flat();
	const near = Array.from({ length: 40 }, (_, i) => c - 20 + i);
	return [...new Set([...f, ...near, 0, 1, c * 10, Math.floor(c / 10)])].filter((a) => a >= 0 && !longMultiplication.isCorrect(p, a));
};

describe('unitX8', () => {
	const unit = unitX8(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x8');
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

	it('goes by parts → the column → three digits and estimating → word problems, every b of two digits', () => {
		const kinds = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : []))));
		expect(kinds).toEqual([new Set(['partials']), new Set(['long']), new Set(['long-estimate', 'long']), new Set(['long-story'])]);
		for (let seed = 0; seed < 50; seed++)
			for (const p of problems(seed)) {
				expect(isX8(p)).toBe(true);
				expect(answerOf(p)).toBeLessThanOrEqual(999999);
			}
		expect(practice(42).some((s) => s.problem.type === 'long' && s.problem.a >= 100 && s.support !== 'paper')).toBe(true);
	});

	it('is tracked, registered and locked until X7 is Mastered and N5 Completed', () => {
		expect(BUILT.x8.checkIn).toBeDefined();
		expect(checkInX8(1)).toHaveLength(CHECK_IN_SIZE);
		expect(
			prerequisites('x8')
				.map((p) => `${p.unit}${p.mastered ? '★' : ''}`)
				.sort()
		).toEqual(['n5', 'x7★']);
		const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });
		const built = new Set(['x7', 'n5', 'x8']);
		expect(unitStatuses(built, { x7: m('completed'), n5: m('completed') }).x8).toBe('locked');
		expect(unitStatuses(built, { x7: m('mastered'), n5: m('in-progress') }).x8).toBe('locked');
		expect(unitStatuses(built, { x7: m('mastered'), n5: m('completed') }).x8).toBe('available');
	});

	it('gives a hint for every wrong answer that never states the answer, at every support level, and a Refuerzo for every problem', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				const a = String(answerOf(p));
				const hints = new Set<string>();
				for (const w of wrongAnswers(p))
					for (const sup of SUPPORTS) hints.add(longMultiplication.hint(p, longMultiplication.diagnose(p, { support: sup, work: null, answer: w }), sup));
				for (const h of hints) {
					expect(h.length).toBeGreaterThan(20);
					expect(h).not.toMatch(new RegExp(`(^|[^\\d\\u202f])${a}([^\\d\\u202f]|$)`));
					expect(h).not.toContain(formatNumber(answerOf(p)));
					expect(h).not.toMatch(/dibujo|bloques|casilla|rectángulo|columna de la izquierda/);
				}
				const r = longMultiplication.refuerzo!(p);
				expect(r?.kind === 'explore' && r.widget).toBeTruthy();
				expect(r?.text).not.toContain(a);
			}
	});

	it('diagnoses every X8 mistake somewhere, each with its own hint', () => {
		const seen = new Set<string>();
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed))
				for (const w of wrongAnswers(p)) seen.add(longMultiplication.diagnose(p, { support: 'independent', work: null, answer: w }));
		for (const m of [
			'long-multiplication:not-shifted',
			'long-multiplication:units-twice',
			'long-multiplication:carries-reused',
			'long-multiplication:partials-added-wrong',
			'long-multiplication:forgot-carry',
			'long-multiplication:table-fact-units',
			'long-multiplication:lost-zeros',
			'long-multiplication:unknown'
		])
			expect(seen).toContain(m);
		const p: LongMulProblem = { type: 'long', a: 57, b: 48 };
		const ids = LONG_MUL_MISTAKES.filter(
			(m) => m === 'long-multiplication:unknown' || faultyProducts(p)[m as Exclude<typeof m, 'long-multiplication:unknown'>].length > 0
		);
		const hints = ids.map((m) => hintFor(p, m));
		expect(new Set(hints).size).toBe(hints.length);
	});

	it('gives hints that hold for the problem', () => {
		const p: LongMulProblem = { type: 'long', a: 57, b: 48 };
		expect(hintFor(p, 'long-multiplication:not-shifted')).toBe(
			'El 4 del 48 son 4 decenas: 4 × 57 = 228, que son 228 decenas. Por eso se escribe un lugar a la izquierda, empezando debajo de las decenas.'
		);
		expect(hintFor(p, 'long-multiplication:carries-reused')).toContain('4 × 7 = 28');
		expect(hintFor(p, 'long-multiplication:partials-added-wrong')).toContain('456 + 2280');
		expect(hintFor(p, 'long-multiplication:forgot-carry')).toMatch(/^En la fila de las unidades: .*En la fila de las decenas: /);
		expect(hintFor({ type: 'long', a: 27, b: 22 }, 'long-multiplication:forgot-carry')).toMatch(/^En la fila de las unidades: .*En la fila de las decenas: /);
		expect(hintFor({ type: 'long', a: 23, b: 14 }, 'long-multiplication:not-shifted')).toContain('El 1 del 14 es 1 decena');
	});

	it('gives a Worked explanation that ends at the answer', () => {
		for (let seed = 0; seed < 30; seed++) for (const p of problems(seed)) expect(workedLongMul(p)).toMatch(new RegExp(`${formatNumber(answerOf(p))}[!.]$`));
		expect(workedLongMul({ type: 'long', a: 34, b: 26 })).toBe(
			'26 × 34. Primera fila, por 6 unidades: 6 × 34 = 204. Segunda fila, por 2 decenas: 2 × 34 = 68, escrito un lugar a la izquierda porque son decenas. Sumamos las dos filas: 204 + 680 = 884. ¡Son 884!'
		);
		expect(workedLongMul({ type: 'long', a: 23, b: 14 })).toContain('por 1 decena:');
	});

	it('writes no emoji, «×» only, never «x» or «*», and the singular for one', () => {
		for (const seed of [0, 1, 7]) {
			const all = allTexts(seed).join('\n');
			expect(all).not.toMatch(EMOJI);
			expect(all).not.toMatch(/\d ?[x*] ?\d/);
			expect(all).not.toMatch(/\b1 (decenas|centenas|unidades)\b/);
		}
	});
});
