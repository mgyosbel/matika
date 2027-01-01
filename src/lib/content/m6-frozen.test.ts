import { describe, expect, it } from 'vitest';
import { money, options, question, workedMoney } from '$lib/activities/money/activity';
import { MONEY_MISTAKES, rightAnswer, type MoneyProblem } from '$lib/math/money';
import { checkInM6, unitM6 } from './m6';

/**
 * Freezes M6's behaviour and text: the snapshot was recorded before M7 extended the money Activity to
 * paying and giving change, so any change to M6's Steps, diagnosis, hints, worked examples or Refuerzos fails here.
 */
// M6's mistake ids when M7 was added.
const M6_MISTAKES = ['money:counted-pieces', 'money:units', 'money:skipped', 'money:miscount', 'money:value', 'money:too-much', 'money:too-little'];

describe('M6 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const all: MoneyProblem[] = [
		...seeds.flatMap((s) => unitM6(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInM6(s))
	];

	it('keeps its mistake ids', () => {
		expect(MONEY_MISTAKES.slice(0, M6_MISTAKES.length)).toEqual(M6_MISTAKES);
	});

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitM6(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInM6(s))).toMatchSnapshot();
	});

	it('keeps the same diagnosis, hints, worked examples and Refuerzos', () => {
		const out = all.map((p) => {
			const c = rightAnswer(p);
			const tries = [...new Set([...Array.from({ length: 120 }, (_, i) => i * 5), c * 100, c + 1, c - 1, 1, 2, 3, 4, 300, 400])].filter(
				(a) => a > 0 && a !== c
			);
			return {
				p,
				key: money.key(p),
				answer: c,
				question: question(p),
				options: options(p),
				diagnose: tries.map((a) => `${a}:${money.diagnose(p, { answer: a, support: 'independent', work: null })}`).join(','),
				hints: M6_MISTAKES.map((m) => (['guided', 'independent', 'paper'] as const).map((s) => money.hint(p, m, s))),
				worked: workedMoney(p),
				refuerzo: money.refuerzo!(p)
			};
		});
		expect(out).toMatchSnapshot();
		expect(money.checkInText).toMatchSnapshot();
	});
});
