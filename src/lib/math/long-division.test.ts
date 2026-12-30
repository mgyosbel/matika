import { describe, expect, it } from 'vitest';
import {
	diagnoseLongDiv,
	formatPrueba,
	generateX10Easy,
	generateX10General,
	generateX10Mult10,
	generateX10Story,
	generateX10ZeroQuotient,
	generateX9Exact2,
	generateX9Exact3,
	generateX9Remainder,
	generateX9Story,
	generateX9ZeroQuotient,
	parseLongDivAnswer,
	solveGalera
} from './long-division';

describe('solveGalera', () => {
	it('solves 84 : 4 with 1-digit initial take and exact remainder', () => {
		const plan = solveGalera(84, 4);
		expect(plan.initialTake).toBe(1);
		expect(plan.quotient).toBe(21);
		expect(plan.remainder).toBe(0);
		expect(plan.steps).toHaveLength(2);
		expect(plan.steps[0]).toMatchObject({
			kind: 'subtract',
			partialDividend: 8,
			quotientDigit: 2,
			product: 8,
			remainder: 0,
			broughtDown: 4,
			broughtDownCol: 1
		});
		expect(plan.steps[1]).toMatchObject({
			kind: 'subtract',
			partialDividend: 4,
			quotientDigit: 1,
			product: 4,
			remainder: 0,
			broughtDown: null,
			broughtDownCol: null
		});
	});

	it('solves 144 : 4 with grouping arc (initialTake = 2)', () => {
		const plan = solveGalera(144, 4);
		expect(plan.initialTake).toBe(2);
		expect(plan.quotient).toBe(36);
		expect(plan.remainder).toBe(0);
		expect(plan.steps).toHaveLength(2);
		expect(plan.steps[0]).toMatchObject({
			kind: 'subtract',
			partialDividend: 14,
			quotientDigit: 3,
			product: 12,
			remainder: 2,
			broughtDown: 4,
			broughtDownCol: 2
		});
		expect(plan.steps[1]).toMatchObject({
			kind: 'subtract',
			partialDividend: 24,
			quotientDigit: 6,
			product: 24,
			remainder: 0
		});
	});

	it('handles cero al cociente in the middle without a − 0 row (618 : 3)', () => {
		const plan = solveGalera(618, 3);
		expect(plan.quotient).toBe(206);
		expect(plan.remainder).toBe(0);
		expect(plan.steps).toHaveLength(3);
		expect(plan.steps[1]).toMatchObject({
			kind: 'zero',
			partialDividend: 1,
			quotientDigit: 0,
			product: 0,
			remainder: 1,
			broughtDown: 8,
			broughtDownCol: 2
		});
	});

	it('handles cero al cociente at the end (250 : 5)', () => {
		const plan = solveGalera(250, 5);
		expect(plan.initialTake).toBe(2);
		expect(plan.quotient).toBe(50);
		expect(plan.remainder).toBe(0);
		expect(plan.steps).toHaveLength(2);
		expect(plan.steps[1]).toMatchObject({
			kind: 'zero',
			partialDividend: 0,
			quotientDigit: 0,
			product: 0,
			remainder: 0,
			broughtDown: null,
			broughtDownCol: null
		});
	});

	it('handles nonzero remainder (615 : 6 = 102 y sobran 3)', () => {
		const plan = solveGalera(615, 6);
		expect(plan.quotient).toBe(102);
		expect(plan.remainder).toBe(3);
		expect(plan.quotient * plan.divisor + plan.remainder).toBe(plan.dividend);
	});

	it('works for two-digit divisors (X10 reuse: 432 : 12 = 36)', () => {
		const plan = solveGalera(432, 12);
		expect(plan.initialTake).toBe(2);
		expect(plan.quotient).toBe(36);
		expect(plan.remainder).toBe(0);
		expect(plan.steps).toHaveLength(2);
	});
});

describe('formatPrueba', () => {
	it('always shows cociente × divisor + resto = dividendo', () => {
		expect(formatPrueba(21, 4, 0, 84)).toBe('21\u00a0×\u00a04\u00a0+\u00a00\u00a0=\u00a084');
		expect(formatPrueba(102, 6, 3, 615)).toBe('102\u00a0×\u00a06\u00a0+\u00a03\u00a0=\u00a0615');
	});
});

describe('parseLongDivAnswer', () => {
	it('parses JSON answer strings', () => {
		expect(parseLongDivAnswer('{"q":21,"r":0}')).toEqual({ q: 21, r: 0 });
		expect(parseLongDivAnswer('{"q":102,"r":3}')).toEqual({ q: 102, r: 3 });
		expect(parseLongDivAnswer('not-json')).toBeNull();
	});
});

describe('diagnoseLongDiv', () => {
	it('detects forgotten-zero (618 : 3 -> 26)', () => {
		expect(diagnoseLongDiv({ type: 'galera', dividend: 618, divisor: 3 }, { q: 26, r: 0 })).toBe(
			'long-division:forgotten-zero'
		);
	});

	it('detects forgotten-bring-down (84 : 4 -> 2)', () => {
		expect(diagnoseLongDiv({ type: 'galera', dividend: 84, divisor: 4 }, { q: 2, r: 0 })).toBe(
			'long-division:forgotten-bring-down'
		);
	});

	it('detects remainder-ge-divisor', () => {
		expect(diagnoseLongDiv({ type: 'galera', dividend: 47, divisor: 4 }, { q: 10, r: 7 })).toBe(
			'long-division:remainder-ge-divisor'
		);
	});

	it('detects subtraction-slip when quotient is right and remainder is wrong (< divisor)', () => {
		expect(diagnoseLongDiv({ type: 'galera', dividend: 615, divisor: 6 }, { q: 102, r: 2 })).toBe(
			'long-division:subtraction-slip'
		);
	});

	it('detects wrong-quotient-fact when quotient is off', () => {
		expect(diagnoseLongDiv({ type: 'galera', dividend: 84, divisor: 4 }, { q: 22, r: 0 })).toBe(
			'long-division:wrong-quotient-fact'
		);
	});
});

describe('generators', () => {
	it('generateX9Exact2 produces exact 2-digit divisions', () => {
		for (let i = 0; i < 20; i++) {
			const p = generateX9Exact2(100 + i);
			expect(p.dividend).toBeGreaterThanOrEqual(20);
			expect(p.dividend).toBeLessThanOrEqual(99);
			expect(p.divisor).toBeGreaterThanOrEqual(2);
			expect(p.divisor).toBeLessThanOrEqual(9);
			expect(p.dividend % p.divisor).toBe(0);
		}
	});

	it('generateX9Exact3 produces exact 3-digit divisions', () => {
		for (let i = 0; i < 20; i++) {
			const p = generateX9Exact3(200 + i);
			expect(p.dividend).toBeGreaterThanOrEqual(100);
			expect(p.dividend).toBeLessThanOrEqual(999);
			expect(p.dividend % p.divisor).toBe(0);
		}
	});

	it('generateX9Remainder produces inexact divisions', () => {
		for (let i = 0; i < 20; i++) {
			const p = generateX9Remainder(300 + i);
			expect(p.dividend % p.divisor).toBeGreaterThan(0);
		}
	});

	it('generateX9ZeroQuotient always includes a zero step', () => {
		for (let i = 0; i < 20; i++) {
			const p = generateX9ZeroQuotient(400 + i);
			const plan = solveGalera(p.dividend, p.divisor);
			expect(plan.steps.some((s) => s.kind === 'zero')).toBe(true);
		}
	});

	it('generateX9Story produces problems with story and unit', () => {
		for (let i = 0; i < 10; i++) {
			const p = generateX9Story(500 + i);
			expect(p.story).toBeTruthy();
			expect(p.unit).toBeTruthy();
		}
	});
});

describe('X10 generators', () => {
	it('generateX10Mult10 produces 3- to 4-digit divisions by multiples of 10', () => {
		for (let i = 0; i < 20; i++) {
			const p = generateX10Mult10(600 + i);
			expect(p.dividend).toBeGreaterThanOrEqual(100);
			expect(p.dividend).toBeLessThanOrEqual(9999);
			expect(p.divisor % 10).toBe(0);
			expect(p.divisor).toBeGreaterThanOrEqual(20);
			expect(p.divisor).toBeLessThanOrEqual(90);
		}
	});

	it('generateX10Easy produces 3- to 4-digit divisions by easy 2-digit divisors', () => {
		for (let i = 0; i < 20; i++) {
			const p = generateX10Easy(700 + i);
			expect(p.dividend).toBeGreaterThanOrEqual(100);
			expect(p.dividend).toBeLessThanOrEqual(9999);
			expect([11, 12, 21, 22, 31, 32, 41, 42]).toContain(p.divisor);
		}
	});

	it('generateX10General produces 3- to 4-digit divisions by divisors 13-49', () => {
		for (let i = 0; i < 20; i++) {
			const p = generateX10General(800 + i);
			expect(p.dividend).toBeGreaterThanOrEqual(100);
			expect(p.dividend).toBeLessThanOrEqual(9999);
			expect(p.divisor).toBeGreaterThanOrEqual(13);
			expect(p.divisor).toBeLessThanOrEqual(49);
		}
	});

	it('generateX10ZeroQuotient always includes a zero step', () => {
		for (let i = 0; i < 20; i++) {
			const p = generateX10ZeroQuotient(900 + i);
			expect(p.dividend).toBeGreaterThanOrEqual(100);
			expect(p.dividend).toBeLessThanOrEqual(9999);
			const plan = solveGalera(p.dividend, p.divisor);
			expect(plan.steps.some((s) => s.kind === 'zero')).toBe(true);
		}
	});

	it('generateX10Story produces problems with story and unit', () => {
		for (let i = 0; i < 10; i++) {
			const p = generateX10Story(1000 + i);
			expect(p.story).toBeTruthy();
			expect(p.unit).toBeTruthy();
			expect(p.dividend).toBeGreaterThanOrEqual(100);
			expect(p.dividend).toBeLessThanOrEqual(9999);
		}
	});
});
