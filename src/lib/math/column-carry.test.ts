import { describe, expect, it } from 'vitest';
import {
	answerOf,
	carries,
	COLUMN_MISTAKES,
	diagnoseColumn,
	generateCarryBlocks,
	generateCarryColumn,
	generateCarrySplit,
	generateCarryStory,
	tensOf,
	unitsOf,
	type ColumnProblem
} from './column';

const SEEDS = Array.from({ length: 400 }, (_, i) => i * 7 + 1);

describe('carries', () => {
	it('is true only for sums whose units pass 9', () => {
		expect(carries('+', 47, 8)).toBe(true);
		expect(carries('+', 25, 38)).toBe(true);
		expect(carries('+', 25, 35)).toBe(true);
		expect(carries('+', 34, 25)).toBe(false);
		expect(carries('-', 42, 18)).toBe(false);
	});
});

describe('S5 generators', () => {
	it('always carry one ten, with an answer of at most 99', () => {
		for (const s of SEEDS)
			for (const p of [generateCarryColumn(s, 1), generateCarryColumn(s, 2), generateCarryBlocks(s), generateCarrySplit(s), generateCarryStory(s)]) {
				expect(p.op).toBe('+');
				expect(carries(p.op, p.a, p.b), JSON.stringify(p)).toBe(true);
				expect(answerOf(p)).toBeLessThanOrEqual(99);
				expect(p.a).toBeGreaterThanOrEqual(11);
			}
	});

	it('gives one-digit or two-digit second numbers as asked', () => {
		for (const s of SEEDS) {
			expect(generateCarryColumn(s, 1).b).toBeLessThan(10);
			expect(generateCarryColumn(s, 2).b).toBeGreaterThanOrEqual(11);
		}
	});

	it('can draw sums that do not carry, for telling them apart', () => {
		for (const s of SEEDS) expect(carries('+', ...ab(generateCarryColumn(s, 2, false)))).toBe(false);
	});

	it('keeps blocks small enough to draw: up to 5 rods and 3 rods', () => {
		for (const s of SEEDS) {
			const p = generateCarryBlocks(s);
			expect(tensOf(p.a)).toBeLessThanOrEqual(5);
			expect(tensOf(p.b)).toBeLessThanOrEqual(3);
		}
	});

	it('varies its problems', () => {
		expect(new Set(SEEDS.map((s) => generateCarryColumn(s, 2).a)).size).toBeGreaterThan(20);
		expect(new Set(SEEDS.map((s) => generateCarryStory(s).story)).size).toBeGreaterThan(1);
	});
});

const ab = (p: ColumnProblem): [number, number] => [p.a, p.b];

describe('diagnoseColumn with a carry', () => {
	const p: ColumnProblem = { type: 'column', op: '+', a: 25, b: 38 };
	it('finds the issue’s mistakes', () => {
		expect(diagnoseColumn(p, 53)).toBe('column:forgot-carry');
		expect(diagnoseColumn(p, 513)).toBe('column:units-two-digits');
		expect(diagnoseColumn({ type: 'column', op: '+', a: 47, b: 8 }, 415)).toBe('column:units-two-digits');
		expect(diagnoseColumn(p, 54)).toBe('column:carry-wrong-column');
		expect(diagnoseColumn(p, 153)).toBe('column:carry-wrong-column');
		expect(diagnoseColumn(p, 61)).toBe('column:unknown');
	});

	it('never calls a right answer a mistake', () => {
		for (const s of SEEDS) {
			const q = generateCarryColumn(s, 2);
			expect(diagnoseColumn(q, answerOf(q))).toBe('column:unknown');
		}
	});

	it('only diagnoses carry mistakes when the sum carries', () => {
		const q: ColumnProblem = { type: 'column', op: '+', a: 34, b: 25 };
		for (let a = 0; a < 1000; a++) expect(['column:forgot-carry', 'column:units-two-digits', 'column:carry-wrong-column']).not.toContain(diagnoseColumn(q, a));
	});

	it('lists the carry mistakes after S4’s, so old ids keep their place', () => {
		expect(COLUMN_MISTAKES.slice(-3)).toEqual(['column:forgot-carry', 'column:units-two-digits', 'column:carry-wrong-column']);
		expect(unitsOf(25 + 38)).toBe(3);
	});
});
