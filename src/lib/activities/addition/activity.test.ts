import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import type { AddProblem } from '$lib/math/addition';
import { addition } from './activity';

const at = (p: AddProblem, answer: number, attempt = 1) =>
	feedbackFor(addition, p, { answer, attempt, support: 'independent', work: null });

describe('addition Activity', () => {
	it('prefixes every Diagnosed mistake id', () => {
		for (const m of addition.mistakes) expect(m).toMatch(/^add:/);
	});

	it('marks the right answer correct', () => {
		expect(at({ type: 'sum', a: 3, b: 4 }, 7)).toEqual({ kind: 'correct' });
		expect(at({ type: 'bond', part: 6, whole: 10 }, 4)).toEqual({ kind: 'correct' });
	});

	it('hints to count on from the bigger number without saying it again', () => {
		const f = at({ type: 'count-on', a: 2, b: 6 }, 7);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'add:recount-first' });
		if (f.kind === 'hint') expect(f.text).toContain('6');
	});

	it('hints that + means joining when the child took away', () => {
		const f = at({ type: 'sum', a: 7, b: 2 }, 5);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'add:subtracted' });
		if (f.kind === 'hint') expect(f.text).toContain('+');
	});

	it('hints at the empty boxes of the ten-frame for a bond', () => {
		const f = at({ type: 'bond', part: 3, whole: 10 }, 6);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'add:bond-mix' });
		if (f.kind === 'hint') expect(f.text).toContain('10');
	});

	it('has a hint for every mistake on every problem type', () => {
		const ps: AddProblem[] = [
			{ type: 'join', a: 3, b: 2, thing: 'cromo' },
			{ type: 'count-on', a: 2, b: 6 },
			{ type: 'sum', a: 4, b: 5 },
			{ type: 'turn', a: 3, b: 5 },
			{ type: 'story', a: 3, b: 5, story: 2 },
			{ type: 'bond', part: 4, whole: 10 }
		];
		for (const p of ps)
			for (const m of addition.mistakes)
				for (const s of ['guided', 'independent', 'paper'] as const) expect(addition.hint(p, m, s).length).toBeGreaterThan(10);
	});

	it('explains the answer after two wrong tries', () => {
		expect(at({ type: 'count-on', a: 2, b: 6 }, 3, 2)).toEqual({ kind: 'worked', text: expect.stringContaining('7, 8') });
		expect(addition.worked({ type: 'bond', part: 3, whole: 10 })).toContain('3 + 7 = 10');
		expect(addition.worked({ type: 'turn', a: 3, b: 5 })).toContain('5 + 3 = 8');
	});

	it('keys problems so a Check-in avoids repeats', () => {
		expect(addition.key({ type: 'sum', a: 3, b: 4 })).not.toBe(addition.key({ type: 'sum', a: 4, b: 3 }));
		expect(addition.key({ type: 'sum', a: 3, b: 4 })).toBe(addition.key({ b: 4, a: 3, type: 'sum' }));
	});

	it('offers a ten-frame to count as Refuerzo', () => {
		expect(addition.refuerzo!({ type: 'sum', a: 3, b: 4 })).toMatchObject({ kind: 'explore', widget: { type: 'frame', a: 3, b: 4 } });
		expect(addition.refuerzo!({ type: 'bond', part: 3, whole: 10 })).toMatchObject({ widget: { type: 'frame', a: 3, b: 7 } });
	});
});
