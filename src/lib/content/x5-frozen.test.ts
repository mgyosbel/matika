import { describe, expect, it } from 'vitest';
import { entryText, guideCaption, questionOf, share, startPicture, verdictOf } from '$lib/activities/share/activity';
import { answerOf, SHARE_MISTAKES, type ShareProblem } from '$lib/math/share';
import { checkInX5, unitX5 } from './x5';

/**
 * Freezes X5's behaviour and text: the snapshot was recorded before X6 (División con resto) was added, so any
 * change to X5's Steps, questions, pictures, diagnosis, hints, worked examples or Refuerzos fails here.
 */
describe('X5 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const problems: ShareProblem[] = [
		...seeds.flatMap((s) => unitX5(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInX5(s))
	];
	const supports = ['guided', 'independent', 'paper'] as const;

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitX5(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInX5(s))).toMatchSnapshot();
	});

	it('keeps the same questions, pictures, diagnosis, hints, worked examples and Refuerzos', () => {
		const out = problems.map((p) => ({
			p,
			key: share.key(p),
			question: questionOf(p),
			entry: entryText(p),
			verdict: verdictOf(p),
			caption: guideCaption(p),
			picture: startPicture(p),
			diagnose: Array.from({ length: 111 }, (_, a) => a)
				.flatMap((a) => (share.isCorrect(p, a) ? [] : [`${a}:${share.diagnose(p, { support: 'independent', work: null, answer: a })}`]))
				.join(','),
			hints: SHARE_MISTAKES.map((m) => supports.map((s) => share.hint(p, m, s))),
			answer: answerOf(p),
			worked: share.worked(p),
			refuerzo: share.refuerzo!(p)
		}));
		expect(out).toMatchSnapshot();
		expect(share.checkInText).toMatchSnapshot();
		expect(SHARE_MISTAKES).toMatchSnapshot();
	});
});
