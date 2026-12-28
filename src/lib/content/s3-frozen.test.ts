import { describe, expect, it } from 'vitest';
import { to20, type To20Problem } from '$lib/activities/to20/activity';
import { ADD_MISTAKES } from '$lib/math/addition';
import { SUB10_MISTAKES } from '$lib/math/subtraction10';
import { checkInS3, unitS3 } from './s3';

/**
 * Freezes S3's behaviour and text: the snapshot was recorded before S4 was added, so any change to
 * S3's Steps, diagnosis, hints, worked examples or Refuerzos fails here.
 */
describe('S3 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const problems: To20Problem[] = [
		...seeds.flatMap((s) => unitS3(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInS3(s))
	];

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitS3(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInS3(s))).toMatchSnapshot();
	});

	it('keeps the same diagnosis, hints, worked examples and Refuerzos', () => {
		const out = problems.map((p) => ({
			p,
			key: to20.key(p),
			diagnose: Array.from({ length: 21 }, (_, a) => to20.diagnose(p, { answer: a, support: 'independent', work: null })).join(','),
			hints: (p.op === 'add' ? ADD_MISTAKES : SUB10_MISTAKES).map((m) =>
				(['guided', 'independent', 'paper'] as const).map((s) => to20.hint(p, m, s))
			),
			worked: to20.worked(p),
			refuerzo: to20.refuerzo!(p)
		}));
		expect(out).toMatchSnapshot();
	});
});
