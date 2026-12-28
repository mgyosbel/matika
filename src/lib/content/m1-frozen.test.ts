import { describe, expect, it } from 'vitest';
import { measure, options, question } from '$lib/activities/measure/activity';
import { lengthLayout } from '$lib/activities/measure/layout';
import { answerOf, MEASURE_MISTAKES, type MeasureProblem } from '$lib/math/measure';
import { checkInM1, unitM1 } from './m1';

/**
 * Freezes M1's behaviour and text: the snapshot was recorded before M2 (Longitud) was added, so any
 * change to M1's Steps, questions, options, pictures, diagnosis, hints, worked examples or Refuerzos fails here.
 */
describe('M1 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const problems: MeasureProblem[] = [
		...seeds.flatMap((s) => unitM1(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInM1(s))
	];
	const supports = ['guided', 'independent', 'paper'] as const;

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitM1(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInM1(s))).toMatchSnapshot();
	});

	it('keeps the same questions, pictures, diagnosis, hints, worked examples and Refuerzos', () => {
		const out = problems.map((p) => ({
			p,
			key: measure.key(p),
			question: question(p),
			options: options(p),
			layouts: [lengthLayout(p, true), lengthLayout(p, false)],
			diagnose: Array.from({ length: 30 }, (_, a) => a)
				.flatMap((a) => (measure.isCorrect(p, a) ? [] : [`${a}:${measure.diagnose(p, { support: 'independent', work: null, answer: a })}`]))
				.join(','),
			hints: MEASURE_MISTAKES.map((m) => supports.map((s) => measure.hint(p, m, s))),
			answer: answerOf(p),
			worked: measure.worked(p),
			refuerzo: measure.refuerzo!(p)
		}));
		expect(out).toMatchSnapshot();
		expect(measure.checkInText).toMatchSnapshot();
		expect(MEASURE_MISTAKES).toMatchSnapshot();
	});
});
