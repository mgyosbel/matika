import { describe, expect, it } from 'vitest';
import {
	MULTIPLY_MISTAKES,
	answerOfMultiply,
	diagnoseMultiply,
	gcd,
	generateMultiply,
	isCorrectMultiply,
	multiplyKey,
	multiplySpoken,
	reduceFraction,
	type MultiplyFractionProblem,
	type MultiplyWholeProblem
} from './fraction-multiply';

describe('gcd & reduceFraction', () => {
	it('computes gcd', () => {
		expect(gcd(6, 4)).toBe(2);
		expect(gcd(12, 18)).toBe(6);
		expect(gcd(3, 5)).toBe(1);
		expect(gcd(0, 7)).toBe(7);
	});

	it('reduces fractions to lowest terms', () => {
		expect(reduceFraction(6, 8)).toEqual({ num: 3, den: 4 });
		expect(reduceFraction(4, 12)).toEqual({ num: 1, den: 3 });
		expect(reduceFraction(5, 7)).toEqual({ num: 5, den: 7 });
	});
});

describe('answerOfMultiply & isCorrectMultiply', () => {
	const wholeP: MultiplyWholeProblem = {
		type: 'whole',
		whole: 3,
		num: 2,
		den: 5,
		simplify: false,
		story: null
	};

	const wholeSimp: MultiplyWholeProblem = {
		type: 'whole',
		whole: 2,
		num: 1,
		den: 4,
		simplify: true,
		story: null
	};

	const fracP: MultiplyFractionProblem = {
		type: 'fraction',
		a: 2,
		b: 3,
		c: 3,
		d: 4,
		simplify: true,
		story: null
	};

	it('multiplies whole by fraction', () => {
		expect(answerOfMultiply(wholeP)).toEqual({ num: 6, den: 5 });
		expect(isCorrectMultiply(wholeP, { num: 6, den: 5 })).toBe(true);
		expect(isCorrectMultiply(wholeP, { num: 6, den: 15 })).toBe(false);
	});

	it('simplifies when simplify is true', () => {
		expect(answerOfMultiply(wholeSimp)).toEqual({ num: 1, den: 2 });
		expect(isCorrectMultiply(wholeSimp, { num: 1, den: 2 })).toBe(true);
		expect(isCorrectMultiply(wholeSimp, { num: 2, den: 4 })).toBe(false);

		expect(answerOfMultiply(fracP)).toEqual({ num: 1, den: 2 });
		expect(isCorrectMultiply(fracP, { num: 1, den: 2 })).toBe(true);
		expect(isCorrectMultiply(fracP, { num: 6, den: 12 })).toBe(false);
	});
});

describe('diagnoseMultiply', () => {
	const wholeP: MultiplyWholeProblem = {
		type: 'whole',
		whole: 3,
		num: 2,
		den: 5,
		simplify: false,
		story: null
	};

	const fracSameDen: MultiplyFractionProblem = {
		type: 'fraction',
		a: 2,
		b: 5,
		c: 3,
		d: 5,
		simplify: false,
		story: null
	};

	const fracSimp: MultiplyFractionProblem = {
		type: 'fraction',
		a: 2,
		b: 3,
		c: 3,
		d: 4,
		simplify: true,
		story: null
	};

	it('detects multiplying both numerator and denominator by whole', () => {
		expect(diagnoseMultiply(wholeP, { num: 6, den: 15 })).toBe('fraction-multiply:multiplied-whole-both');
	});

	it('detects keeping denominator for fraction × fraction with equal denominators', () => {
		expect(diagnoseMultiply(fracSameDen, { num: 6, den: 5 })).toBe('fraction-multiply:kept-denominator');
	});

	it('detects adding instead of multiplying', () => {
		expect(diagnoseMultiply(fracSameDen, { num: 5, den: 5 })).toBe('fraction-multiply:added-instead');
		expect(diagnoseMultiply(wholeP, { num: 5, den: 5 })).toBe('fraction-multiply:added-instead');
	});

	it('detects unsimplified equivalent answer', () => {
		expect(diagnoseMultiply(fracSimp, { num: 6, den: 12 })).toBe('fraction-multiply:not-simplified');
	});

	it('detects wrong numerator or denominator', () => {
		expect(diagnoseMultiply(wholeP, { num: 7, den: 5 })).toBe('fraction-multiply:wrong-numerator');
		expect(diagnoseMultiply(wholeP, { num: 6, den: 4 })).toBe('fraction-multiply:wrong-denominator');
	});

	it('returns unknown for unrelated mistakes', () => {
		expect(diagnoseMultiply(wholeP, { num: 9, den: 9 })).toBe('fraction-multiply:unknown');
	});

	it('prefixes every mistake id with fraction-multiply:', () => {
		for (const id of MULTIPLY_MISTAKES) {
			expect(id.startsWith('fraction-multiply:')).toBe(true);
		}
	});
});

describe('generateMultiply', () => {
	it('generates deterministic whole-number problems', () => {
		const p1 = generateMultiply(42, { type: 'whole' });
		const p2 = generateMultiply(42, { type: 'whole' });
		expect(p1).toEqual(p2);
		expect(p1.type).toBe('whole');
		expect(multiplyKey(p1)).toBe(multiplyKey(p2));
		expect(multiplySpoken(p1).length).toBeGreaterThan(5);
	});

	it('generates fraction × fraction problems that need simplification when requested', () => {
		for (let i = 0; i < 20; i++) {
			const p = generateMultiply(100 + i, { type: 'fraction', simplify: true });
			expect(p.type).toBe('fraction');
			if (p.type === 'fraction') {
				expect(gcd(p.a * p.c, p.b * p.d)).toBeGreaterThan(1);
			}
		}
	});

	it('generates word problems with story metadata', () => {
		const p = generateMultiply(77, { type: 'whole', word: true });
		expect(p.story).not.toBeNull();
		expect(p.story?.prompt.length).toBeGreaterThan(5);
		expect(p.story?.ask.length).toBeGreaterThan(5);
	});
});
