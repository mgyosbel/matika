import { describe, expect, it } from 'vitest';
import {
	answerOf,
	COLUMN_MISTAKES,
	diagnoseColumn,
	generateBlocks,
	generateColumn,
	generateSplit,
	generateStory,
	generateTens,
	needsRegrouping,
	STORIES,
	storyText,
	type ColumnProblem
} from './column';

const SEEDS = Array.from({ length: 400 }, (_, i) => i * 7 + 1);
const OPS = ['+', '-'] as const;

describe('needsRegrouping', () => {
	it('spots carrying and borrowing in any column', () => {
		expect(needsRegrouping('+', 34, 25)).toBe(false);
		expect(needsRegrouping('+', 34, 26)).toBe(true);
		expect(needsRegrouping('+', 64, 35)).toBe(false);
		expect(needsRegrouping('+', 74, 35)).toBe(true);
		expect(needsRegrouping('-', 48, 23)).toBe(false);
		expect(needsRegrouping('-', 43, 28)).toBe(true);
		expect(needsRegrouping('-', 43, 3)).toBe(false);
	});
});

describe('generators', () => {
	const all: ColumnProblem[] = SEEDS.flatMap((s) =>
		OPS.flatMap((op) => [
			generateColumn(s, op, 1),
			generateColumn(s, op, 2),
			generateTens(s, op),
			generateBlocks(s, op),
			generateSplit(s, op),
			generateStory(s, op)
		])
	);

	it('NEVER produce a problem that needs regrouping', () => {
		for (const p of all) expect(needsRegrouping(p.op, p.a, p.b), JSON.stringify(p)).toBe(false);
	});

	it('keep a two-digit first number and an answer from 1 to 99', () => {
		for (const p of all) {
			expect(p.a).toBeGreaterThanOrEqual(10);
			expect(p.a).toBeLessThanOrEqual(99);
			expect(answerOf(p)).toBeGreaterThanOrEqual(1);
			expect(answerOf(p)).toBeLessThanOrEqual(99);
		}
	});

	it('give the second number the asked number of digits', () => {
		for (const s of SEEDS)
			for (const op of OPS) {
				expect(generateColumn(s, op, 1).b).toBeLessThan(10);
				expect(generateColumn(s, op, 1).b).toBeGreaterThanOrEqual(1);
				expect(generateColumn(s, op, 2).b).toBeGreaterThanOrEqual(11);
				expect(generateColumn(s, op, 2).b % 10).not.toBe(0);
			}
	});

	it('adds or takes a whole ten in a tens problem, from a number with units', () => {
		for (const s of SEEDS)
			for (const op of OPS) {
				const p = generateTens(s, op);
				expect(p.b % 10).toBe(0);
				expect(p.b).toBeGreaterThanOrEqual(10);
				expect(p.a % 10).not.toBe(0);
			}
	});

	it('splits two two-digit numbers in mental strategies', () => {
		for (const s of SEEDS)
			for (const op of OPS) {
				const p = generateSplit(s, op);
				expect(p.b).toBeGreaterThanOrEqual(11);
				expect(p.b % 10).not.toBe(0);
			}
	});

	it('varies its problems', () => {
		expect(new Set(SEEDS.map((s) => `${generateColumn(s, '+', 2).a}+${generateColumn(s, '+', 2).b}`)).size).toBeGreaterThan(50);
	});
});

describe('stories', () => {
	it('match the operation and never use «1» with a plural', () => {
		for (const s of SEEDS)
			for (const op of OPS) {
				const t = storyText(generateStory(s, op));
				expect(t).not.toMatch(/\b1 (?!es\b)[a-záéíóúñ]+s\b/);
			}
		for (const op of OPS)
			for (let story = 0; story < STORIES[op].length; story++) {
				const t = storyText({ type: 'story', op, a: 21, b: 1, story });
				expect(t).not.toMatch(/\b1 (?!es\b)[a-záéíóúñ]+s\b/);
			}
	});
	it('use no money', () => {
		for (const s of SEEDS) for (const op of OPS) expect(storyText(generateStory(s, op))).not.toMatch(/euro|céntimo|€/);
	});
});

describe('diagnoseColumn', () => {
	const add = (a: number, b: number, type: ColumnProblem['type'] = 'column'): ColumnProblem =>
		type === 'story' ? { type, op: '+', a, b, story: 0 } : { type, op: '+', a, b };
	const sub = (a: number, b: number, type: ColumnProblem['type'] = 'column'): ColumnProblem =>
		type === 'story' ? { type, op: '-', a, b, story: 0 } : { type, op: '-', a, b };

	it('has prefixed, unique ids', () => {
		for (const m of COLUMN_MISTAKES) expect(m.startsWith('column:')).toBe(true);
		expect(new Set(COLUMN_MISTAKES).size).toBe(COLUMN_MISTAKES.length);
	});

	it('spots misaligned columns', () => {
		expect(diagnoseColumn(add(34, 5), 84)).toBe('column:misaligned');
		expect(diagnoseColumn(sub(48, 3), 18)).toBe('column:misaligned');
		// a whole ten treated as units
		expect(diagnoseColumn(add(34, 20, 'tens'), 36)).toBe('column:misaligned');
		expect(diagnoseColumn(sub(57, 30, 'tens'), 54)).toBe('column:misaligned');
	});

	it('spots tens added to units', () => {
		expect(diagnoseColumn(add(34, 25), 86)).toBe('column:mixed-places');
		expect(diagnoseColumn(add(34, 25), 14)).toBe('column:mixed-places');
		expect(diagnoseColumn(sub(58, 23), 26)).toBe('column:mixed-places');
	});

	it('spots off by ten', () => {
		expect(diagnoseColumn(add(34, 25), 69)).toBe('column:off-by-ten');
		expect(diagnoseColumn(add(34, 25), 49)).toBe('column:off-by-ten');
		expect(diagnoseColumn(sub(58, 23), 25 + 20)).toBe('column:off-by-ten');
	});

	it('spots the wrong operation', () => {
		expect(diagnoseColumn(add(34, 25), 9)).toBe('column:wrong-op');
		expect(diagnoseColumn(sub(58, 23), 81)).toBe('column:wrong-op');
	});

	it('spots the smaller digit taken from the larger, should a Regrouping case ever slip in', () => {
		expect(diagnoseColumn(sub(43, 28), 25)).toBe('column:smaller-from-larger');
	});

	it('falls back to unknown', () => {
		expect(diagnoseColumn(add(34, 25), 77)).toBe('column:unknown');
		expect(diagnoseColumn(add(34, 25), 59)).toBe('column:unknown');
	});
});
