import { describe, expect, it } from 'vitest';
import { columnSteps, columnText, examplePieces, money, options, question, tapsPieces } from '$lib/activities/money/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { changeOf, countUp, MONEY_MISTAKES, PIECES, rightAnswer, total, type MoneyAnswer, type MoneyProblem } from '$lib/math/money';
import { BUILT } from './built';
import { checkInM7, CHECK_IN_SIZE, unitM7 } from './m7';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practiceOf = (seed: number) => unitM7(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
/** Wrong singulars and plurals («1 euros», «2 euro»), a dollar sign or a decimal point. */
const BAD_NUMBER = /(?<![\d,])1[ \u00a0](euros|céntimos)|(?<![\d,])([02-9]|\d\d+)[ \u00a0](euro|céntimo)\b|\$|\d\.\d/u;

const right = (p: MoneyProblem): MoneyAnswer => (tapsPieces(p) ? examplePieces(p) : rightAnswer(p));

/** Every wrong answer worth trying: the other options, or pieces around the right ones. */
function wrongs(p: MoneyProblem): MoneyAnswer[] {
	const o = options(p);
	if (o) return o.map((x) => x.value).filter((v) => v !== rightAnswer(p));
	const ex = examplePieces(p);
	const out: number[][] = [ex.slice(1), ex.slice(0, -1), [...ex, 5], [...ex, 100], [100], [5]];
	if (p.type === 'pay') out.push([...ex.slice(1), ...ex.slice(0, 1).flatMap((v) => (v >= 10 ? [v / 2, v / 2] : [v]))]);
	if (p.type === 'count-up')
		out.push(
			[p.price],
			[changeOf(p.price, p.paid) - (changeOf(p.price, p.paid) % 100)].filter((v) => v > 0)
		);
	return out.filter((x) => x.length && !money.isCorrect(p, x));
}

describe('unitM7', () => {
	const unit = unitM7(42);

	it('is built on the money Activity', () => {
		expect(BUILT.m7.activity).toBe(money);
	});

	it('has 4 Lessons of 7–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(7);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore to paper', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(new Set(ranks)).toEqual(new Set([0, 1, 2, 3]));
		}
	});

	it('covers enough, paying (any and fewest), counting up, columns in euros and céntimos, and stories in each shop', () => {
		const ps = [0, 1, 2, 3, 4, 5].flatMap(practiceOf).map((s) => s.problem);
		expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['enough', 'pay', 'count-up', 'change']));
		expect(ps.some((p) => p.type === 'pay' && p.fewest)).toBe(true);
		expect(ps.some((p) => p.type === 'pay' && !p.fewest)).toBe(true);
		expect(ps.some((p) => p.type === 'change' && p.method === 'column' && p.paid % 100 === 0)).toBe(true);
		expect(ps.some((p) => p.type === 'change' && p.method === 'column' && p.paid % 100 !== 0)).toBe(true);
		const shops = new Set(ps.flatMap((p) => ((p.type === 'change' || p.type === 'enough') && p.story ? [p.story.shop] : [])));
		expect(shops).toEqual(new Set([0, 1, 2]));
	});

	it('says when to count up and when to use columns, and never sends stories to columns', () => {
		const texts = unitM7(1).lessons.flatMap((l) => l.steps.map((s) => s.text));
		expect(texts.some((t) => /pagas con un billete, cuenta desde el precio: es más fácil que restar/.test(t))).toBe(true);
		const column = unitM7(1).lessons[2].steps[0].text;
		expect(column).toMatch(/Restamos en columna cuando el precio son euros justos, o cuando lo que pagas también tiene céntimos/);
		for (const l of [unitM7(1).lessons[3]]) for (const s of l.steps) expect(s.text).not.toMatch(/columna/);
	});

	it('keeps every amount with its € or céntimos on one line, with a no-break space', () => {
		for (const l of unitM7(1).lessons) for (const s of l.steps) expect(s.text).not.toMatch(/\d (€|céntimo)/);
	});

	it('keeps prices and payments within 50 € and in multiples of 5 céntimos', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const { problem: p } of practiceOf(seed)) {
				const amounts =
					p.type === 'enough'
						? [p.price, total(p.purse)]
						: p.type === 'pay'
							? [p.price]
							: p.type === 'count-up' || p.type === 'change'
								? [p.price, p.paid]
								: [];
				for (const a of amounts) {
					expect(a).toBeLessThanOrEqual(5000);
					expect(a % 5).toBe(0);
				}
			}
	});

	it('asks, explains and hints every problem truthfully, at every support level, for many seeds', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const s of [...practiceOf(seed), ...checkInM7(seed).map((problem) => ({ problem, support: 'independent' as const, text: money.checkInText }))]) {
				const p = s.problem;
				expect(money.isCorrect(p, right(p))).toBe(true);
				const r = money.refuerzo!(p)!;
				for (const t of [s.text, question(p), money.worked(p), r.text]) {
					expect(t).not.toMatch(/undefined|NaN|null/);
					expect(t).not.toMatch(EMOJI);
					expect(t).not.toMatch(BAD_NUMBER);
				}
				for (const w of wrongs(p)) {
					const m = money.diagnose(p, { support: s.support, work: null, answer: w });
					expect(MONEY_MISTAKES).toContain(m);
					for (const support of SUPPORTS) {
						const h = money.hint(p, m, support);
						expect(h).not.toMatch(/undefined|NaN|null/);
						expect(h).not.toMatch(EMOJI);
						expect(h).not.toMatch(BAD_NUMBER);
						expect(h).not.toMatch(/ordenad/);
					}
				}
			}
	});

	it('gives each mistake only when it is true', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const { problem: p } of practiceOf(seed))
				for (const w of wrongs(p)) {
					const m = money.diagnose(p, { support: 'independent', work: null, answer: w });
					const t = Array.isArray(w) ? total(w) : w;
					if (m === 'money:paid-less') expect(p.type === 'enough' ? total(p.purse) < p.price : t < rightAnswer(p)).toBe(true);
					if (m === 'money:too-much') expect(t).toBeGreaterThan(rightAnswer(p));
					if (m === 'money:too-little') expect(t).toBeLessThan(rightAnswer(p));
					if (m === 'money:one-short') expect(PIECES).toContain(rightAnswer(p) - t);
					if (m === 'money:not-fewest') expect(t).toBe(rightAnswer(p));
					if (m === 'money:forgot-cents') expect(rightAnswer(p) % 100).not.toBe(0);
				}
	});

	it('offers each answer once, never as a wrong option', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const s of [...practiceOf(seed), ...checkInM7(seed).map((problem) => ({ problem }))]) {
				const o = options(s.problem);
				if (!o) continue;
				expect(o.filter((x) => money.isCorrect(s.problem, x.value))).toHaveLength(1);
				expect(new Set(o.map((x) => x.value)).size).toBe(o.length);
				expect(new Set(o.map((x) => x.label)).size).toBe(o.length);
			}
	});

	it('accepts any exact payment unless the fewest pieces are asked for', () => {
		const p: MoneyProblem = { type: 'pay', price: 250, tray: [5, 10, 20, 50, 100, 200, 500, 1000] };
		for (const x of [
			[200, 50],
			[100, 100, 50],
			[50, 50, 50, 50, 50],
			[20, 20, 10, 200]
		])
			expect(money.isCorrect(p, x)).toBe(true);
		expect(money.isCorrect({ ...p, fewest: true }, [100, 100, 50])).toBe(false);
		expect(money.worked({ ...p, fewest: true })).toBe(
			'Empieza por la pieza más grande que quepa: 2\u00a0€ + 50\u00a0céntimos = 2,50\u00a0€. Son 2 piezas, las menos posibles.'
		);
	});

	it('counts up the change in its worked example and Refuerzo', () => {
		const p: MoneyProblem = { type: 'count-up', price: 340, paid: 500, tray: [5, 10, 20, 50, 100, 200, 500, 1000] };
		expect(money.worked(p)).toBe(
			'Cuenta desde 3,40\u00a0€: 3,50\u00a0€, 4\u00a0€, 5\u00a0€. La vuelta es 10\u00a0céntimos + 50\u00a0céntimos + 1\u00a0€ = 1,60\u00a0€.'
		);
		expect(money.refuerzo!(p)).toMatchObject({ kind: 'explore', widget: { type: 'count-up', price: 340, paid: 500 } });
		expect(countUp(p.price, p.paid).map((s) => s.coin)).toEqual(examplePieces(p));
	});

	it('writes the column with whole euros, or with céntimos when there are any', () => {
		expect(columnText(2300, 5000)).toEqual({ top: '50', bottom: '23', result: '27' });
		expect(columnText(340, 875)).toEqual({ top: '8,75', bottom: '3,40', result: '5,35' });
		expect(columnSteps(2300, 5000)).toEqual([
			'0 − 3 no se puede: tacha la cifra de la izquierda y quita 1. Ahora 10 − 3 = 7.',
			'El 5 se queda en 4. 4 − 2 = 2.'
		]);
		expect(columnSteps(340, 875)).toEqual(['5 − 0 = 5.', '7 − 4 = 3.', '8 − 3 = 5.']);
		const p: MoneyProblem = { type: 'change', price: 340, paid: 875, options: [535, 500], method: 'column' };
		expect(money.refuerzo!(p)).toMatchObject({ widget: { type: 'column', price: 340, paid: 875 } });
	});

	it('needs M6 and S7a Completed', () => {
		expect(prerequisites('m7')).toEqual([
			{ unit: 'm6', mastered: false },
			{ unit: 's7a', mastered: false }
		]);
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.m7.unit(1).id).toBe('m7');
		expect(BUILT.m7.checkIn).toBeTypeOf('function');
	});
});

describe('checkInM7', () => {
	it('mixes problem kinds without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInM7(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(money.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['enough', 'pay', 'count-up', 'change']));
		}
	});
});
