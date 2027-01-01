import { describe, expect, it } from 'vitest';
import { answerLabel, hintFor, powersOfTen, questionOf, workedPowers } from '$lib/activities/powers-of-ten/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { formatNumber } from '$lib/math/format';
import { answerOf, faultyAnswers, MAX, POWERS_OF_TEN_MISTAKES, SHIFT_OPTIONS, type PowersProblem } from '$lib/math/powers-of-ten';
import type { UnitMastery } from '$lib/progress/mastery';
import { BUILT } from './built';
import { checkInX11, CHECK_IN_SIZE, unitX11 } from './x11';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitX11(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX11(seed)];
const EMOJI = /\p{Extended_Pictographic}/u;

function textsOf(p: PowersProblem): string[] {
	const texts = [questionOf(p), workedPowers(p)];
	for (const m of POWERS_OF_TEN_MISTAKES) for (const sup of SUPPORTS) texts.push(powersOfTen.hint(p, m, sup));
	const r = powersOfTen.refuerzo!(p);
	if (r) texts.push(r.text);
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitX11(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	for (const p of checkInX11(seed)) texts.push(...textsOf(p));
	return texts;
}

const wrongAnswers = (p: PowersProblem) => {
	if (p.type === 'shift') return SHIFT_OPTIONS.map((o) => o.value).filter((v) => v !== answerOf(p));
	const c = answerOf(p);
	const f = Object.values(faultyAnswers(p)).flat();
	return [...new Set([...f, c + 1, c - 1, c * 10, c / 10, 0, 1, 7])].filter((a) => Number.isInteger(a) && a >= 0 && !powersOfTen.isCorrect(p, a));
};

/** The answer as a number on its own: digits and the thousands space are part of a number. */
const states = (text: string, answer: string) => new RegExp(`(^|[^\\d\\u202f])${answer}([^\\d\\u202f]|$)`).test(text);

describe('unitX11', () => {
	const unit = unitX11(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x11');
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

	it('goes × → : → whole tens and hundreds → word problems', () => {
		const kinds = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : []))));
		expect(kinds).toEqual([new Set(['shift', 'times']), new Set(['shift', 'divide']), new Set(['multiple']), new Set(['story'])]);
	});

	it('teaches place value first, and «añadir ceros» only as a consequence', () => {
		const explores = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'explore' ? [s.text] : [])));
		expect(explores[0]).toMatch(/tabla de valores/);
		const zeros = explores.findIndex((t) => /añadimos ceros/.test(t));
		expect(zeros).toBeGreaterThan(0);
		expect(explores[zeros]).toMatch(/en realidad, las cifras se mueven/);
		expect(explores.join(' ')).toMatch(/decimales, que veremos más adelante/);
	});

	it('is tracked, registered and locked behind X7 and N5', () => {
		expect(BUILT.x11.checkIn).toBeDefined();
		expect(checkInX11(1)).toHaveLength(CHECK_IN_SIZE);
		expect(
			prerequisites('x11')
				.map((p) => `${p.unit}${p.mastered ? '★' : ''}`)
				.sort()
		).toEqual(['n5', 'x7']);
		const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });
		const built = new Set(['x7', 'n5', 'x11']);
		expect(unitStatuses(built, { x7: m('completed'), n5: m('in-progress') }).x11).toBe('locked');
		expect(unitStatuses(built, { x7: m('completed'), n5: m('completed') }).x11).toBe('available');
	});

	it('keeps numbers within 999 999 and every quotient whole', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) {
				if (p.type === 'shift') continue;
				expect(Number.isInteger(answerOf(p))).toBe(true);
				expect(answerOf(p)).toBeLessThanOrEqual(MAX);
				if (p.type !== 'multiple') expect(p.n).toBeLessThanOrEqual(MAX);
			}
	});

	it('gives a hint for every wrong answer that never states the answer, at every support level, and a Refuerzo for every problem', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				const a = p.type === 'shift' ? answerLabel(p) : formatNumber(answerOf(p));
				for (const w of wrongAnswers(p))
					for (const sup of SUPPORTS) {
						const h = powersOfTen.hint(p, powersOfTen.diagnose(p, { support: sup, work: null, answer: w }), sup);
						expect(p.type === 'shift' ? h.includes(a) : states(h, a)).toBe(false);
						if (p.type !== 'shift') expect(states(h, String(answerOf(p)))).toBe(false);
						expect(h).not.toMatch(/tabla de valores|dibujo|casilla|mira/i);
					}
				const r = powersOfTen.refuerzo!(p);
				expect(r?.kind === 'explore' && r.widget).toBeTruthy();
			}
	});

	it('diagnoses every mistake somewhere, each with its own hint', () => {
		const seen = new Set<string>();
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) for (const w of wrongAnswers(p)) seen.add(powersOfTen.diagnose(p, { support: 'independent', work: null, answer: w }));
		for (const m of POWERS_OF_TEN_MISTAKES) expect(seen).toContain(m);
		const p: PowersProblem = { type: 'times', n: 45, k: 2 };
		const hints = POWERS_OF_TEN_MISTAKES.filter((m) => m !== 'powers-of-ten:table-fact' && m !== 'powers-of-ten:unknown').map((m) => hintFor(p, m));
		expect(new Set(hints).size).toBe(hints.length);
	});

	it('offers the same six shifts whatever the answer, never the right one as a wrong one', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed).filter((q) => q.type === 'shift')) {
				expect(SHIFT_OPTIONS.filter((o) => o.value === answerOf(p))).toHaveLength(1);
				for (const o of SHIFT_OPTIONS) if (o.value !== answerOf(p)) expect(powersOfTen.isCorrect(p, o.value)).toBe(false);
			}
	});

	it('gives a Worked explanation that ends at the answer', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed))
				expect(workedPowers(p).endsWith(p.type === 'shift' ? `¡${answerLabel(p)}!` : `¡Son ${formatNumber(answerOf(p))}!`)).toBe(true);
		expect(workedPowers({ type: 'divide', n: 3400, k: 2 })).toBe(
			'3400 : 100: cada cifra pasa 2 lugares a la derecha, y las centenas pasan a ser unidades. Los 2 ceros del final se van. ¡Son 34!'
		);
		expect(workedPowers({ type: 'times', n: 34, k: 1 })).toBe(
			'34 × 10: cada cifra pasa 1 lugar a la izquierda, y las unidades pasan a ser decenas. Después, el hueco de las unidades se llena con un 0. ¡Son 340!'
		);
	});

	it('links to measures, stating 1 m = 100 cm, with the × and : mistakes', () => {
		const texts = unit.lessons[3].steps.flatMap((s) => (s.kind === 'practice' && s.problem.type === 'story' ? [questionOf(s.problem)] : []));
		expect(texts.filter((t) => t.startsWith('1 m = 100 cm.'))).toHaveLength(2);
		const cm: PowersProblem = { type: 'story', op: 'times', n: 3, k: 2, story: 5 };
		expect(questionOf(cm)).toBe('1 m = 100 cm. Una cuerda mide 3 m. ¿Cuántos cm mide?');
		expect(powersOfTen.diagnose(cm, { support: 'independent', work: null, answer: 30 })).toBe('powers-of-ten:wrong-zeros');
		const m: PowersProblem = { type: 'story', op: 'divide', n: 300, k: 2, story: 6 };
		expect(answerOf(m)).toBe(3);
		expect(powersOfTen.diagnose(m, { support: 'independent', work: null, answer: 30000 })).toBe('powers-of-ten:wrong-op');
	});

	it('names the place «unidades de millar», never «millares»', () => {
		for (const seed of [0, 1, 7]) expect(allTexts(seed).join('\n')).not.toMatch(/millares/);
	});

	it('uses the singular for one place and one zero', () => {
		const all = [0, 1, 7].flatMap(allTexts).join('\n');
		expect(all).not.toMatch(/\b1 lugares\b|\b1 ceros\b|\b1 (decenas|centenas|unidades)\b/);
		expect(workedPowers({ type: 'divide', n: 340, k: 1 })).toContain('El 0 del final se va.');
	});

	it('writes no emoji, «×» and «:» only, and the thousands space from five digits', () => {
		for (const seed of [0, 1, 7]) {
			const all = allTexts(seed).join('\n');
			expect(all).not.toMatch(EMOJI);
			expect(all).not.toMatch(/\d ?[x*÷/] ?\d/);
			expect(all).not.toMatch(/\d{5}/);
			expect(all).not.toMatch(/\d\.\d{3}/);
		}
	});
});
