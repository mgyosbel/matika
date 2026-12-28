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

describe('addition to 20 (S3)', () => {
	const SUPPORTS = ['guided', 'independent', 'paper'] as const;
	const crossing: AddProblem[] = [
		{ type: 'make-ten', a: 8, b: 5 },
		{ type: 'make-ten', a: 5, b: 8 },
		{ type: 'make-ten', a: 9, b: 2 },
		{ type: 'make-ten', a: 3, b: 9 }
	];

	it('completes the ten from the bigger addend, in either order and at every support level', () => {
		for (const p of crossing)
			for (const s of SUPPORTS)
				for (const m of addition.mistakes) {
					const t = addition.hint(p, m, s);
					expect(t).not.toMatch(/\b(\d+) \+ \1\b/);
					if (m !== 'add:double-mix' && m !== 'add:bond-mix' && m !== 'add:recount-first') expect(t).toMatch(/decena/);
				}
		expect(addition.hint({ type: 'make-ten', a: 5, b: 8 }, 'add:off-by-one', 'guided')).toContain('8 + 2 = 10');
		expect(addition.hint({ type: 'make-ten', a: 8, b: 5 }, 'add:wrong-split', 'paper')).toContain('2 del 5');
	});

	it('works the example through the ten: 8 + 5 = 8 + 2 + 3', () => {
		expect(addition.worked({ type: 'make-ten', a: 5, b: 8 })).toBe(
			'Completamos la decena: 8 + 2 = 10. Del 5 quedan 3: 10 + 3 = 13. Así que 5 + 8 = 13.'
		);
	});

	it('works doubles and near-doubles from the smaller double', () => {
		expect(addition.worked({ type: 'double', a: 6, b: 6, near: false })).toBe('Es un doble: 6 + 6 = 12.');
		expect(addition.worked({ type: 'double', a: 7, b: 6, near: true })).toBe('6 + 6 = 12, y uno más: 7 + 6 = 13.');
	});

	it('hints a near-double from the smaller double in both orders', () => {
		for (const p of [
			{ type: 'double', a: 6, b: 7, near: true },
			{ type: 'double', a: 7, b: 6, near: true }
		] as const)
			for (const s of SUPPORTS) expect(addition.hint(p, 'add:double-mix', s)).toContain('6 + 6');
	});

	it('never gives a hint about pictures or tapping to an independent or paper sum to 20', () => {
		const ps: AddProblem[] = [...crossing, { type: 'double', a: 6, b: 7, near: true }, { type: 'double', a: 4, b: 4, near: false }];
		for (const p of ps)
			for (const s of ['independent', 'paper'] as const)
				for (const m of addition.mistakes) expect(addition.hint(p, m, s)).not.toMatch(/Toca|Mira/);
	});

	it('uses no emoji in S3 text', () => {
		const ps: AddProblem[] = [...crossing, { type: 'double', a: 6, b: 7, near: true }];
		for (const p of ps) {
			expect(addition.worked(p)).not.toMatch(/\p{Extended_Pictographic}/u);
			for (const m of addition.mistakes) expect(addition.hint(p, m, 'guided')).not.toMatch(/\p{Extended_Pictographic}/u);
		}
	});

	it('shows a crossing sum on two ten-frames in its Refuerzo', () => {
		expect(addition.refuerzo!({ type: 'make-ten', a: 8, b: 5 })).toEqual({
			kind: 'explore',
			text: 'Vamos a juntar 8 y 5 canicas. Toca cada una para contarlas.',
			widget: { type: 'frame', a: 8, b: 5 }
		});
	});
});

describe('number agreement with 1', () => {
	it('says «falta 1» in the amigos del 10 worked example', () => {
		expect(addition.worked({ type: 'bond', part: 9, whole: 10 })).toMatch(/^Desde 9 hasta 10 falta 1:/);
		expect(addition.worked({ type: 'bond', part: 8, whole: 10 })).toMatch(/^Desde 8 hasta 10 faltan 2:/);
	});
});
