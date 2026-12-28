import { describe, expect, it } from 'vitest';
import { clock, options, question, walkFives, workedClock } from '$lib/activities/clock/activity';
import { handsOf, isCorrectClock, setHands, type ClockProblem, type Hands } from '$lib/math/clock';
import { checkInM4, unitM4 } from './m4';

/**
 * Freezes M4's behaviour and text: recorded on epic/medida before M10's clock tidy-up (#156), so any
 * change to M4's Steps, options, diagnosis, hints, worked examples or Refuerzos fails here.
 */

/** Every clock a Learner can set, and every option offered. */
const tries = (p: ClockProblem): Hands[] => [
	...Array.from({ length: 144 }, (_, i) => setHands((i % 12) + 1, Math.floor(i / 12) + 1)),
	...(options(p) ?? []).map((o) => o.hands)
];

describe('M4 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const all: ClockProblem[] = [
		...seeds.flatMap((s) => unitM4(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInM4(s))
	];

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitM4(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInM4(s))).toMatchSnapshot();
	});

	it('keeps the same diagnosis, hints, worked examples and Refuerzos', () => {
		for (const p of all) {
			const wrong = tries(p).filter((a) => !isCorrectClock(p, a));
			const diagnosed = wrong.map((a) => clock.diagnose(p, { answer: a, support: 'independent', work: null }));
			const hints = Object.fromEntries(
				[...new Set(diagnosed)].sort().map((m) => [m, (['guided', 'independent', 'paper'] as const).map((s) => clock.hint(p, m, s))])
			);
			expect({
				question: question(p),
				options: options(p),
				correct: clock.isCorrect(p, handsOf(p.time)),
				diagnose: wrong.map((a, i) => `${a.hour}/${a.minute}:${diagnosed[i]}`).join(','),
				hints,
				worked: workedClock(p),
				refuerzo: clock.refuerzo!(p),
				walk: walkFives(p.time)
			}).toMatchSnapshot(clock.key(p) + ' ' + JSON.stringify(p));
		}
		expect(clock.checkInText).toMatchSnapshot();
	});
});
