import { describe, expect, it } from 'vitest';
import { longMultiplication, questionOf } from '$lib/activities/long-multiplication/activity';
import { answerOf, type LongMulProblem } from '$lib/math/long-multiplication';
import { checkInX7, unitX7 } from './x7';

/** X7's own mistake ids, as recorded before X8 appended its ids. */
const X7_MISTAKES = [
	'long-multiplication:forgot-carry',
	'long-multiplication:carry-before-multiply',
	'long-multiplication:carry-written',
	'long-multiplication:units-only',
	'long-multiplication:lost-zeros',
	'long-multiplication:table-fact-units',
	'long-multiplication:table-fact-tens',
	'long-multiplication:table-fact-hundreds',
	'long-multiplication:wrong-op',
	'long-multiplication:unknown'
];

/**
 * Freezes X7's behaviour and text: the snapshot was recorded before X8 (Multiplicar por varias cifras) extended the
 * Activity, so any change to X7's Steps, questions, diagnosis, hints, worked examples or Refuerzos fails here.
 */
describe('X7 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const problems: LongMulProblem[] = [
		...seeds.flatMap((s) => unitX7(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInX7(s))
	];
	const supports = ['guided', 'independent', 'paper'] as const;

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitX7(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInX7(s))).toMatchSnapshot();
	});

	it('keeps the same questions, diagnosis, hints, worked examples and Refuerzos', () => {
		const out = problems.map((p) => {
			const c = answerOf(p);
			const wrong = [...new Set([...Array.from({ length: 60 }, (_, i) => c - 30 + i), Math.floor(c / 10), Math.floor(c / 100), c * 10])];
			return {
				p,
				key: longMultiplication.key(p),
				question: questionOf(p),
				diagnose: wrong
					.filter((a) => a >= 0 && !longMultiplication.isCorrect(p, a))
					.map((a) => `${a}:${longMultiplication.diagnose(p, { support: 'independent', work: null, answer: a })}`)
					.join(','),
				hints: X7_MISTAKES.map((m) => supports.map((s) => longMultiplication.hint(p, m, s))),
				answer: c,
				worked: longMultiplication.worked(p),
				refuerzo: longMultiplication.refuerzo!(p)
			};
		});
		expect(out).toMatchSnapshot();
		expect(longMultiplication.checkInText).toMatchSnapshot();
		expect(longMultiplication.mistakes.slice(0, X7_MISTAKES.length)).toEqual(X7_MISTAKES);
	});
});
