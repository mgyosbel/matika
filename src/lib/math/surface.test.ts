import { describe, expect, it } from 'vitest';
import {
	answerOfSurface,
	diagnoseSurface,
	directionOf,
	factorBetween,
	formatFactor,
	generateSurfaceConvert,
	generateSurfaceFactor,
	generateSurfaceWord,
	isCorrectSurface,
	qty,
	qtySpoken,
	qtyWords,
	SURFACE_MISTAKES,
	SURFACE_UNITS,
	type SurfaceProblem
} from './surface';

describe('surface math helpers', () => {
	it('computes exact integer factors between area units', () => {
		expect(factorBetween('m2', 'cm2')).toBe(10_000);
		expect(factorBetween('cm2', 'm2')).toBe(10_000);
		expect(factorBetween('ha', 'm2')).toBe(10_000);
		expect(factorBetween('km2', 'ha')).toBe(100);
		expect(factorBetween('km2', 'm2')).toBe(1_000_000);
	});

	it('throws on identical units', () => {
		expect(() => factorBetween('m2', 'm2')).toThrow();
	});

	it('computes conversion direction correctly', () => {
		expect(directionOf('m2', 'cm2')).toBe('mul');
		expect(directionOf('cm2', 'm2')).toBe('div');
		expect(directionOf('ha', 'm2')).toBe('mul');
		expect(directionOf('km2', 'ha')).toBe('mul');
		expect(directionOf('m2', 'ha')).toBe('div');
	});

	it('formats quantities with real superscript ² and Spain spacing', () => {
		expect(qty(3, 'm2')).toBe('3\u00a0m²');
		expect(qty(10_000, 'm2')).toBe('10\u202f000\u00a0m²');
		expect(qty(5, 'ha')).toBe('5\u00a0ha');
		expect(qty(2, 'km2')).toBe('2\u00a0km²');
		expect(qty(25, 'cm2')).toBe('25\u00a0cm²');
	});

	it('formats full Spanish words for UI and spoken TTS', () => {
		expect(qtyWords(1, 'm2')).toBe('1 metro cuadrado');
		expect(qtyWords(4, 'm2')).toBe('4 metros cuadrados');
		expect(qtyWords(1, 'ha')).toBe('1 hectárea');
		expect(qtyWords(3, 'ha')).toBe('3 hectáreas');
		expect(qtySpoken(10_000, 'm2')).toBe('10000 metros cuadrados');
		expect(qtySpoken(1, 'km2')).toBe('1 kilómetro cuadrado');
	});

	it('formats factor choices with colon (never ÷)', () => {
		expect(formatFactor({ op: 'mul', factor: 10_000 })).toBe('×\u00a010\u202f000');
		expect(formatFactor({ op: 'div', factor: 100 })).toBe(':\u00a0100');
	});

	it('answers convert, word, and factor problems accurately', () => {
		const p1: SurfaceProblem = { type: 'convert', value: 3, from: 'm2', to: 'cm2' };
		expect(answerOfSurface(p1)).toBe(30_000);
		expect(isCorrectSurface(p1, 30_000)).toBe(true);
		expect(isCorrectSurface(p1, 300)).toBe(false);

		const p2: SurfaceProblem = { type: 'convert', value: 50_000, from: 'm2', to: 'ha' };
		expect(answerOfSurface(p2)).toBe(5);

		const p3: SurfaceProblem = { type: 'word', value: 2, from: 'km2', to: 'ha', context: 'parque' };
		expect(answerOfSurface(p3)).toBe(200);

		const p4: SurfaceProblem = {
			type: 'factor',
			from: 'm2',
			to: 'cm2',
			options: [
				{ op: 'mul', factor: 100 },
				{ op: 'mul', factor: 10_000 },
				{ op: 'div', factor: 100 },
				{ op: 'div', factor: 10_000 }
			]
		};
		expect(answerOfSurface(p4)).toBe(1);
	});

	it('diagnoses common area conversion mistakes', () => {
		expect(SURFACE_MISTAKES).toContain('surface:linear-factor');
		expect(SURFACE_MISTAKES).toContain('surface:wrong-direction');
		expect(SURFACE_MISTAKES).toContain('surface:wrong-factor');
		expect(SURFACE_MISTAKES).toContain('surface:unknown');

		const pMul: SurfaceProblem = { type: 'convert', value: 3, from: 'm2', to: 'cm2' };
		expect(diagnoseSurface(pMul, 300)).toBe('surface:linear-factor');
		expect(diagnoseSurface(pMul, 3000)).toBe('surface:wrong-factor');
		expect(diagnoseSurface(pMul, 999)).toBe('surface:unknown');

		const pDiv: SurfaceProblem = { type: 'convert', value: 40_000, from: 'm2', to: 'ha' };
		expect(diagnoseSurface(pDiv, 400_000_000)).toBe('surface:wrong-direction');
		expect(diagnoseSurface(pDiv, 400)).toBe('surface:linear-factor');
		expect(diagnoseSurface(pDiv, 40)).toBe('surface:wrong-factor');

		const pFactor: SurfaceProblem = {
			type: 'factor',
			from: 'm2',
			to: 'cm2',
			options: [
				{ op: 'mul', factor: 100 },
				{ op: 'mul', factor: 10_000 },
				{ op: 'div', factor: 10_000 }
			]
		};
		expect(diagnoseSurface(pFactor, 0)).toBe('surface:linear-factor');
		expect(diagnoseSurface(pFactor, 2)).toBe('surface:wrong-direction');
	});

	it('generates deterministic valid problems', () => {
		const a = generateSurfaceConvert(42, 'm2', 'cm2');
		const b = generateSurfaceConvert(42, 'm2', 'cm2');
		expect(a).toEqual(b);
		expect(Number.isInteger(answerOfSurface(a))).toBe(true);
		expect(SURFACE_UNITS).toEqual(['km2', 'ha', 'm2', 'cm2']);

		const f = generateSurfaceFactor(7, 'km2', 'ha');
		expect(f.options.length).toBeGreaterThanOrEqual(3);
		expect(answerOfSurface(f)).toBeGreaterThanOrEqual(0);

		const w = generateSurfaceWord(99, 'ha', 'm2');
		expect(Number.isInteger(answerOfSurface(w))).toBe(true);
	});
});
