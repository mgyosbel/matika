import { describe, expect, it } from 'vitest';
import { column } from '$lib/activities/column/activity';
import type { ColumnProblem } from '$lib/math/column';
import { checkInS4, unitS4 } from './s4';

/** S4's mistakes as they were before S5: S5's carry mistakes are left out so adding them changes nothing here. */
const S4_MISTAKES = ['column:misaligned', 'column:mixed-places', 'column:smaller-from-larger', 'column:off-by-ten', 'column:wrong-op', 'column:unknown'];

/**
 * Freezes S4's behaviour and text: the snapshot was recorded before S5 was added, so any change to
 * S4's Steps, diagnosis, hints, worked examples or Refuerzos fails here.
 */
describe('S4 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const problems: ColumnProblem[] = [
		...seeds.flatMap((s) => unitS4(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInS4(s))
	];

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitS4(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInS4(s))).toMatchSnapshot();
	});

	it('keeps the same diagnosis, hints, worked examples and Refuerzos', () => {
		const out = problems.map((p) => ({
			p,
			key: column.key(p),
			diagnose: Array.from({ length: 200 }, (_, a) => column.diagnose(p, { answer: a, support: 'independent', work: null })).join(','),
			hints: S4_MISTAKES.map((m) => (['guided', 'independent', 'paper'] as const).map((s) => column.hint(p, m, s))),
			worked: column.worked(p),
			refuerzo: column.refuerzo!(p)
		}));
		expect(out).toMatchSnapshot();
	});
});
