import { describe, expect, it } from 'vitest';
import { addition } from '$lib/activities/addition/activity';
import { ADD_MISTAKES, addends, diagnoseAdd, storyText, type AddProblem } from '$lib/math/addition';
import { checkInS1, unitS1 } from './s1';

/**
 * Freezes S1's behaviour and text: the snapshot was recorded before S3 extended the add Activity
 * to 20, so any change to S1's Steps, diagnosis, hints, worked examples or Refuerzos fails here.
 */
// S1's mistake ids when S3 was added.
const S1_MISTAKES = ['add:off-by-one', 'add:recount-first', 'add:subtracted', 'add:bond-mix', 'add:unknown'];

describe('S1 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const problems: AddProblem[] = [
		...seeds.flatMap((s) => unitS1(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInS1(s))
	];

	it('keeps its mistake ids', () => {
		expect(ADD_MISTAKES.slice(0, S1_MISTAKES.length)).toEqual(S1_MISTAKES);
	});

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitS1(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInS1(s))).toMatchSnapshot();
	});

	it('keeps the same diagnosis, hints, worked examples and Refuerzos', () => {
		const out = problems.map((p) => ({
			p,
			key: addition.key(p),
			addends: addends(p),
			story: p.type === 'story' ? storyText(p) : null,
			diagnose: Array.from({ length: 21 }, (_, a) => diagnoseAdd(p, a)).join(','),
			hints: S1_MISTAKES.map((m) => (['guided', 'independent', 'paper'] as const).map((s) => addition.hint(p, m, s))),
			worked: addition.worked(p),
			refuerzo: addition.refuerzo!(p)
		}));
		expect(out).toMatchSnapshot();
		expect(addition.checkInText).toMatchSnapshot();
	});
});
