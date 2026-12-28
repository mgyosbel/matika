import { describe, expect, it } from 'vitest';
import { entryText, guideCaption, pictureOf, questionOf, shown, tables, verdictOf } from '$lib/activities/tables/activity';
import { answerOf, TABLES_MISTAKES, type TablesProblem } from '$lib/math/tables';
import { checkInX2, unitX2 } from './x2';

/**
 * Freezes X2's behaviour and text: the snapshot was recorded before X5 (Repartir) was added, so any
 * change to X2's Steps, questions, pictures, diagnosis, hints, worked examples or Refuerzos fails here.
 */
describe('X2 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const problems: TablesProblem[] = [
		...seeds.flatMap((s) => unitX2(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInX2(s))
	];
	const supports = ['guided', 'independent', 'paper'] as const;

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitX2(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInX2(s))).toMatchSnapshot();
	});

	it('keeps the same questions, pictures, diagnosis, hints, worked examples and Refuerzos', () => {
		const out = problems.map((p) => ({
			p,
			key: tables.key(p),
			shown: shown(p),
			question: questionOf(p),
			entry: entryText(p),
			verdict: verdictOf(p),
			caption: guideCaption(p),
			picture: pictureOf(p),
			diagnose: Array.from({ length: 111 }, (_, a) => a)
				.flatMap((a) => (tables.isCorrect(p, a) ? [] : [`${a}:${tables.diagnose(p, { support: 'independent', work: null, answer: a })}`]))
				.join(','),
			hints: TABLES_MISTAKES.map((m) => supports.map((s) => tables.hint(p, m, s))),
			answer: answerOf(p),
			worked: tables.worked(p),
			refuerzo: tables.refuerzo!(p)
		}));
		expect(out).toMatchSnapshot();
		expect(tables.checkInText).toMatchSnapshot();
		expect(TABLES_MISTAKES).toMatchSnapshot();
	});
});
