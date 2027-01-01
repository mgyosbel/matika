import { describe, expect, it } from 'vitest';
import { hasPicture, placeValue } from '$lib/activities/place-value/activity';
import { placesFull, placesText } from '$lib/math/place-value';
import { CIEN_SLIP, diagnosePlace, nameChoices, numberWord, PLACE_MISTAKES, type PlaceProblem } from '$lib/math/place-value';
import { checkInN4, unitN4 } from './n4';

/**
 * Freezes N4's behaviour and text: the snapshot was recorded before the place Activity took the number
 * of places as a parameter (for N5), so any change to N4's Steps, diagnosis, hints, worked examples or Refuerzos fails here.
 */
// N4's mistake ids when N5 was added.
const N4_MISTAKES = PLACE_MISTAKES.slice(0, 13);

describe('N4 stays unchanged', () => {
	const seeds = [0, 1, 42, 1234, 99999];
	const problems: PlaceProblem[] = [
		...seeds.flatMap((s) => unitN4(s).lessons.flatMap((l) => l.steps.flatMap((st) => (st.kind === 'practice' ? [st.problem] : [])))),
		...seeds.flatMap((s) => checkInN4(s))
	];
	const supports = ['guided', 'independent', 'paper'] as const;

	it('keeps the same Lessons and Check-ins', () => {
		expect(seeds.map((s) => unitN4(s))).toMatchSnapshot();
		expect(seeds.map((s) => checkInN4(s))).toMatchSnapshot();
	});

	it('keeps the same words and options to 999', () => {
		expect(Array.from({ length: 1000 }, (_, n) => numberWord(n))).toMatchSnapshot();
		expect(Array.from({ length: 900 }, (_, i) => nameChoices(i + 100))).toMatchSnapshot();
		expect([305, 472, 100, 999].map((n) => placesFull(n))).toMatchSnapshot();
		expect(
			[
				[2, 0, 4],
				[0, 0, 1],
				[5, 1, 3]
			].map(placesText)
		).toMatchSnapshot();
	});

	it('keeps the same diagnosis, hints, worked examples and Refuerzos', () => {
		const out = problems.map((p) => {
			const answers = [...Array.from({ length: 1000 }, (_, a) => a), ...(p.type === 'name' ? [CIEN_SLIP(p.n)] : [])];
			return {
				p,
				key: placeValue.key(p),
				diagnose: answers
					.flatMap((a) => {
						const m = diagnosePlace(p, a);
						return m === 'place:unknown' ? [] : [`${a}:${m}`];
					})
					.join(','),
				hints: N4_MISTAKES.map((m) => supports.map((s) => placeValue.hint(p, m, s))),
				pictures: supports.map((s) => hasPicture(p, s)),
				worked: placeValue.worked(p),
				refuerzo: placeValue.refuerzo!(p)
			};
		});
		expect(out).toMatchSnapshot();
		expect(placeValue.checkInText).toMatchSnapshot();
	});
});
