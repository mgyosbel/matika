import { describe, expect, it } from 'vitest';
import { clock, options, question, walkTo, workedClock } from '$lib/activities/clock/activity';
import { CLOCK_MISTAKES, handsOf, isCorrectClock, setHands, type ClockProblem, type Hands } from '$lib/math/clock';
import { checkInM3, unitM3 } from './m3';

/**
 * Freezes M3's behaviour and text: the snapshot was recorded before M4 extended the clock Activity to
 * minutes in 5-minute steps, so any change to M3's Steps, diagnosis, hints, worked examples or Refuerzos fails here.
 */
// M3's mistake ids when M4 was added.
const M3_MISTAKES = ['clock:swapped-hands', 'clock:menos-cuarto-hour', 'clock:hour-on-number', 'clock:hour-next', 'clock:minute-hand', 'clock:hour-hand'];

/** Every clock a Learner can set, and every option offered. */
const tries = (p: ClockProblem): Hands[] => [
	...Array.from({ length: 144 }, (_, i) => setHands((i % 12) + 1, Math.floor(i / 12) + 1)),
	...(options(p) ?? []).map((o) => o.hands),
	{ hour: 60, minute: 180 },
	{ hour: 120, minute: 270 }
];

describe('M3 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const all: ClockProblem[] = [
		...seeds.flatMap((s) => unitM3(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInM3(s))
	];

	it('keeps its mistake ids', () => {
		expect(CLOCK_MISTAKES.slice(0, M3_MISTAKES.length)).toEqual(M3_MISTAKES);
	});

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitM3(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInM3(s))).toMatchSnapshot();
	});

	it('keeps the same diagnosis, hints, worked examples and Refuerzos', () => {
		const out = all.map((p) => ({
			p,
			key: clock.key(p),
			question: question(p),
			options: options(p),
			diagnose: tries(p)
				.filter((a) => !isCorrectClock(p, a))
				.map((a) => `${a.hour}/${a.minute}:${clock.diagnose(p, { answer: a, support: 'independent', work: null })}`)
				.join(','),
			correct: clock.isCorrect(p, handsOf(p.time)),
			hints: M3_MISTAKES.map((m) => (['guided', 'independent', 'paper'] as const).map((s) => clock.hint(p, m, s))),
			worked: workedClock(p),
			refuerzo: clock.refuerzo!(p),
			walk: walkTo(p.time)
		}));
		expect(out).toMatchSnapshot();
		expect(clock.checkInText).toMatchSnapshot();
	});
});
