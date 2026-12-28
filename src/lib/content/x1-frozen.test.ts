import { describe, expect, it } from 'vitest';
import { entryText, groups, guideCaption, pictureOf, questionOf, verdictOf } from '$lib/activities/groups/activity';
import { answerOf, GROUPS_MISTAKES, type GroupsProblem } from '$lib/math/groups';
import { checkInX1, unitX1 } from './x1';

/**
 * Freezes X1's behaviour and text: the snapshot was recorded before X2 (Tablas del 2, 5 y 10) was added, so any
 * change to X1's Steps, questions, pictures, diagnosis, hints, worked examples or Refuerzos fails here.
 */
describe('X1 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const problems: GroupsProblem[] = [
		...seeds.flatMap((s) => unitX1(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInX1(s))
	];
	const supports = ['guided', 'independent', 'paper'] as const;

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitX1(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInX1(s))).toMatchSnapshot();
	});

	it('keeps the same questions, pictures, diagnosis, hints, worked examples and Refuerzos', () => {
		const out = problems.map((p) => ({
			p,
			key: groups.key(p),
			question: questionOf(p),
			entry: entryText(p),
			verdict: verdictOf(p),
			caption: guideCaption(p),
			picture: pictureOf(p),
			diagnose: Array.from({ length: 60 }, (_, a) => a)
				.flatMap((a) => (groups.isCorrect(p, a) ? [] : [`${a}:${groups.diagnose(p, { support: 'independent', work: null, answer: a })}`]))
				.join(','),
			hints: GROUPS_MISTAKES.map((m) => supports.map((s) => groups.hint(p, m, s))),
			answer: answerOf(p),
			worked: groups.worked(p),
			refuerzo: groups.refuerzo!(p)
		}));
		expect(out).toMatchSnapshot();
		expect(groups.checkInText).toMatchSnapshot();
		expect(GROUPS_MISTAKES).toMatchSnapshot();
	});
});
