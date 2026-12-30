import { describe, expect, it } from 'vitest';
import {
	answerOf,
	decodeFraction,
	diagnoseProbability,
	encodeFraction,
	favorableOf,
	formatFraction,
	generateCompare,
	generateFraction,
	generateWord,
	PROBABILITY_MISTAKES,
	totalOf,
	type ProbabilityProblem
} from './probability';

describe('probability math', () => {
	it('encodes and decodes fractions uniquely', () => {
		for (const num of [0, 1, 2, 3, 5]) {
			for (const den of [2, 4, 6, 8, 10]) {
				const enc = encodeFraction(num, den);
				expect(decodeFraction(enc)).toEqual({ num, den });
			}
		}
		expect(formatFraction({ num: 3, den: 8 })).toBe('3/8');
	});

	it('computes total and favorable outcomes for bag, spinner, and die', () => {
		const bag = { kind: 'bag' as const, counts: { roja: 3, azul: 2, verde: 1, amarilla: 0 } };
		expect(totalOf(bag)).toBe(6);
		expect(favorableOf(bag, 'roja')).toBe(3);
		expect(favorableOf(bag, 'amarilla')).toBe(0);

		const die = { kind: 'die' as const, sides: 6, target: 'par' as const };
		expect(totalOf(die)).toBe(6);
		expect(favorableOf(die, 'die')).toBe(3);

		const dieGt = { kind: 'die' as const, sides: 6, target: 'mayor' as const, threshold: 4 };
		expect(favorableOf(dieGt, 'die')).toBe(2);
	});

	it('generates compare problems with equal and unequal likelihoods', () => {
		const eq = generateCompare(1, 'spinner', true);
		expect(eq.type).toBe('compare');
		expect(answerOf(eq)).toBe(2);

		const neq = generateCompare(2, 'bag', false);
		expect(neq.type).toBe('compare');
		expect([0, 1]).toContain(answerOf(neq));
	});

	it('generates fraction problems with correct answer inside options', () => {
		for (const kind of ['bag', 'spinner', 'die'] as const) {
			const p = generateFraction(10 + kind.length, kind);
			expect(p.type).toBe('fraction');
			expect(p.options).toHaveLength(4);
			const ans = answerOf(p);
			expect(p.options.map((o) => encodeFraction(o.num, o.den))).toContain(ans);
			// No duplicate options
			const keys = new Set(p.options.map((o) => `${o.num}/${o.den}`));
			expect(keys.size).toBe(4);
		}
	});

	it('generates word problems for both compare and fraction', () => {
		const wc = generateWord(5, 'compare');
		expect(wc.type).toBe('word');
		expect(wc.story.length).toBeGreaterThan(10);

		const wf = generateWord(6, 'fraction');
		expect(wf.type).toBe('word');
		expect(wf.ask).toBe('fraction');
		if (wf.ask === 'fraction') {
			expect(wf.options.map((o) => encodeFraction(o.num, o.den))).toContain(answerOf(wf));
		}
	});

	it('diagnoses probability mistakes accurately', () => {
		const validIds = new Set<string>(PROBABILITY_MISTAKES);

		const cmp: ProbabilityProblem = {
			type: 'compare',
			source: { kind: 'bag', counts: { roja: 5, azul: 2, verde: 0, amarilla: 0 } },
			first: 'roja',
			second: 'azul'
		};
		expect(diagnoseProbability(cmp, 1)).toBe('probability:wrong-compare');
		expect(diagnoseProbability(cmp, 2)).toBe('probability:wrong-equal');

		const eq: ProbabilityProblem = {
			type: 'compare',
			source: { kind: 'spinner', counts: { roja: 3, azul: 3, verde: 0, amarilla: 0 } },
			first: 'roja',
			second: 'azul'
		};
		expect(diagnoseProbability(eq, 0)).toBe('probability:missed-equal');

		const frac: ProbabilityProblem = {
			type: 'fraction',
			source: { kind: 'bag', counts: { roja: 3, azul: 5, verde: 0, amarilla: 0 } },
			target: 'roja',
			options: [
				{ num: 3, den: 8 },
				{ num: 5, den: 8 },
				{ num: 8, den: 3 },
				{ num: 3, den: 5 }
			]
		};
		expect(diagnoseProbability(frac, encodeFraction(5, 8))).toBe('probability:complement');
		expect(diagnoseProbability(frac, encodeFraction(8, 3))).toBe('probability:flipped-fraction');
		expect(diagnoseProbability(frac, encodeFraction(3, 5))).toBe('probability:wrong-total');
		expect(validIds.has('probability:complement')).toBe(true);
	});
});
