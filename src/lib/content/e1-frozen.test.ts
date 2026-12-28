import { describe, expect, it } from 'vitest';
import { data, question } from '$lib/activities/data/activity';
import { diagnoseData, type DataMistake, type DataProblem } from '$lib/math/data';
import { checkInE1, unitE1 } from './e1';

/**
 * Freezes E1's behaviour and text: the snapshot was recorded before E2 extended the data Activity
 * to pictograms and bar charts, so any change to E1's Steps, diagnosis, hints, worked examples or Refuerzos fails here.
 */
// E1's mistake ids when E2 was added.
const E1_MISTAKES: DataMistake[] = [
	'data:miscount-five',
	'data:off-by-one',
	'data:wrong-row',
	'data:more-less-swapped',
	'data:total-not-difference',
	'data:one-row',
	'data:missed-row',
	'data:difference-not-total',
	'data:unknown'
];

describe('E1 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const problems: DataProblem[] = [
		...seeds.flatMap((s) => unitE1(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInE1(s))
	];

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitE1(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInE1(s))).toMatchSnapshot();
	});

	it('keeps the same questions, diagnosis, hints, worked examples and Refuerzos', () => {
		const out = problems.map((p) => ({
			p,
			key: data.key(p),
			question: question(p),
			diagnose: Array.from({ length: 41 }, (_, a) => diagnoseData(p, a)).join(','),
			hints: E1_MISTAKES.map((m) => (['guided', 'independent', 'paper'] as const).map((s) => data.hint(p, m, s))),
			worked: data.worked(p),
			refuerzo: data.refuerzo!(p)
		}));
		expect(out).toMatchSnapshot();
		expect(data.checkInText).toMatchSnapshot();
	});
});
