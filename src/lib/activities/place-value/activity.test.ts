import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import type { PlaceProblem } from '$lib/math/place-value';
import { placeValue } from './activity';

const at = (p: PlaceProblem, answer: number, attempt = 1) =>
	feedbackFor(placeValue, p, { answer, attempt, support: 'independent', work: null });

const ALL: PlaceProblem[] = [
	{ type: 'count', n: 34, show: 'loose' },
	{ type: 'count', n: 34, show: 'blocks' },
	{ type: 'place', n: 47, place: 1, show: 'digits' },
	{ type: 'place', n: 47, place: 0, show: 'blocks' },
	{ type: 'compose', parts: [7, 4] },
	{ type: 'compose', parts: [17, 3] },
	{ type: 'word', n: 17 },
	{ type: 'name', n: 32 },
	{ type: 'split', n: 47, parts: [null, 3], form: 'places' },
	{ type: 'split', n: 47, parts: [null, 40], form: 'sum' },
	{ type: 'split', n: 47, parts: [7, null], form: 'sum' }
];

describe('placeValue Activity', () => {
	it('prefixes every Diagnosed mistake id', () => {
		for (const m of placeValue.mistakes) expect(m).toMatch(/^place:/);
	});

	it('marks the right answer correct', () => {
		expect(at({ type: 'compose', parts: [7, 4] }, 47)).toEqual({ kind: 'correct' });
	});

	it('hints at the tens place when digits are reversed', () => {
		const f = at({ type: 'compose', parts: [7, 4] }, 74);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'place:reversed' });
		if (f.kind === 'hint') expect(f.text).toContain('decenas');
	});

	it('says off-by-one is one too many or too few, with no context', () => {
		expect(placeValue.hint({ type: 'word', n: 47 }, 'place:off-by-one', 'independent')).toBe('Casi. Te falta o te sobra uno.');
	});

	it('asks for the count of tens, not their value', () => {
		const f = at({ type: 'place', n: 36, place: 1, show: 'digits' }, 30);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'place:value-not-count' });
		if (f.kind === 'hint') expect(f.text).toContain('cuántas decenas, no cuánto valen');
	});

	it('uses the singular for one ten in worked explanations', () => {
		const w = placeValue.worked({ type: 'split', n: 25, parts: [null, 1], form: 'places' });
		expect(w).toContain('1 decena ');
		expect(w).not.toContain('1 decenas');
	});

	it('says the word aloud in the Refuerzo for word problems', () => {
		expect(placeValue.refuerzo!({ type: 'word', n: 47 })!.text).toContain('cuarenta y siete');
	});

	it('hints at teen/ty words', () => {
		const f = at({ type: 'word', n: 17 }, 70);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'place:teen-ty' });
		if (f.kind === 'hint') expect(f.text).toContain('diecisiete');
	});

	it('has a hint for every mistake on every problem type', () => {
		for (const p of ALL)
			for (const m of placeValue.mistakes)
				for (const s of ['guided', 'independent', 'paper'] as const) expect(placeValue.hint(p, m, s).length).toBeGreaterThan(10);
	});

	it('explains every problem in words with the answer', () => {
		expect(placeValue.worked({ type: 'compose', parts: [7, 4] })).toContain('cuarenta y siete');
		expect(placeValue.worked({ type: 'split', n: 47, parts: [null, 3], form: 'places' })).toContain('17');
		for (const p of ALL) expect(placeValue.worked(p).length).toBeGreaterThan(10);
		expect(at({ type: 'word', n: 17 }, 5, 2)).toEqual({ kind: 'worked', text: expect.stringContaining('17') });
	});

	it('keys problems so a Check-in avoids repeats', () => {
		expect(placeValue.key({ type: 'word', n: 17 })).not.toBe(placeValue.key({ type: 'name', n: 17 }));
		expect(placeValue.key({ type: 'compose', parts: [7, 4] })).not.toBe(placeValue.key({ type: 'compose', parts: [4, 7] }));
	});

	it('offers blocks to build the number as a Refuerzo', () => {
		expect(placeValue.refuerzo!({ type: 'word', n: 47 })).toMatchObject({ kind: 'explore', widget: { type: 'blocks', n: 47 } });
		expect(placeValue.refuerzo!({ type: 'count', n: 34, show: 'loose' })).toMatchObject({ widget: { type: 'group', n: 34 } });
	});
});

describe('number agreement with 1', () => {
	it('says «1 unidad» and «queda 1 decena»', () => {
		expect(placeValue.worked({ type: 'compose', parts: [11, 1] })).toMatch(/^11 unidades son 1 decena y 1 unidad\./);
		expect(placeValue.hint({ type: 'compose', parts: [11, 1] }, 'place:unregrouped', 'independent')).toMatch(/^11 unidades son 1 decena y 1 unidad\./);
		expect(placeValue.hint({ type: 'compose', parts: [12, 1] }, 'place:unregrouped', 'independent')).toMatch(/1 decena y 2 unidades\./);
		expect(placeValue.hint({ type: 'word', n: 11 }, 'place:teen-ty', 'independent')).toContain('(1 decena y 1 unidad)');
		expect(placeValue.worked({ type: 'split', n: 21, parts: [null, 1], form: 'places' })).toContain('queda 1 decena y');
		expect(placeValue.worked({ type: 'split', n: 31, parts: [null, 2], form: 'places' })).toContain('quedan 2 decenas y');
	});
});

describe('number agreement with 1 (diez)', () => {
	it('says «1 decena» for diez', () => {
		expect(placeValue.hint({ type: 'word', n: 11 }, 'place:teen-ty', 'independent')).toContain('diez es 10 (1 decena)');
	});
});
