import { describe, expect, it } from 'vitest';
import {
	COMBINED_MISTAKES,
	diagnoseFirst,
	diagnoseValue,
	evaluate,
	firstOp,
	generateExpr,
	EXPR_KINDS,
	opName,
	opsOf,
	parse,
	simulate,
	stepsOf,
	ORDERS,
	COMB_STORY_TYPES,
	generateStory,
	storyExpr,
	storyParts
} from './combined';

describe('parse and evaluate', () => {
	it('follows the Spain priority rules: brackets, then × and :, then + and −, same level left to right', () => {
		expect(evaluate('8 − (3 + 2)')).toBe(3);
		expect(evaluate('2 × 6 + 3')).toBe(15);
		expect(evaluate('3 + 2 × 6')).toBe(15);
		expect(evaluate('10 − 4 + 2')).toBe(8);
		expect(evaluate('24 : 4 : 2')).toBe(3);
		expect(evaluate('(4 + 8) : 3 − 1')).toBe(3);
		expect(evaluate('20 − 3 × (5 − 2)')).toBe(11);
		expect(evaluate('2 × (3 + 4) × 2')).toBe(28);
	});

	it('accepts a plain minus as well as the true minus sign, and rejects bad input', () => {
		expect(evaluate('9 - 4')).toBe(5);
		expect(() => parse('3 +')).toThrow();
		expect(() => parse('(3 + 2')).toThrow();
		expect(() => parse('3 ÷ 2')).toThrow();
		expect(() => parse('((2 + 3))')).toThrow(/Doubled brackets/);
		expect(() => parse('4 × ((2 + 3))')).toThrow(/Doubled brackets/);
		expect(() => parse('(5) + 2')).toThrow(/Brackets around a single number/);
	});

	it('numbers the operations from left to right and names each one', () => {
		const e = '8 − (3 + 2) × 4';
		expect(opsOf(e).map((o) => o.op)).toEqual(['-', '+', '×']);
		expect(opName(e, 0)).toBe('la resta 8 − (3 + 2) × 4');
		expect(opName(e, 1)).toBe('la suma 3 + 2');
		expect(opName(e, 2)).toBe('la multiplicación (3 + 2) × 4');
		expect(opName('12 : 3 + 1', 0)).toBe('la división 12 : 3');
	});
});

describe('step by step', () => {
	it('says which operation goes next and rewrites the expression', () => {
		expect(firstOp('8 − (3 + 2)')).toBe(1);
		expect(firstOp('3 + 2 × 6')).toBe(1);
		expect(firstOp('10 − 4 + 2')).toBe(0);
		expect(stepsOf('20 − 3 × (5 − 2)')).toEqual([
			{ op: 2, calc: '5 − 2', value: 3, after: '20 − 3 × 3' },
			{ op: 1, calc: '3 × 3', value: 9, after: '20 − 9' },
			{ op: 0, calc: '20 − 9', value: 11, after: '11' }
		]);
	});
});

describe('faulty orders', () => {
	it('simulates strictly left to right, brackets ignored and the same level right to left', () => {
		expect(simulate('3 + 2 × 6', 'left-to-right')).toEqual({ value: 30, first: 0, order: [0, 1] });
		expect(simulate('8 − (3 + 2)', 'brackets-ignored')).toEqual({ value: 7, first: 0, order: [0, 1] });
		expect(simulate('10 − 4 + 2', 'right-to-left')).toEqual({ value: 4, first: 1, order: [1, 0] });
		expect(simulate('20 − 3 × (5 − 2)', 'left-to-right')).toEqual({ value: 51, first: 2, order: [2, 0, 1] });
	});

	it('gives no value when a faulty order goes below zero or divides unevenly', () => {
		expect(simulate('3 − (5 − 4)', 'brackets-ignored').value).toBeNull();
		expect(simulate('12 : 2 : 3', 'right-to-left').value).toBeNull();
		expect(simulate('12 : 2 : 3', 'right-to-left').first).toBe(1);
	});

	it('diagnoses a value by the faulty order that gives it, in a set precedence, else an arithmetic slip', () => {
		expect(diagnoseValue('3 + 2 × 6', 30)).toBe('combined:left-to-right');
		expect(diagnoseValue('8 − (3 + 2)', 7)).toBe('combined:brackets-ignored');
		expect(diagnoseValue('10 − 4 + 2', 4)).toBe('combined:right-to-left');
		expect(diagnoseValue('10 − 4 + 2', 9)).toBe('combined:slip');
		// 2 × (3 + 4) with brackets ignored and strictly left to right both give 10: brackets win.
		expect(simulate('2 × (3 + 4)', 'brackets-ignored').value).toBe(10);
		expect(diagnoseValue('2 × (3 + 4)', 10)).toBe('combined:brackets-ignored');
		expect(ORDERS).toEqual(['brackets-ignored', 'left-to-right', 'right-to-left']);
	});

	it('diagnoses the operation picked first in the same precedence', () => {
		expect(diagnoseFirst('3 + 2 × 6', 0)).toBe('combined:left-to-right');
		expect(diagnoseFirst('8 − (3 + 2)', 0)).toBe('combined:brackets-ignored');
		expect(diagnoseFirst('10 − 4 + 2', 1)).toBe('combined:right-to-left');
		expect(diagnoseFirst('2 × 3 + 4 × 5', 1)).toBe('combined:wrong-first');
	});

	it('lists every mistake with the combined: prefix', () => {
		for (const m of COMBINED_MISTAKES) expect(m).toMatch(/^combined:/);
	});
});

describe('generateExpr', () => {
	it('keeps whole numbers, no negative steps, exact divisions, and faulty orders that disagree', () => {
		for (const kind of EXPR_KINDS)
			for (let seed = 0; seed < 300; seed++) {
				const e = generateExpr(seed, kind);
				const steps = stepsOf(e);
				for (const s of steps) {
					expect(Number.isInteger(s.value)).toBe(true);
					expect(s.value).toBeGreaterThanOrEqual(0);
				}
				expect(evaluate(e)).toBeLessThanOrEqual(100);
				const right = evaluate(e);
				let relevant = 0;
				for (const o of ORDERS) {
					const sim = simulate(e, o);
					if (
						sim.order.join() !==
						stepsOf(e)
							.map((s) => s.op)
							.join()
					) {
						relevant++;
						expect(sim.value).not.toBe(right);
					}
				}
				expect(relevant).toBeGreaterThan(0);
				// Picking another operation and working it out never gives the right first value.
				const ops = opsOf(e);
				for (const o of ops) if (o.id !== firstOp(e) && o.value !== null) expect(o.value).not.toBe(steps[0].value);
			}
	});
});

describe('stories', () => {
	it('write the story as an expression whose two options give different values, the right one whole', () => {
		expect(storyParts({ type: 'groups-plus', a: 2, b: 6, c: 3 }).options).toEqual(['2 × 6 + 3', '2 × (6 + 3)']);
		expect(storyParts({ type: 'groups-plus', a: 2, b: 6, c: 3, flip: true })).toMatchObject({ options: ['2 × (6 + 3)', '2 × 6 + 3'], right: 1 });
		expect(storyExpr({ type: 'groups-plus', a: 2, b: 6, c: 3 })).toBe('2 × 6 + 3');
		for (const type of COMB_STORY_TYPES)
			for (let seed = 0; seed < 200; seed++) {
				const s = generateStory(seed, type);
				const p = storyParts(s);
				const right = evaluate(storyExpr(s));
				expect(Number.isInteger(right) && right >= 0 && right <= 100).toBe(true);
				for (const st of stepsOf(storyExpr(s))) expect(st.value).toBeGreaterThanOrEqual(0);
				expect(evaluate(p.options[1 - p.right])).not.toBe(right);
			}
	});

	it('puts the right expression first for some seeds and second for others, for every story type', () => {
		for (const type of COMB_STORY_TYPES) {
			const at = new Set(Array.from({ length: 50 }, (_, seed) => storyParts(generateStory(seed, type)).right));
			expect(at).toEqual(new Set([0, 1]));
		}
	});
});
