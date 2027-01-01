import { describe, expect, it } from 'vitest';
import { money, options, question } from '$lib/activities/money/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { formatMoney, isCoin, MONEY_MISTAKES, rightAnswer, total, type MoneyProblem } from '$lib/math/money';
import { BUILT } from './built';
import { checkInM6, CHECK_IN_SIZE, unitM6 } from './m6';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practiceOf = (seed: number) => unitM6(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
/** Wrong singulars and plurals: «1 euros», «2 euro», «1 céntimos», «50 céntimo». */
const BAD_NUMBER = /(?<![\d,])1[ \u00a0](euros|céntimos)|(?<![\d,])([02-9]|\d\d+)[ \u00a0](euro|céntimo)\b|\$|\d\.\d/u;

/** Every wrong answer worth trying: the other options, or amounts around the right one. */
const wrongs = (p: MoneyProblem): number[] => {
	const o = options(p);
	const right = rightAnswer(p);
	const all = o ? o.map((x) => x.value) : [right * 100, right + 5, right - 5, right * 2, 1];
	return all.filter((v) => v > 0 && v !== right);
};

describe('unitM6', () => {
	const unit = unitM6(42);

	it('is built on the money Activity', () => {
		expect(BUILT.m6.activity).toBe(money);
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

	it('covers every problem kind and keeps counting within 20 €', () => {
		const ps = [0, 1, 2, 3].flatMap(practiceOf).map((s) => s.problem);
		expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['name', 'count', 'compare', 'make']));
		for (const p of ps) if (p.type !== 'name') expect(rightAnswer(p)).toBeLessThanOrEqual(2000);
	});

	it('asks, explains and hints every problem truthfully, at every support level, for many seeds', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const s of practiceOf(seed)) {
				const p = s.problem;
				expect(money.isCorrect(p, rightAnswer(p))).toBe(true);
				for (const t of [s.text, question(p), money.worked(p)]) {
					expect(t).not.toMatch(/undefined|NaN/);
					expect(t).not.toMatch(EMOJI);
					expect(t).not.toMatch(BAD_NUMBER);
				}
				const mistakes = new Set(wrongs(p).map((w) => money.diagnose(p, { support: s.support, work: null, answer: w })));
				for (const m of mistakes) {
					expect(MONEY_MISTAKES).toContain(m);
					for (const support of SUPPORTS) {
						const h = money.hint(p, m, support);
						expect(h).not.toMatch(/undefined|NaN/);
						expect(h).not.toMatch(EMOJI);
						expect(h).not.toMatch(BAD_NUMBER);
						// Only the guided Step sorts the money, so no hint relies on it.
						expect(h).not.toMatch(/ordenad/);
					}
				}
				if (p.type === 'name' && !isCoin(p.value)) expect(money.hint(p, 'money:value', 'guided')).toMatch(/billete/);
			}
	});

	it('offers each answer once, never as a wrong option', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const s of [...practiceOf(seed), ...checkInM6(seed).map((problem) => ({ problem }))]) {
				const o = options(s.problem);
				if (!o) continue;
				expect(o.filter((x) => money.isCorrect(s.problem, x.value))).toHaveLength(1);
				expect(new Set(o.map((x) => x.value)).size).toBe(o.length);
				expect(new Set(o.map((x) => x.label)).size).toBe(o.length);
			}
	});

	it('accepts any combination of coins that makes the amount', () => {
		const p: MoneyProblem = { type: 'make', target: 120, tray: [1, 2, 5, 10, 20, 50, 100, 200] };
		for (const coins of [
			[100, 20],
			[50, 50, 20],
			[20, 20, 20, 20, 20, 20],
			[100, 10, 5, 2, 2, 1]
		])
			expect(money.isCorrect(p, total(coins))).toBe(true);
		expect(money.worked(p)).toBe(
			`Por ejemplo: ${formatMoney(100)} + ${formatMoney(20)} = ${formatMoney(120)}. Vale cualquier otra forma de juntar 1 euro con 20 céntimos.`
		);
	});

	it('offers a Refuerzo that counts the money biggest first', () => {
		const r = money.refuerzo!({ type: 'count', pieces: [20, 200, 50], options: [] });
		expect(r).toMatchObject({ kind: 'explore', widget: { type: 'count', values: [200, 50, 20] } });
		const c = money.refuerzo!({ type: 'compare', purses: [[10, 10, 10], [200]] });
		expect(c).toMatchObject({ widget: { type: 'count', values: [200] } });
		expect(money.refuerzo!({ type: 'make', target: 150, tray: [50, 100] })).toMatchObject({ widget: { type: 'count', values: [100, 50] } });
	});

	it('needs S4 and N3 Completed', () => {
		expect(prerequisites('m6')).toEqual([
			{ unit: 's4', mastered: false },
			{ unit: 'n3', mastered: false }
		]);
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.m6.unit(1).id).toBe('m6');
		expect(BUILT.m6.checkIn).toBeTypeOf('function');
	});
});

describe('checkInM6', () => {
	it('mixes problem kinds without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInM6(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(money.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['name', 'count', 'compare', 'make']));
		}
	});
});
