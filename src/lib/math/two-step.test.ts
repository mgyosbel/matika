import { describe, expect, it } from 'vitest';
import { apply } from './column';
import { isTrue } from './problems';
import { diagnoseTwoStep, generateTwoStep, midOf, TWO_STEP_TYPES, twoStepAnswer, twoStepModels, twoStepOps, twoStepParts, type TwoStep } from './two-step';

const each = (n = 300) => TWO_STEP_TYPES.flatMap((type) => Array.from({ length: n }, (_, i) => generateTwoStep(i * 7 + 3, type)));
const cellsOf = (m: ReturnType<typeof twoStepModels>[number]) => (m.kind === 'ppw' ? [m.whole, ...m.parts] : [m.rows[0].cell, m.rows[1].cell, m.diff]);

describe('generateTwoStep', () => {
	it('keeps every number, the intermediate result and the answer from 2 to 99, and distinct', () => {
		for (const s of each()) {
			const nums = [s.a, s.b, s.c, midOf(s), twoStepAnswer(s)];
			for (const n of nums) {
				expect(n).toBeGreaterThanOrEqual(2);
				expect(n).toBeLessThanOrEqual(99);
			}
			expect(new Set(nums).size).toBe(5);
		}
	});

	it('takes the smaller number from the larger, at least 2 apart', () => {
		for (const s of each()) {
			const [o1, o2] = twoStepOps(s.type);
			if (o1 === '-') expect(s.a - s.b).toBeGreaterThanOrEqual(2);
			if (o2 === '-') expect(midOf(s) - s.c).toBeGreaterThanOrEqual(2);
		}
	});

	it('works out step 1 on a and b, then step 2 on its result and c', () => {
		const s: TwoStep = { type: 'join-separate', a: 23, b: 14, c: 8 };
		expect(midOf(s)).toBe(37);
		expect(twoStepAnswer(s)).toBe(29);
		for (const t of each(50)) {
			const [o1, o2] = twoStepOps(t.type);
			expect(twoStepAnswer(t)).toBe(apply(o2, apply(o1, t.a, t.b), t.c));
		}
	});

	it('is the same for the same seed', () => {
		expect(generateTwoStep(5, 'more-join')).toEqual(generateTwoStep(5, 'more-join'));
	});
});

describe('twoStepModels', () => {
	it('draws two true bar models, linked by the same intermediate result', () => {
		for (const s of each()) {
			const [m1, m2] = twoStepModels(s);
			expect(isTrue(m1)).toBe(true);
			expect(isTrue(m2)).toBe(true);
			const mid1 = cellsOf(m1).filter((c) => c.role === 'm');
			const mid2 = cellsOf(m2).filter((c) => c.role === 'm');
			expect(mid1.map((c) => c.value)).toEqual([midOf(s)]);
			expect(mid2.map((c) => c.value)).toEqual([midOf(s)]);
			expect(cellsOf(m1).some((c) => c.role === 'q')).toBe(false);
			expect(
				cellsOf(m2)
					.filter((c) => c.role === 'q')
					.map((c) => c.value)
			).toEqual([twoStepAnswer(s)]);
			expect(
				cellsOf(m1)
					.map((c) => c.role)
					.sort()
			).toEqual(['m', 'x', 'y']);
			expect(
				cellsOf(m2)
					.map((c) => c.role)
					.sort()
			).toEqual(['m', 'q', 'z']);
		}
	});
});

describe('twoStepParts', () => {
	it('flags the keyword traps both ways', () => {
		expect(twoStepParts(generateTwoStep(1, 'less-separate')).trap).toBe(1);
		expect(twoStepParts(generateTwoStep(1, 'join-compare')).trap).toBe(2);
		expect(twoStepParts(generateTwoStep(1, 'join-separate')).trap).toBe(null);
	});

	it('says «menos» in the addition step of the trap story', () => {
		const t = twoStepParts({ type: 'less-separate', a: 23, b: 14, c: 8 });
		expect(t.statement).toMatch(/menos/);
		expect(twoStepOps('less-separate')[0]).toBe('+');
	});

	it('puts the numbers in the story in order a, b, c', () => {
		for (const s of each(20)) {
			const t = twoStepParts(s);
			const nums = (t.statement.match(/\d+/g) ?? []).map(Number);
			expect(nums).toEqual([s.a, s.b, s.c]);
		}
	});
});

describe('diagnoseTwoStep', () => {
	const s: TwoStep = { type: 'join-separate', a: 23, b: 14, c: 8 }; // 23 + 14 = 37, 37 − 8 = 29

	it('spots answering only step 1', () => {
		expect(diagnoseTwoStep(s, 37)).toBe('problems:step-one-only');
	});

	it('spots a story number used in step 2 instead of the result of step 1', () => {
		expect(diagnoseTwoStep(s, 23 - 8)).toBe('problems:wrong-number');
		expect(diagnoseTwoStep(s, 14 - 8)).toBe('problems:wrong-number');
	});

	it('spots the wrong operation in one step', () => {
		expect(diagnoseTwoStep(s, 23 - 14 - 8)).toBe('problems:wrong-op-step');
		expect(diagnoseTwoStep(s, 37 + 8)).toBe('problems:wrong-op-step');
	});

	it('calls the «menos» addition done as a subtraction a keyword trap', () => {
		const t: TwoStep = { type: 'less-separate', a: 23, b: 14, c: 8 };
		expect(diagnoseTwoStep(t, 23 - 14 - 8)).toBe('problems:keyword-trap');
		const g: TwoStep = { type: 'join-compare', a: 23, b: 14, c: 8 };
		expect(diagnoseTwoStep(g, 37 + 8)).toBe('problems:keyword-trap');
	});

	it('spots a story number given back, and a calculation slip', () => {
		expect(diagnoseTwoStep(s, 14)).toBe('problems:answered-part');
		expect(diagnoseTwoStep(s, 39)).toBe('problems:calculation');
		expect(diagnoseTwoStep(s, 77)).toBe('problems:unknown');
	});

	it('gives each diagnosed wrong answer exactly one reading, over many seeds', () => {
		const bad: unknown[] = [];
		for (const type of TWO_STEP_TYPES)
			for (let seed = 0; seed < 200; seed++) {
				const t = generateTwoStep(seed, type);
				const [o1, o2] = twoStepOps(t.type);
				const flip = (o: '+' | '-') => (o === '+' ? '-' : '+');
				const m = midOf(t);
				const readings = new Map<number, string[]>();
				const add = (n: number, why: string) => readings.set(n, [...(readings.get(n) ?? []), why]);
				add(m, 'step-one-only');
				for (const n of [apply(o2, t.a, t.c), apply(o2, t.b, t.c)]) if (n >= 2) add(n, 'wrong-number');
				add(apply(o2, apply(flip(o1), t.a, t.b), t.c), 'flip1');
				add(apply(flip(o2), m, t.c), 'flip2');
				for (const n of [t.a, t.b, t.c]) add(n, 'answered-part');
				for (const [n, whys] of readings) {
					const d = diagnoseTwoStep(t, n);
					const want = {
						'step-one-only': ['problems:step-one-only'],
						'wrong-number': ['problems:wrong-number'],
						flip1: ['problems:wrong-op-step', 'problems:keyword-trap'],
						flip2: ['problems:wrong-op-step', 'problems:keyword-trap'],
						'answered-part': ['problems:answered-part']
					}[whys[0]]!;
					if (whys.length !== 1 || n === twoStepAnswer(t) || !want.includes(d)) bad.push({ t, n, whys, d });
				}
			}
		expect(bad).toEqual([]);
	});

	it('never gives a mistake two readings in generated stories', () => {
		for (const t of each(100)) {
			const [o1, o2] = twoStepOps(t.type);
			const flip = (o: '+' | '-') => (o === '+' ? '-' : '+');
			const m = midOf(t);
			const cands = [m, apply(o2, t.a, t.c), apply(o2, t.b, t.c), apply(o2, apply(flip(o1), t.a, t.b), t.c), apply(flip(o2), m, t.c)].filter((n) => n >= 2);
			expect(new Set(cands).size).toBe(cands.length);
			expect(cands).not.toContain(twoStepAnswer(t));
		}
	});
});
