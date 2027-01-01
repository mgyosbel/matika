import { describe, expect, it } from 'vitest';
import { hintFor, longMultiplication, questionOf, workedLongMul } from '$lib/activities/long-multiplication/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { answerOf, faultyProducts, LONG_MUL_MISTAKES, storyText, type LongMulProblem } from '$lib/math/long-multiplication';
import { unitStatuses } from '$lib/curriculum/status';
import type { UnitMastery } from '$lib/progress/mastery';
import { BUILT } from './built';
import { checkInX7, CHECK_IN_SIZE, unitX7 } from './x7';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const X7_MISTAKES = LONG_MUL_MISTAKES.slice(0, LONG_MUL_MISTAKES.indexOf('long-multiplication:unknown') + 1);
const practice = (seed: number) => unitX7(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX7(seed)];
const EMOJI = /\p{Extended_Pictographic}/u;

function textsOf(p: LongMulProblem): string[] {
	const texts = [questionOf(p), workedLongMul(p)];
	if (p.type === 'story') texts.push(storyText(p));
	for (const m of LONG_MUL_MISTAKES) for (const sup of SUPPORTS) texts.push(longMultiplication.hint(p, m, sup));
	const r = longMultiplication.refuerzo!(p);
	if (r) texts.push(r.text);
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitX7(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	for (const p of checkInX7(seed)) texts.push(...textsOf(p));
	return texts;
}

const wrongAnswers = (p: LongMulProblem) => {
	const c = answerOf(p);
	const f = Object.values(faultyProducts(p)).flat();
	const near = Array.from({ length: 40 }, (_, i) => c - 20 + i);
	return [...new Set([...f, ...near, 0, 1, c * 10, Math.floor(c / 10)])].filter((a) => a >= 0 && !longMultiplication.isCorrect(p, a));
};

describe('unitX7', () => {
	const unit = unitX7(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x7');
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

	it('goes whole tens and splitting → the column → three digits and estimating → word problems', () => {
		const kinds = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : []))));
		expect(kinds).toEqual([new Set(['tens', 'split']), new Set(['column']), new Set(['estimate', 'column']), new Set(['story'])]);
	});

	it('is tracked, registered and locked behind X4, S5 and N4', () => {
		expect(BUILT.x7.checkIn).toBeDefined();
		expect(checkInX7(1)).toHaveLength(CHECK_IN_SIZE);
		expect(
			prerequisites('x7')
				.map((p) => `${p.unit}${p.mastered ? '★' : ''}`)
				.sort()
		).toEqual(['n4', 's5', 'x4★']);
		const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });
		const built = new Set(['x4', 's5', 'n4', 'x7']);
		expect(unitStatuses(built, { x4: m('completed'), s5: m('completed'), n4: m('completed') }).x7).toBe('locked');
		expect(unitStatuses(built, { x4: m('mastered'), s5: m('completed'), n4: m('in-progress') }).x7).toBe('locked');
		expect(unitStatuses(built, { x4: m('mastered'), s5: m('completed'), n4: m('completed') }).x7).toBe('available');
	});

	it('has products of at most 9999 and a one-digit factor', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) {
				expect(answerOf(p)).toBeLessThanOrEqual(9999);
				expect(p.b).toBeGreaterThanOrEqual(2);
				expect(p.b).toBeLessThanOrEqual(9);
			}
	});

	it('gives a hint for every wrong answer that never states the answer, at every support level, and a Refuerzo for every problem', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				const a = String(answerOf(p));
				const hints = new Set<string>();
				for (const w of wrongAnswers(p))
					for (const sup of SUPPORTS) hints.add(longMultiplication.hint(p, longMultiplication.diagnose(p, { support: sup, work: null, answer: w }), sup));
				for (const h of hints) {
					expect(h).toContain(String(p.b));
					expect(h).not.toMatch(new RegExp(`(^|[^\\d])${a}([^\\d]|$)`));
					expect(h).not.toMatch(/dibujo|bloques|casilla|columna de la izquierda/);
				}
				const r = longMultiplication.refuerzo!(p);
				expect(r?.kind === 'explore' && r.widget).toBeTruthy();
			}
	});

	it('diagnoses every mistake somewhere, each with its own hint', () => {
		const seen = new Set<string>();
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed))
				for (const w of wrongAnswers(p)) seen.add(longMultiplication.diagnose(p, { support: 'independent', work: null, answer: w }));
		for (const m of X7_MISTAKES) expect(seen).toContain(m);
		const p: LongMulProblem = { type: 'column', a: 27, b: 3 };
		const hints = X7_MISTAKES.filter((m) => m !== 'long-multiplication:lost-zeros' && m !== 'long-multiplication:table-fact-hundreds').map((m) =>
			hintFor(p, m)
		);
		expect(new Set(hints).size).toBe(hints.length);
	});

	it('gives a Worked explanation that ends at the answer', () => {
		for (let seed = 0; seed < 30; seed++) for (const p of problems(seed)) expect(workedLongMul(p)).toMatch(new RegExp(`${answerOf(p)}[!.]$`));
		expect(workedLongMul({ type: 'column', a: 27, b: 3 })).toBe(
			'3 × 27. En las unidades, 3 × 7 = 21: escribimos el 1 y nos llevamos 2. En las decenas, 3 × 2 = 6 y 2 que nos llevábamos son 8: escribimos 8. ¡Son 81!'
		);
	});

	it('uses the singular for one hundred', () => {
		const h = hintFor({ type: 'estimate', a: 112, b: 3 }, 'long-multiplication:lost-zeros');
		expect(h).toContain('100 es 1 centena');
		expect(h).toMatch(/¿cuántas unidades son\?$/);
		expect(h).not.toMatch(/\b1 centenas\b|\b1 decenas\b/);
	});

	it('writes no emoji, «×» only, and never «x» or «*» for times', () => {
		for (const seed of [0, 1, 7]) {
			const all = allTexts(seed).join('\n');
			expect(all).not.toMatch(EMOJI);
			expect(all).not.toMatch(/\d ?[x*] ?\d/);
			expect(all).not.toMatch(/\b1 (decenas|centenas|unidades)\b/);
		}
	});
});
