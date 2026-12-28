import { describe, expect, it } from 'vitest';
import { subtraction10 } from '$lib/activities/sub10/activity';
import { diagnoseSub, feminine, storyText, SUB10_MISTAKES, type SubProblem } from '$lib/math/subtraction10';
import { checkInS2, unitS2 } from './s2';

/**
 * Freezes S2's behaviour and text: the snapshot was recorded before S3 extended the sub10 Activity
 * to 20, so any change to S2's Steps, diagnosis, hints, worked examples or Refuerzos fails here.
 */
// S2's mistake ids when S3 was added.
const S2_MISTAKES = [
	'sub10:counted-start',
	'sub10:off-by-one',
	'sub10:added',
	'sub10:swapped',
	'sub10:compare-larger',
	'sub10:unknown'
];

describe('S2 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const problems: SubProblem[] = [
		...seeds.flatMap((s) => unitS2(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInS2(s))
	];

	it('keeps its mistake ids', () => {
		expect(SUB10_MISTAKES.slice(0, S2_MISTAKES.length)).toEqual(S2_MISTAKES);
	});

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitS2(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInS2(s))).toMatchSnapshot();
	});

	it('keeps the same diagnosis, hints, worked examples and Refuerzos', () => {
		const out = problems.map((p) => ({
			p,
			key: subtraction10.key(p),
			feminine: feminine(p),
			story: p.type === 'story' || p.type === 'compare' ? storyText(p) : null,
			diagnose: Array.from({ length: 21 }, (_, a) => diagnoseSub(p, a)).join(','),
			hints: S2_MISTAKES.map((m) => (['guided', 'independent', 'paper'] as const).map((s) => subtraction10.hint(p, m, s))),
			worked: subtraction10.worked(p),
			refuerzo: subtraction10.refuerzo!(p)
		}));
		expect(out).toMatchSnapshot();
		expect(subtraction10.checkInText).toMatchSnapshot();
	});
});
