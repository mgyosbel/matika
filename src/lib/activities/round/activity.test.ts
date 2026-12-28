import { describe, expect, it } from 'vitest';
import { answerOf, generateEstimate, generateRound, ROUND_MISTAKES, type RoundProblem } from '$lib/math/rounding';
import type { Support } from '$lib/engine/types';
import { round } from './activity';

const SUPPORTS: Support[] = ['guided', 'independent', 'paper'];
const EMOJI = /\p{Extended_Pictographic}/u;

const up: RoundProblem = { type: 'round', n: 347, to: 10 };
const down: RoundProblem = { type: 'round', n: 342, to: 10 };
const half: RoundProblem = { type: 'round', n: 345, to: 10 };
const hUp: RoundProblem = { type: 'round', n: 372, to: 100 };
const hDown: RoundProblem = { type: 'round', n: 349, to: 100 };
const est: RoundProblem = { type: 'estimate', a: 38, b: 51, op: '+', to: 10 };
const estSub: RoundProblem = { type: 'estimate', a: 712, b: 289, op: '-', to: 100 };
const ALL = [up, down, half, hUp, hDown, est, estSub];

describe('round Activity', () => {
	it('grades the rounded number and the estimate', () => {
		expect(round.isCorrect(up, 350)).toBe(true);
		expect(round.isCorrect(half, 350)).toBe(true);
		expect(round.isCorrect(hDown, 300)).toBe(true);
		expect(round.isCorrect(est, 90)).toBe(true);
		expect(round.isCorrect(est, 89)).toBe(false);
	});

	it('hints never give the direction away and stay true both ways', () => {
		for (const p of [up, down])
			for (const s of SUPPORTS) {
				const h = round.hint(p, 'round:wrong-side', s);
				expect(h).toContain('5 o más');
				expect(h).toContain('menor que 5');
			}
	});

	it('mentions the number line only when one is shown', () => {
		expect(round.hint(up, 'round:wrong-side', 'guided')).toContain('recta');
		expect(round.hint(up, 'round:wrong-side', 'independent')).not.toContain('recta');
		expect(round.hint(up, 'round:wrong-side', 'paper')).not.toContain('recta');
	});

	it('names the deciding digit: units for a ten, tens for a hundred', () => {
		expect(round.hint(up, 'round:wrong-side', 'independent')).toContain('unidades');
		expect(round.hint(hDown, 'round:wrong-side', 'independent')).toContain('decenas');
		expect(round.worked(hDown)).toContain('decenas es 4');
	});

	it('says that a 5 rounds up', () => {
		expect(round.hint(half, 'round:half-down', 'independent')).toMatch(/5.*hacia arriba/);
		expect(round.worked(half)).toContain('hacia arriba');
	});

	it('works the rounding and the estimate', () => {
		expect(round.worked(up)).toContain('350');
		expect(round.worked(down)).toContain('hacia abajo');
		expect(round.worked(est)).toBe('Redondeamos: 38 → 40 y 51 → 50. Luego 40 + 50 = 90. Así que 38 + 51 es más o menos 90.');
		expect(round.worked(estSub)).toContain('700 − 300 = 400');
	});

	it('has a non-empty, emoji-free hint for every mistake, problem and support', () => {
		for (const p of ALL)
			for (const m of ROUND_MISTAKES)
				for (const s of SUPPORTS) {
					const h = round.hint(p, m, s);
					expect(h.length).toBeGreaterThan(10);
					expect(h).not.toMatch(EMOJI);
				}
	});

	it('never states the answer in an estimate hint', () => {
		for (let s = 0; s < 40; s++) {
			const p = generateEstimate(s, s % 2 ? '+' : '-', s % 3 ? 10 : 100);
			for (const m of ROUND_MISTAKES) for (const sup of SUPPORTS) expect(round.hint(p, m, sup)).not.toContain(`= ${answerOf(p)}`);
		}
	});

	it('offers a Refuerzo on the number line', () => {
		const r = round.refuerzo!(generateRound(5, 100));
		expect(r?.kind).toBe('explore');
	});
});
