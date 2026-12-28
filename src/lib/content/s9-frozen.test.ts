import { describe, expect, it } from 'vitest';
import { answerOf, modelOptions, problems, questionOptions, SOLVE_TEXT, type ProblemsProblem } from '$lib/activities/problems/activity';
import { answerSentence, barModel, PROBLEMS_MISTAKES, storyParts } from '$lib/math/problems';
import { checkInS9, unitS9 } from './s9';

/**
 * Freezes S9's behaviour and text: the snapshot was recorded before S10 extended the problems Activity
 * to two-step stories, so any change to S9's Steps, diagnosis, hints, worked examples or Refuerzos fails here.
 */
// S9's mistake ids when S10 was added.
const S9_MISTAKES = [
	'problems:keyword-trap',
	'problems:added-all',
	'problems:wrong-op',
	'problems:answered-part',
	'problems:calculation',
	'problems:wrong-model',
	'problems:wrong-label',
	'problems:known-question',
	'problems:unknown'
];

describe('S9 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const all: ProblemsProblem[] = [
		...seeds.flatMap((s) => unitS9(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInS9(s))
	];

	it('keeps its mistake ids', () => {
		expect(PROBLEMS_MISTAKES.slice(0, S9_MISTAKES.length)).toEqual(S9_MISTAKES);
	});

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitS9(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInS9(s))).toMatchSnapshot();
	});

	it('keeps the same diagnosis, hints, worked examples, bars and Refuerzos', () => {
		const out = all.map((p) => {
			const c = answerOf(p);
			return {
				p,
				key: problems.key(p),
				answer: c,
				sentence: answerSentence(p.story),
				parts: storyParts(p.story),
				bars: [barModel(p.story, 'right'), barModel(p.story, 'wrong')],
				options: p.task === 'question' ? questionOptions(p) : p.task === 'model' ? modelOptions(p) : null,
				diagnose: Array.from({ length: 200 }, (_, a) => (a === c ? '' : problems.diagnose(p, { answer: a, support: 'independent', work: null }))).join(','),
				hints: S9_MISTAKES.map((m) => (['guided', 'independent', 'paper'] as const).map((s) => problems.hint(p, m, s))),
				worked: problems.worked(p),
				refuerzo: problems.refuerzo!(p)
			};
		});
		expect(out).toMatchSnapshot();
		expect([problems.checkInText, SOLVE_TEXT]).toMatchSnapshot();
	});
});
