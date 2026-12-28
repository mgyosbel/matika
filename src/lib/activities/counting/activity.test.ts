import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import { EVEN, ODD, type CountProblem } from '$lib/math/counting';
import { counting } from './activity';

const at = (p: CountProblem, answer: number, attempt = 1) =>
	feedbackFor(counting, p, { answer, attempt, support: 'independent', work: null });

describe('counting Activity', () => {
	it('prefixes every Diagnosed mistake id', () => {
		for (const m of counting.mistakes) expect(m).toMatch(/^count:/);
	});

	it('marks the right answer correct', () => {
		expect(at({ type: 'neighbour', n: 39, dir: 'after' }, 40)).toEqual({ kind: 'correct' });
		expect(at({ type: 'parity', n: 8 }, EVEN)).toEqual({ kind: 'correct' });
	});

	it('hints at the new ten when crossing 39 → 40', () => {
		const f = at({ type: 'neighbour', n: 39, dir: 'after' }, 310);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'count:ten-crossing' });
		if (f.kind === 'hint') expect(f.text).toContain('decena');
	});

	it('hints at pairs when even and odd are swapped', () => {
		const f = at({ type: 'parity', n: 7 }, EVEN);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'count:parity-swap' });
		if (f.kind === 'hint') expect(f.text).toContain('pareja');
	});

	it('has a hint for every mistake on every problem type', () => {
		const ps: CountProblem[] = [
			{ type: 'objects', count: 34, thing: 'canica' },
			{ type: 'chart', target: 40 },
			{ type: 'neighbour', n: 40, dir: 'before' },
			{ type: 'skip', start: 10, step: 5, length: 5, hole: 2 },
			{ type: 'parity', n: 9 }
		];
		for (const p of ps)
			for (const m of counting.mistakes)
				for (const s of ['guided', 'independent', 'paper'] as const) expect(counting.hint(p, m, s).length).toBeGreaterThan(10);
	});

	it('explains the answer after two wrong tries', () => {
		const f = at({ type: 'skip', start: 10, step: 5, length: 5, hole: 2 }, 21, 2);
		expect(f).toEqual({ kind: 'worked', text: expect.stringContaining('20') });
		expect(counting.worked({ type: 'parity', n: 7 })).toContain('impar');
		expect(counting.worked({ type: 'objects', count: 34, thing: 'cromo' })).toContain('34');
	});

	it('keys problems so a Check-in avoids repeats', () => {
		expect(counting.key({ type: 'parity', n: 7 })).not.toBe(counting.key({ type: 'parity', n: 8 }));
		expect(counting.key({ type: 'neighbour', n: 7, dir: 'after' })).toBe(counting.key({ dir: 'after', n: 7, type: 'neighbour' }));
		expect(counting.key({ type: 'chart', target: 7 })).not.toBe(counting.key({ type: 'objects', count: 7, thing: 'cromo' }));
	});

	it('offers a concrete Refuerzo: objects to count, or pairs for even and odd', () => {
		expect(counting.refuerzo!({ type: 'neighbour', n: 39, dir: 'after' })).toMatchObject({
			kind: 'explore',
			widget: { type: 'count', count: 40 }
		});
		expect(counting.refuerzo!({ type: 'parity', n: ODD + 8 })).toMatchObject({ widget: { type: 'pairs', n: 9 } });
		expect(counting.refuerzo!({ type: 'skip', start: 10, step: 10, length: 5, hole: 2 })).toMatchObject({
			widget: { type: 'chart', step: 10 }
		});
	});
});

describe('number agreement with 1', () => {
	it('says «1 canica» in the parity Refuerzo', () => {
		expect(counting.refuerzo!({ type: 'parity', n: 1 })).toMatchObject({ text: 'Vamos a hacer parejas con 1 canica. ¿Sobra alguna?' });
	});
});
