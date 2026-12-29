import { describe, expect, it } from 'vitest';
import {
	answerOfEquivalent,
	areEquivalent,
	diagnoseEquivalent,
	EQUIVALENT_FRACTIONS_MISTAKES,
	gcd,
	isCorrectEquivalent,
	isSimplified,
	missingTermProblem,
	simplify,
	simplifyProblem,
	visualPickProblem,
	type EquivalentFractionProblem
} from './equivalent-fractions';

describe('equivalent-fractions math helpers', () => {
	it('computes gcd', () => {
		expect(gcd(4, 8)).toBe(4);
		expect(gcd(6, 9)).toBe(3);
		expect(gcd(3, 5)).toBe(1);
		expect(gcd(12, 18)).toBe(6);
	});

	it('simplifies fractions to irreducible form', () => {
		expect(simplify({ num: 2, den: 4 })).toEqual({ num: 1, den: 2 });
		expect(simplify({ num: 6, den: 8 })).toEqual({ num: 3, den: 4 });
		expect(simplify({ num: 3, den: 9 })).toEqual({ num: 1, den: 3 });
		expect(simplify({ num: 3, den: 5 })).toEqual({ num: 3, den: 5 });
	});

	it('checks isSimplified', () => {
		expect(isSimplified({ num: 1, den: 2 })).toBe(true);
		expect(isSimplified({ num: 3, den: 4 })).toBe(true);
		expect(isSimplified({ num: 2, den: 4 })).toBe(false);
		expect(isSimplified({ num: 6, den: 9 })).toBe(false);
	});

	it('checks equivalence by cross-product', () => {
		expect(areEquivalent({ num: 1, den: 2 }, { num: 2, den: 4 })).toBe(true);
		expect(areEquivalent({ num: 1, den: 2 }, { num: 3, den: 6 })).toBe(true);
		expect(areEquivalent({ num: 2, den: 3 }, { num: 4, den: 6 })).toBe(true);
		expect(areEquivalent({ num: 1, den: 2 }, { num: 2, den: 3 })).toBe(false);
		expect(areEquivalent({ num: 3, den: 4 }, { num: 6, den: 9 })).toBe(false);
	});

	it('exports prefixed unique mistake ids', () => {
		expect(EQUIVALENT_FRACTIONS_MISTAKES).toEqual([
			'equivalent-fractions:added-instead',
			'equivalent-fractions:only-one-term',
			'equivalent-fractions:not-simplified',
			'equivalent-fractions:unknown'
		]);
	});
});

describe('visual-pick problems', () => {
	const p: EquivalentFractionProblem = {
		type: 'visual-pick',
		target: { num: 1, den: 2 },
		options: [
			{ num: 2, den: 3 }, // added 1 to top & bottom
			{ num: 2, den: 4 }, // right!
			{ num: 2, den: 2 } // only top changed
		],
		right: 1
	};

	it('grades the right option index', () => {
		expect(answerOfEquivalent(p)).toBe(1);
		expect(isCorrectEquivalent(p, 1)).toBe(true);
		expect(isCorrectEquivalent(p, 0)).toBe(false);
	});

	it('diagnoses added-instead and only-one-term', () => {
		expect(diagnoseEquivalent(p, 0)).toBe('equivalent-fractions:added-instead');
		expect(diagnoseEquivalent(p, 2)).toBe('equivalent-fractions:only-one-term');
		expect(diagnoseEquivalent(p, 99)).toBe('equivalent-fractions:unknown');
	});

	it('generates valid visual-pick problems deterministically and diagnoses distractors', () => {
		for (let s = 1; s <= 40; s++) {
			const gen = visualPickProblem(s);
			expect(gen.type).toBe('visual-pick');
			expect(gen.options).toHaveLength(3);
			expect(areEquivalent(gen.target, gen.options[gen.right])).toBe(true);
			const mistakes = gen.options
				.filter((_, i) => i !== gen.right)
				.map((_, idx) => {
					const i = gen.options.findIndex((o, k) => k !== gen.right && k >= idx && o);
					return i;
				});
			expect(mistakes).toHaveLength(2);
			const wrongMistakes = gen.options
				.map((o, i) => (i === gen.right ? null : diagnoseEquivalent(gen, i)))
				.filter((m) => m !== null)
				.sort();
			expect(wrongMistakes).toEqual([
				'equivalent-fractions:added-instead',
				'equivalent-fractions:only-one-term'
			]);
		}
	});
});

describe('missing-term problems', () => {
	const mulNum: EquivalentFractionProblem = {
		type: 'missing-term',
		base: { num: 1, den: 2 },
		op: 'mul',
		factor: 3,
		missing: 'num',
		target: { num: 3, den: 6 }
	};

	it('grades missing numerator when multiplying', () => {
		expect(answerOfEquivalent(mulNum)).toBe(3);
		expect(isCorrectEquivalent(mulNum, 3)).toBe(true);
		expect(isCorrectEquivalent(mulNum, 5)).toBe(false);
	});

	it('diagnoses added-instead when learner adds the difference (6-2=4 → 1+4=5)', () => {
		expect(diagnoseEquivalent(mulNum, 5)).toBe('equivalent-fractions:added-instead');
	});

	it('diagnoses only-one-term when learner copies the base numerator', () => {
		expect(diagnoseEquivalent(mulNum, 1)).toBe('equivalent-fractions:only-one-term');
	});

	const divDen: EquivalentFractionProblem = {
		type: 'missing-term',
		base: { num: 6, den: 8 },
		op: 'div',
		factor: 2,
		missing: 'den',
		target: { num: 3, den: 4 }
	};

	it('grades missing denominator when dividing', () => {
		expect(answerOfEquivalent(divDen)).toBe(4);
		expect(isCorrectEquivalent(divDen, 4)).toBe(true);
	});

	it('diagnoses added-instead on division (6-3=3 → 8-3=5)', () => {
		expect(diagnoseEquivalent(divDen, 5)).toBe('equivalent-fractions:added-instead');
	});

	it('diagnoses only-one-term on division (copies 8)', () => {
		expect(diagnoseEquivalent(divDen, 8)).toBe('equivalent-fractions:only-one-term');
	});

	it('generates valid missing-term problems for both ops', () => {
		const m = missingTermProblem(7, { op: 'mul', missing: 'den' });
		expect(m.op).toBe('mul');
		expect(m.missing).toBe('den');
		expect(areEquivalent(m.base, m.target)).toBe(true);
		expect(m.base.den * m.factor).toBe(m.target.den);

		const d = missingTermProblem(11, { op: 'div', missing: 'num' });
		expect(d.op).toBe('div');
		expect(d.missing).toBe('num');
		expect(areEquivalent(d.base, d.target)).toBe(true);
		expect(d.base.num / d.factor).toBe(d.target.num);
	});
});

describe('simplify problems', () => {
	const p: EquivalentFractionProblem = {
		type: 'simplify',
		fraction: { num: 4, den: 8 }
	};

	it('accepts only the irreducible equivalent fraction', () => {
		expect(answerOfEquivalent(p)).toEqual({ num: 1, den: 2 });
		expect(isCorrectEquivalent(p, { num: 1, den: 2 })).toBe(true);
		expect(isCorrectEquivalent(p, { num: 2, den: 4 })).toBe(false);
		expect(isCorrectEquivalent(p, { num: 3, den: 7 })).toBe(false);
	});

	it('diagnoses not-simplified when equivalent but not irreducible', () => {
		expect(diagnoseEquivalent(p, { num: 2, den: 4 })).toBe('equivalent-fractions:not-simplified');
	});

	it('diagnoses only-one-term when only numerator or denominator was divided', () => {
		expect(diagnoseEquivalent(p, { num: 2, den: 8 })).toBe('equivalent-fractions:only-one-term');
		expect(diagnoseEquivalent(p, { num: 4, den: 4 })).toBe('equivalent-fractions:only-one-term');
	});

	it('generates reducible fractions', () => {
		const gen = simplifyProblem(19);
		expect(isSimplified(gen.fraction)).toBe(false);
		expect(gcd(gen.fraction.num, gen.fraction.den)).toBeGreaterThan(1);
	});
});
