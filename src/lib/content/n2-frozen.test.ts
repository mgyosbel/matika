import { describe, expect, it } from 'vitest';
import { placeValue } from '$lib/activities/place-value/activity';
import { placesText } from '$lib/math/place-value';
import { diagnosePlace, nameOptions, numberWord, type PlaceMistake, type PlaceProblem } from '$lib/math/place-value';
import { checkInN2, unitN2 } from './n2';

/**
 * Freezes N2's behaviour and text: the snapshot was recorded before N4 extended the place Activity
 * to hundreds, so any change to N2's Steps, diagnosis, hints, worked examples or Refuerzos fails here.
 */
// N2's mistake ids when N4 was added.
const N2_MISTAKES: PlaceMistake[] = [
	'place:reversed',
	'place:tens-as-units',
	'place:wrong-place',
	'place:teen-ty',
	'place:split-ten',
	'place:value-not-count',
	'place:unregrouped',
	'place:missing-zero',
	'place:off-by-one',
	'place:unknown'
];

describe('N2 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const problems: PlaceProblem[] = [
		...seeds.flatMap((s) => unitN2(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInN2(s))
	];

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitN2(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInN2(s))).toMatchSnapshot();
	});

	it('keeps the same words and options to 99', () => {
		expect(Array.from({ length: 100 }, (_, n) => numberWord(n))).toMatchSnapshot();
		expect(Array.from({ length: 90 }, (_, i) => nameOptions(i + 10))).toMatchSnapshot();
		expect(
			[
				[7, 4],
				[0, 3],
				[1, 1],
				[5, 0],
				[0, 0]
			].map(placesText)
		).toMatchSnapshot();
	});

	it('keeps the same diagnosis, hints, worked examples and Refuerzos', () => {
		const out = problems.map((p) => ({
			p,
			key: placeValue.key(p),
			diagnose: Array.from({ length: 121 }, (_, a) => diagnosePlace(p, a)).join(','),
			hints: N2_MISTAKES.map((m) => (['guided', 'independent', 'paper'] as const).map((s) => placeValue.hint(p, m, s))),
			worked: placeValue.worked(p),
			refuerzo: placeValue.refuerzo!(p)
		}));
		expect(out).toMatchSnapshot();
		expect(placeValue.checkInText).toMatchSnapshot();
	});
});
