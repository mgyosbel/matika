import { describe, expect, it } from 'vitest';
import {
	answerOfFraction,
	denominatorName,
	diagnoseFraction,
	FRACTION_DENS,
	FRACTION_MISTAKES,
	FRACTION_SHAPES,
	fractionWords,
	generateBuild,
	generatePick,
	generateRead,
	generateTerm,
	generateWrite,
	isCorrectFraction,
	splitFractionShape
} from './fractions';

describe('fraction reading (Spain notation)', () => {
	it('reads denominators 2–10 in singular and plural', () => {
		expect(denominatorName(2, false)).toBe('medio');
		expect(denominatorName(2, true)).toBe('medios');
		expect(denominatorName(3, false)).toBe('tercio');
		expect(denominatorName(4, true)).toBe('cuartos');
		expect(denominatorName(5, true)).toBe('quintos');
		expect(denominatorName(6, true)).toBe('sextos');
		expect(denominatorName(7, true)).toBe('séptimos');
		expect(denominatorName(8, false)).toBe('octavo');
		expect(denominatorName(9, true)).toBe('novenos');
		expect(denominatorName(10, true)).toBe('décimos');
	});

	it('reads proper fractions 1/d to d/d in Spain Spanish', () => {
		expect(fractionWords(1, 2)).toBe('un medio');
		expect(fractionWords(2, 2)).toBe('dos medios');
		expect(fractionWords(3, 4)).toBe('tres cuartos');
		expect(fractionWords(2, 5)).toBe('dos quintos');
		expect(fractionWords(1, 8)).toBe('un octavo');
		expect(fractionWords(5, 10)).toBe('cinco décimos');
		expect(fractionWords(10, 10)).toBe('diez décimos');
		expect(fractionWords(4, 9)).toBe('cuatro novenos');
		expect(fractionWords(3, 7)).toBe('tres séptimos');
		expect(fractionWords(5, 6)).toBe('cinco sextos');
	});

	it('handles inverted fractions (den > 10? no, swapped proper like 4/3)', () => {
		expect(fractionWords(4, 3)).toBe('cuatro tercios');
		expect(fractionWords(5, 2)).toBe('cinco medios');
	});
});

describe('splitFractionShape', () => {
	it('produces equal-area pieces for denominators 2–10 across circles, rectangles and bars', () => {
		for (const shape of FRACTION_SHAPES) {
			for (const den of FRACTION_DENS) {
				const split = splitFractionShape(shape, den, true, 0);
				expect(split.pieces).toHaveLength(den);
				const avg = split.areas.reduce((a, b) => a + b, 0) / den;
				for (const area of split.areas) {
					expect(Math.abs(area - avg) / avg).toBeLessThan(0.03);
				}
			}
		}
	});

	it('produces clearly unequal-area pieces when equal is false', () => {
		for (const shape of FRACTION_SHAPES) {
			for (const den of FRACTION_DENS) {
				const split = splitFractionShape(shape, den, false, 0);
				expect(split.pieces).toHaveLength(den);
				const min = Math.min(...split.areas);
				const max = Math.max(...split.areas);
				expect(max / min).toBeGreaterThan(1.55);
			}
		}
	});
});

describe('grading and Diagnosed mistakes', () => {
	it('uses unique fractions:-prefixed mistake ids', () => {
		expect(FRACTION_MISTAKES).toEqual([
			'fractions:swapped-terms',
			'fractions:counted-unshaded',
			'fractions:wrong-denominator',
			'fractions:unequal-parts',
			'fractions:unknown'
		]);
		expect(new Set(FRACTION_MISTAKES).size).toBe(FRACTION_MISTAKES.length);
	});

	it('diagnoses write mistakes in precedence order', () => {
		const p = { type: 'write' as const, repr: 'circle' as const, num: 3, den: 4, variant: 0 };
		expect(isCorrectFraction(p, { num: 3, den: 4 })).toBe(true);
		expect(isCorrectFraction(p, { num: 4, den: 3 })).toBe(false);
		expect(diagnoseFraction(p, { num: 4, den: 3 })).toBe('fractions:swapped-terms');
		expect(diagnoseFraction(p, { num: 1, den: 4 })).toBe('fractions:counted-unshaded');
		expect(diagnoseFraction(p, { num: 3, den: 1 })).toBe('fractions:counted-unshaded');
		expect(diagnoseFraction(p, { num: 3, den: 5 })).toBe('fractions:wrong-denominator');
		expect(diagnoseFraction(p, { num: 2, den: 4 })).toBe('fractions:unknown');
	});

	it('diagnoses term mistakes', () => {
		const pNum = { type: 'term' as const, ask: 'numerador' as const, num: 2, den: 5 };
		expect(answerOfFraction(pNum)).toBe(2);
		expect(diagnoseFraction(pNum, 5)).toBe('fractions:swapped-terms');
		expect(diagnoseFraction(pNum, 3)).toBe('fractions:unknown');

		const pDen = { type: 'term' as const, ask: 'denominador' as const, num: 3, den: 8 };
		expect(answerOfFraction(pDen)).toBe(8);
		expect(diagnoseFraction(pDen, 3)).toBe('fractions:swapped-terms');
	});

	it('diagnoses build mistakes (including shading unshaded count)', () => {
		const p = { type: 'build' as const, repr: 'bar' as const, num: 3, den: 8, item: 'manzana' as const, showWords: false };
		expect(isCorrectFraction(p, 3)).toBe(true);
		expect(diagnoseFraction(p, 5)).toBe('fractions:counted-unshaded');
		expect(diagnoseFraction(p, 2)).toBe('fractions:unknown');
	});

	it('diagnoses pick mistakes (unequal parts, unshaded, wrong denominator)', () => {
		const p = {
			type: 'pick' as const,
			num: 2,
			den: 5,
			showWords: false,
			choices: [
				{ shape: 'bar' as const, num: 2, den: 5, equal: true, variant: 0 },
				{ shape: 'bar' as const, num: 2, den: 5, equal: false, variant: 0 },
				{ shape: 'bar' as const, num: 3, den: 5, equal: true, variant: 0 }
			],
			correct: 0
		};
		expect(isCorrectFraction(p, 0)).toBe(true);
		expect(diagnoseFraction(p, 1)).toBe('fractions:unequal-parts');
		expect(diagnoseFraction(p, 2)).toBe('fractions:counted-unshaded');
		expect(diagnoseFraction(p, 99)).toBe('fractions:unknown');
		expect(diagnoseFraction(p, -1)).toBe('fractions:unknown');

		const p2 = {
			...p,
			choices: [p.choices[0], p.choices[1], { shape: 'bar' as const, num: 2, den: 6, equal: true, variant: 0 }]
		};
		expect(diagnoseFraction(p2, 2)).toBe('fractions:wrong-denominator');
	});

	it('diagnoses read mistakes accurately', () => {
		const p = {
			type: 'read' as const,
			direction: 'to-words' as const,
			num: 3,
			den: 4,
			options: [
				{ num: 3, den: 4 },
				{ num: 4, den: 3 },
				{ num: 1, den: 4 }
			],
			correct: 0
		};
		expect(isCorrectFraction(p, 0)).toBe(true);
		expect(diagnoseFraction(p, 1)).toBe('fractions:swapped-terms');
		expect(diagnoseFraction(p, 2)).toBe('fractions:counted-unshaded');
	});
});

describe('generators', () => {
	it('generates valid, deterministic problems with unique options and one right answer', () => {
		for (let seed = 0; seed < 30; seed++) {
			const term = generateTerm(seed);
			expect(term.den).toBeGreaterThanOrEqual(2);
			expect(term.den).toBeLessThanOrEqual(10);
			expect(term.num).toBeGreaterThanOrEqual(1);
			expect(term.num).toBeLessThan(term.den); // distinct so swapping is testable

			const read = generateRead(seed);
			expect(read.options).toHaveLength(3);
			expect(new Set(read.options.map((o) => `${o.num}/${o.den}`)).size).toBe(3);
			expect(read.options[read.correct]).toEqual({ num: read.num, den: read.den });
			expect(generateRead(seed)).toEqual(read);

			const write = generateWrite(seed);
			expect(write.den).toBeGreaterThanOrEqual(2);
			expect(write.den).toBeLessThanOrEqual(10);
			expect(write.num).toBeGreaterThanOrEqual(1);
			expect(write.num).toBeLessThanOrEqual(write.den);

			const build = generateBuild(seed);
			expect(build.den).toBeGreaterThanOrEqual(2);
			expect(build.den).toBeLessThanOrEqual(10);
			expect(build.num).toBeGreaterThanOrEqual(1);
			expect(build.num).toBeLessThanOrEqual(build.den);

			const pickP = generatePick(seed);
			expect(pickP.choices).toHaveLength(3);
			expect(pickP.choices[pickP.correct].equal).toBe(true);
			expect(pickP.choices[pickP.correct].num).toBe(pickP.num);
			expect(pickP.choices[pickP.correct].den).toBe(pickP.den);
			expect(pickP.choices.filter((c) => !c.equal)).toHaveLength(1);
		}
	});
});
