import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import { answerOf, BIG_MISTAKES, formatBig, type BigNumberProblem } from '$lib/math/big-numbers';
import { askOf, bigNumbers } from './activity';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;

const SAMPLES: BigNumberProblem[] = [
	{ type: 'place', n: 3456789, place: 6, ask: 'digit' },
	{ type: 'place', n: 3456789, place: 5, ask: 'value' },
	{ type: 'place', n: 12050040, place: 3, ask: 'digit' },
	{ type: 'word', n: 1000000 },
	{ type: 'word', n: 125040008 },
	{ type: 'name', n: 1000000 },
	{ type: 'name', n: 2000000 },
	{ type: 'name', n: 21000000 },
	{ type: 'compose', millions: 4, thousands: 35, units: 8 },
	{ type: 'split', n: 3500040, missingPlace: 5 },
	{ type: 'compare', a: 980000, b: 1020000 },
	{ type: 'compare', a: 2304000, b: 2034000 },
	{ type: 'compare', a: 5000000, b: 5000000 },
	{ type: 'order', nums: [1200000, 980000, 1020000], dir: 'asc' },
	{ type: 'order', nums: [1200000, 980000, 1020000], dir: 'desc' }
];

describe('bigNumbers activity', () => {
	it('has a clear ask prompt for every problem type', () => {
		for (const p of SAMPLES) {
			const ask = askOf(p);
			expect(ask.length).toBeGreaterThan(8);
			expect(ask).not.toMatch(EMOJI);
			expect(ask).not.toMatch(/roj|verde|azul|morad/i);
		}
		expect(askOf({ type: 'order', nums: [1, 2, 3], dir: 'asc' })).toContain('menor a mayor');
		expect(askOf({ type: 'order', nums: [1, 2, 3], dir: 'desc' })).toContain('mayor a menor');
		expect(askOf({ type: 'place', n: 3456789, place: 6, ask: 'digit' })).toContain('unidades de millón');
		expect(askOf({ type: 'place', n: 3456789, place: 5, ask: 'value' })).toContain('Cuánto vale');
	});

	it('gives true, emoji-free, colour-safe hints for every mistake and support level', () => {
		for (const p of SAMPLES) {
			for (const m of BIG_MISTAKES) {
				for (const s of SUPPORTS) {
					const h = bigNumbers.hint(p, m, s);
					expect(h.length).toBeGreaterThan(10);
					expect(h).not.toMatch(EMOJI);
					expect(h).not.toMatch(/roj|verde|azul|morad/i);
					expect(h).not.toMatch(/\b1 (unidades|decenas|centenas|millones)\b|\bcuántos (unidades|decenas|centenas)\b/i);
				}
			}
		}
	});

	it('diagnoses and hints both directions cleanly for compare and zero mistakes', () => {
		const fTooLow = feedbackFor(bigNumbers, { type: 'word', n: 1000000 }, { answer: '100000', attempt: 1, support: 'independent', work: null });
		expect(fTooLow.kind).toBe('hint');
		if (fTooLow.kind === 'hint') expect(fTooLow.text).toContain('1\u202f000\u202f000');

		const fExtra = feedbackFor(bigNumbers, { type: 'word', n: 2000000 }, { answer: '20000000', attempt: 1, support: 'independent', work: null });
		expect(fExtra.kind).toBe('hint');
		if (fExtra.kind === 'hint') expect(fExtra.text).toContain('sobra');

		const fCmpLt = feedbackFor(bigNumbers, { type: 'compare', a: 980000, b: 1020000 }, { answer: '>', attempt: 1, support: 'independent', work: null });
		expect(fCmpLt.kind).toBe('hint');
		if (fCmpLt.kind === 'hint') expect(fCmpLt.text).toContain('cifras');

		const fCmpEq = feedbackFor(bigNumbers, { type: 'compare', a: 2304000, b: 2034000 }, { answer: '=', attempt: 1, support: 'independent', work: null });
		expect(fCmpEq.kind).toBe('hint');
		if (fCmpEq.kind === 'hint') expect(fCmpEq.text).toContain('izquierda');

		const fMultiZero = feedbackFor(bigNumbers, { type: 'word', n: 2000005 }, { answer: '25', attempt: 1, support: 'independent', work: null });
		expect(fMultiZero.kind).toBe('hint');
		if (fMultiZero.kind === 'hint') expect(fMultiZero.text).toContain('algún cero');

		const fUnitsVal = bigNumbers.hint({ type: 'place', n: 3456789, place: 0, ask: 'value' }, 'big-numbers:wrong-place', 'independent');
		expect(fUnitsVal).not.toContain('Añade los ceros');
	});

	it('explains every problem cleanly and provides a Refuerzo Step with a Widget', () => {
		for (const p of SAMPLES) {
			const w = bigNumbers.worked(p);
			expect(w.length).toBeGreaterThan(10);
			expect(w).not.toMatch(EMOJI);
			expect(w).not.toMatch(/roj|verde|azul|morad/i);
			if (p.type === 'word' || p.type === 'name' || p.type === 'compose' || p.type === 'split') {
				expect(w).toContain(formatBig(Number(answerOf(p))));
			}
			const ref = bigNumbers.refuerzo?.(p);
			expect(ref?.kind).toBe('explore');
			if (ref?.kind === 'explore') expect(ref.widget).toBeDefined();
			expect(ref?.text).not.toMatch(EMOJI);
		}
	});
});
