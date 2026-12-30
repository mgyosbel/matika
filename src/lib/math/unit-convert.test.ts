import { describe, expect, it } from 'vitest';
import {
	answerOfConvert,
	diagnoseConvert,
	directionOf,
	factorBetween,
	familyOf,
	generateConvert,
	generateFactor,
	generateMixed,
	isCorrectConvert,
	LADDER_UNITS,
	qty,
	qtySpoken,
	qtyWords,
	UNIT_CONVERT_MISTAKES,
	type FactorChoice,
	type UnitConvertProblem
} from './unit-convert';

describe('unit-convert formatting and metadata', () => {
	it('formats quantities with no-break space, lowercase l, and RAE narrow space from 5 digits on', () => {
		expect(qty(3, 'km')).toBe('3\u00a0km');
		expect(qty(3000, 'm')).toBe('3000\u00a0m');
		expect(qty(12000, 'm')).toBe('12\u202f000\u00a0m');
		expect(qty(2, 'l')).toBe('2\u00a0l');
		expect(qty(500, 'ml')).toBe('500\u00a0ml');
		expect(qty(4, 'kg')).toBe('4\u00a0kg');
		expect(qty(250, 'g')).toBe('250\u00a0g');
	});

	it('uses full Spanish words with singular and plural agreement', () => {
		expect(qtyWords(1, 'km')).toBe('1 kilómetro');
		expect(qtyWords(3, 'km')).toBe('3 kilómetros');
		expect(qtyWords(1, 'm')).toBe('1 metro');
		expect(qtyWords(2, 'm')).toBe('2 metros');
		expect(qtyWords(1, 'cm')).toBe('1 centímetro');
		expect(qtyWords(35, 'cm')).toBe('35 centímetros');
		expect(qtyWords(1, 'mm')).toBe('1 milímetro');
		expect(qtyWords(7, 'mm')).toBe('7 milímetros');
		expect(qtyWords(1, 'kg')).toBe('1 kilogramo');
		expect(qtyWords(4, 'kg')).toBe('4 kilogramos');
		expect(qtyWords(1, 'g')).toBe('1 gramo');
		expect(qtyWords(500, 'g')).toBe('500 gramos');
		expect(qtyWords(1, 'l')).toBe('1 litro');
		expect(qtyWords(2, 'l')).toBe('2 litros');
		expect(qtyWords(1, 'ml')).toBe('1 mililitro');
		expect(qtyWords(250, 'ml')).toBe('250 mililitros');
		expect(qtyWords(12000, 'm')).toBe('12\u202f000 metros');
		expect(qtySpoken(12000, 'm')).toBe('12000 metros');
	});

	it('knows families, ladder order, factors and directions', () => {
		expect(familyOf('km')).toBe('length');
		expect(familyOf('mm')).toBe('length');
		expect(familyOf('kg')).toBe('mass');
		expect(familyOf('g')).toBe('mass');
		expect(familyOf('l')).toBe('capacity');
		expect(familyOf('ml')).toBe('capacity');

		expect(LADDER_UNITS.length).toEqual(['km', 'm', 'cm', 'mm']);
		expect(LADDER_UNITS.mass).toEqual(['kg', 'g']);
		expect(LADDER_UNITS.capacity).toEqual(['l', 'ml']);

		expect(factorBetween('km', 'm')).toBe(1000);
		expect(factorBetween('m', 'km')).toBe(1000);
		expect(factorBetween('m', 'cm')).toBe(100);
		expect(factorBetween('cm', 'm')).toBe(100);
		expect(factorBetween('cm', 'mm')).toBe(10);
		expect(factorBetween('mm', 'cm')).toBe(10);
		expect(factorBetween('m', 'mm')).toBe(1000);
		expect(factorBetween('mm', 'm')).toBe(1000);
		expect(factorBetween('kg', 'g')).toBe(1000);
		expect(factorBetween('g', 'kg')).toBe(1000);
		expect(factorBetween('l', 'ml')).toBe(1000);
		expect(factorBetween('ml', 'l')).toBe(1000);

		expect(directionOf('km', 'm')).toBe('mul');
		expect(directionOf('m', 'km')).toBe('div');
		expect(directionOf('cm', 'm')).toBe('div');
		expect(directionOf('l', 'ml')).toBe('mul');
		expect(directionOf('ml', 'l')).toBe('div');
	});
});

describe('answerOfConvert and isCorrectConvert', () => {
	it('computes exact whole-number answers for convert, mixed and factor problems', () => {
		const p1: UnitConvertProblem = { type: 'convert', value: 3, from: 'km', to: 'm' };
		const p2: UnitConvertProblem = { type: 'convert', value: 500, from: 'cm', to: 'm' };
		const p3: UnitConvertProblem = { type: 'convert', value: 4, from: 'cm', to: 'mm' };
		const p4: UnitConvertProblem = { type: 'convert', value: 2000, from: 'g', to: 'kg' };
		const p5: UnitConvertProblem = { type: 'convert', value: 3000, from: 'ml', to: 'l' };
		const p6: UnitConvertProblem = { type: 'mixed', major: 2, from: 'm', remainder: 35, to: 'cm' };
		const p7: UnitConvertProblem = { type: 'mixed', major: 1, from: 'kg', remainder: 500, to: 'g' };
		const p8: UnitConvertProblem = { type: 'mixed', major: 1, from: 'l', remainder: 250, to: 'ml' };
		const options: FactorChoice[] = [
			{ op: 'mul', factor: 100 },
			{ op: 'mul', factor: 1000 },
			{ op: 'div', factor: 1000 },
			{ op: 'mul', factor: 10 }
		];
		const p9: UnitConvertProblem = { type: 'factor', from: 'km', to: 'm', options };

		expect(answerOfConvert(p1)).toBe(3000);
		expect(answerOfConvert(p2)).toBe(5);
		expect(answerOfConvert(p3)).toBe(40);
		expect(answerOfConvert(p4)).toBe(2);
		expect(answerOfConvert(p5)).toBe(3);
		expect(answerOfConvert(p6)).toBe(235);
		expect(answerOfConvert(p7)).toBe(1500);
		expect(answerOfConvert(p8)).toBe(1250);
		expect(answerOfConvert(p9)).toBe(1);

		expect(isCorrectConvert(p1, 3000)).toBe(true);
		expect(isCorrectConvert(p1, 300)).toBe(false);
		expect(isCorrectConvert(p6, 235)).toBe(true);
		expect(isCorrectConvert(p9, 1)).toBe(true);
		expect(isCorrectConvert(p9, 2)).toBe(false);
	});
});

describe('diagnoseConvert', () => {
	it('prefixes every mistake id with unit-convert:', () => {
		expect(UNIT_CONVERT_MISTAKES).toEqual([
			'unit-convert:wrong-direction',
			'unit-convert:forgot-remainder',
			'unit-convert:missing-zero',
			'unit-convert:wrong-factor',
			'unit-convert:unknown'
		]);
	});

	it('diagnoses wrong-factor on direct conversions', () => {
		expect(diagnoseConvert({ type: 'convert', value: 3, from: 'km', to: 'm' }, 300)).toBe('unit-convert:wrong-factor');
		expect(diagnoseConvert({ type: 'convert', value: 3, from: 'km', to: 'm' }, 30)).toBe('unit-convert:wrong-factor');
		expect(diagnoseConvert({ type: 'convert', value: 2, from: 'm', to: 'cm' }, 20)).toBe('unit-convert:wrong-factor');
		expect(diagnoseConvert({ type: 'convert', value: 2, from: 'm', to: 'cm' }, 2000)).toBe('unit-convert:wrong-factor');
		expect(diagnoseConvert({ type: 'convert', value: 500, from: 'cm', to: 'm' }, 50)).toBe('unit-convert:wrong-factor');
		expect(diagnoseConvert({ type: 'convert', value: 2000, from: 'g', to: 'kg' }, 200)).toBe('unit-convert:wrong-factor');
		expect(diagnoseConvert({ type: 'convert', value: 2000, from: 'g', to: 'kg' }, 20)).toBe('unit-convert:wrong-factor');
	});

	it('diagnoses wrong-direction on direct conversions', () => {
		expect(diagnoseConvert({ type: 'convert', value: 500, from: 'cm', to: 'm' }, 50000)).toBe('unit-convert:wrong-direction');
		expect(diagnoseConvert({ type: 'convert', value: 500, from: 'cm', to: 'm' }, 5000)).toBe('unit-convert:wrong-direction');
		expect(diagnoseConvert({ type: 'convert', value: 2000, from: 'g', to: 'kg' }, 20000)).toBe('unit-convert:wrong-direction');
		expect(diagnoseConvert({ type: 'convert', value: 3000, from: 'm', to: 'km' }, 30000)).toBe('unit-convert:wrong-direction');
		expect(diagnoseConvert({ type: 'convert', value: 40, from: 'cm', to: 'mm' }, 4)).toBe('unit-convert:wrong-direction');
		expect(diagnoseConvert({ type: 'convert', value: 200, from: 'm', to: 'cm' }, 2)).toBe('unit-convert:wrong-direction');
	});

	it('diagnoses forgot-remainder, missing-zero, wrong-factor and unknown on mixed conversions', () => {
		expect(diagnoseConvert({ type: 'mixed', major: 2, from: 'm', remainder: 35, to: 'cm' }, 200)).toBe('unit-convert:forgot-remainder');
		expect(diagnoseConvert({ type: 'mixed', major: 1, from: 'kg', remainder: 500, to: 'g' }, 1000)).toBe('unit-convert:forgot-remainder');
		expect(diagnoseConvert({ type: 'mixed', major: 1, from: 'l', remainder: 250, to: 'ml' }, 1000)).toBe('unit-convert:forgot-remainder');

		expect(diagnoseConvert({ type: 'mixed', major: 2, from: 'm', remainder: 5, to: 'cm' }, 25)).toBe('unit-convert:missing-zero');
		expect(diagnoseConvert({ type: 'mixed', major: 1, from: 'kg', remainder: 50, to: 'g' }, 150)).toBe('unit-convert:missing-zero');
		expect(diagnoseConvert({ type: 'mixed', major: 2, from: 'l', remainder: 5, to: 'ml' }, 205)).toBe('unit-convert:missing-zero');
		expect(diagnoseConvert({ type: 'mixed', major: 2, from: 'l', remainder: 5, to: 'ml' }, 25)).toBe('unit-convert:missing-zero');
		expect(diagnoseConvert({ type: 'mixed', major: 2, from: 'm', remainder: 30, to: 'cm' }, 23)).toBe('unit-convert:missing-zero');
		expect(diagnoseConvert({ type: 'mixed', major: 1, from: 'kg', remainder: 500, to: 'g' }, 150)).toBe('unit-convert:missing-zero');

		expect(diagnoseConvert({ type: 'mixed', major: 2, from: 'm', remainder: 35, to: 'cm' }, 2035)).toBe('unit-convert:wrong-factor');
		expect(diagnoseConvert({ type: 'mixed', major: 2, from: 'm', remainder: 35, to: 'cm' }, 55)).toBe('unit-convert:wrong-factor');
		expect(diagnoseConvert({ type: 'mixed', major: 2, from: 'm', remainder: 35, to: 'cm' }, 17)).toBe('unit-convert:unknown');
	});

	it('diagnoses wrong-direction and wrong-factor on factor choice problems', () => {
		const options: FactorChoice[] = [
			{ op: 'mul', factor: 100 },
			{ op: 'mul', factor: 1000 },
			{ op: 'div', factor: 1000 },
			{ op: 'mul', factor: 10 }
		];
		const p: UnitConvertProblem = { type: 'factor', from: 'km', to: 'm', options };
		expect(diagnoseConvert(p, 0)).toBe('unit-convert:wrong-factor');
		expect(diagnoseConvert(p, 2)).toBe('unit-convert:wrong-direction');
		expect(diagnoseConvert(p, 3)).toBe('unit-convert:wrong-factor');
		expect(diagnoseConvert(p, 99)).toBe('unit-convert:unknown');
	});

	it('returns unknown for unrelated wrong numbers', () => {
		expect(diagnoseConvert({ type: 'convert', value: 3, from: 'km', to: 'm' }, 777)).toBe('unit-convert:unknown');
	});
});

describe('generators', () => {
	it('generates valid whole-number conversions with exact integer answers', () => {
		const pairs = [
			['km', 'm'],
			['m', 'km'],
			['m', 'cm'],
			['cm', 'm'],
			['cm', 'mm'],
			['mm', 'cm'],
			['m', 'mm'],
			['mm', 'm'],
			['kg', 'g'],
			['g', 'kg'],
			['l', 'ml'],
			['ml', 'l']
		] as const;
		for (const [from, to] of pairs) {
			for (let seed = 0; seed < 25; seed++) {
				const p = generateConvert(seed, from, to);
				expect(p.type).toBe('convert');
				expect(p.from).toBe(from);
				expect(p.to).toBe(to);
				const ans = answerOfConvert(p);
				expect(Number.isInteger(ans)).toBe(true);
				expect(ans).toBeGreaterThan(0);
				expect(ans).toBeLessThanOrEqual(20000);
			}
		}
	});

	it('generates valid 5-digit conversions when big is true', () => {
		const p = generateConvert(7, 'km', 'm', true);
		expect(answerOfConvert(p)).toBeGreaterThanOrEqual(10000);
		expect(answerOfConvert(p)).toBeLessThanOrEqual(15000);
	});

	it('generates valid mixed conversions with 0 < remainder < factor', () => {
		const pairs = [
			['km', 'm'],
			['m', 'cm'],
			['cm', 'mm'],
			['kg', 'g'],
			['l', 'ml']
		] as const;
		for (const [from, to] of pairs) {
			const f = factorBetween(from, to);
			for (let seed = 0; seed < 25; seed++) {
				const p = generateMixed(seed, from, to);
				expect(p.major).toBeGreaterThanOrEqual(1);
				expect(p.remainder).toBeGreaterThan(0);
				expect(p.remainder).toBeLessThan(f);
				expect(answerOfConvert(p)).toBe(p.major * f + p.remainder);
			}
		}
	});

	it('can generate mixed conversions with placeholder zeros (small remainder)', () => {
		let sawSmall = false;
		for (let seed = 0; seed < 20; seed++) {
			const p = generateMixed(seed, 'm', 'cm', true);
			if (p.remainder < 10) sawSmall = true;
		}
		expect(sawSmall).toBe(true);
	});

	it('generates factor problems with 4 unique options and exactly one right answer', () => {
		for (let seed = 0; seed < 30; seed++) {
			const p = generateFactor(seed, 'km', 'm');
			expect(p.options).toHaveLength(4);
			const keys = p.options.map((o) => `${o.op}:${o.factor}`);
			expect(new Set(keys).size).toBe(4);
			const rights = p.options.filter((_, i) => isCorrectConvert(p, i));
			expect(rights).toHaveLength(1);
			// Always includes at least one wrong-direction option.
			expect(p.options.some((o) => o.op !== directionOf(p.from, p.to))).toBe(true);
		}
	});
});
