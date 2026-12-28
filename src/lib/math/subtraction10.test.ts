import { describe, expect, it } from 'vitest';
import {
	answerOf,
	COMPARE_STORIES,
	diagnoseSub,
	generateBack,
	generateCross,
	crossTen,
	generateCompare,
	generateDiff,
	generateFamily,
	generateMissing,
	generateStory,
	generateTake,
	storyText,
	TAKE_STORIES,
	type SubProblem
} from './subtraction10';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);

describe('answerOf', () => {
	it('is the difference a − b for every type', () => {
		expect(answerOf({ type: 'diff', a: 8, b: 3 })).toBe(5);
		expect(answerOf({ type: 'missing', a: 8, b: 5 })).toBe(3);
		expect(answerOf({ type: 'compare', a: 7, b: 4, story: 0 })).toBe(3);
	});
});

describe('generators', () => {
	const gens: ((s: number) => SubProblem)[] = [generateTake, generateBack, generateDiff, generateMissing, generateFamily, generateStory, generateCompare];

	it('keep every problem within 10, with a positive result', () => {
		for (const g of gens)
			for (const s of SEEDS) {
				const p = g(s);
				expect(p.a).toBeLessThanOrEqual(10);
				expect(p.b).toBeGreaterThanOrEqual(1);
				expect(answerOf(p)).toBeGreaterThanOrEqual(1);
			}
	});

	it('counts back by 1, 2 or 3 only', () => {
		for (const s of SEEDS) expect(generateBack(s).b).toBeLessThanOrEqual(3);
	});

	it('picks a valid story', () => {
		for (const s of SEEDS) {
			expect(generateStory(s).story).toBeLessThan(TAKE_STORIES.length);
			expect(generateCompare(s).story).toBeLessThan(COMPARE_STORIES.length);
		}
	});
});

describe('diagnoseSub', () => {
	it('spots counting back including the start number', () => {
		expect(diagnoseSub({ type: 'back', a: 8, b: 3 }, 6)).toBe('sub10:counted-start');
		expect(diagnoseSub({ type: 'back', a: 8, b: 3 }, 4)).toBe('sub10:off-by-one');
	});

	it('spots adding instead of subtracting', () => {
		expect(diagnoseSub({ type: 'diff', a: 7, b: 2 }, 9)).toBe('sub10:added');
		expect(diagnoseSub({ type: 'missing', a: 8, b: 5 }, 13)).toBe('sub10:added');
	});

	it('spots answering with the number taken away in a word problem', () => {
		expect(diagnoseSub({ type: 'story', a: 9, b: 2, story: 0 }, 2)).toBe('sub10:swapped');
		expect(diagnoseSub({ type: 'missing', a: 9, b: 2 }, 2)).toBe('sub10:swapped');
		expect(diagnoseSub({ type: 'compare', a: 9, b: 2, story: 0 }, 2)).toBe('sub10:swapped');
	});

	it('spots answering a comparing problem with the larger number', () => {
		expect(diagnoseSub({ type: 'compare', a: 7, b: 3, story: 1 }, 7)).toBe('sub10:compare-larger');
		expect(diagnoseSub({ type: 'compare', a: 5, b: 1, story: 1 }, 5)).toBe('sub10:compare-larger');
	});

	it('never diagnoses a correct answer as a mistake', () => {
		expect(diagnoseSub({ type: 'story', a: 6, b: 3, story: 0 }, 3)).toBe('sub10:unknown');
	});

	it('falls back to unknown', () => {
		expect(diagnoseSub({ type: 'diff', a: 9, b: 2 }, 1)).toBe('sub10:unknown');
	});
});

describe('stories', () => {
	it('agree in number with 1 and with many', () => {
		expect(storyText({ type: 'story', a: 5, b: 1, story: 2 })).toContain('Sale volando 1 gorrión');
		expect(storyText({ type: 'story', a: 5, b: 3, story: 2 })).toContain('Salen volando 3 gorriones');
		expect(storyText({ type: 'story', a: 5, b: 1, story: 1 })).toContain('1 croqueta.');
		expect(storyText({ type: 'compare', a: 5, b: 1, story: 0 })).toContain('Hugo tiene 1 canica');
		for (let s = 0; s < TAKE_STORIES.length; s++)
			for (const b of [1, 2]) expect(storyText({ type: 'story', a: 4, b, story: s })).not.toMatch(/\b1 \w+s\b/);
		for (let s = 0; s < COMPARE_STORIES.length; s++)
			expect(storyText({ type: 'compare', a: 4, b: 1, story: s })).not.toMatch(/\b1 \w+s\b/);
	});
});

describe('to 20 (S3)', () => {
	it('counts back within 20 when given a bigger max, and stays within 10 by default', () => {
		for (const s of SEEDS) {
			const p = generateBack(s, 20);
			expect(p.a).toBeLessThanOrEqual(20);
			expect(answerOf(p)).toBeGreaterThanOrEqual(1);
			expect(generateBack(s)).toEqual(generateBack(s, 10));
		}
		expect(SEEDS.some((s) => generateBack(s, 20).a > 10)).toBe(true);
	});

	it('crosses back through ten: a teen number minus a one-digit number, landing below 10', () => {
		for (const s of SEEDS) {
			const p = generateCross(s);
			expect(p.a).toBeGreaterThanOrEqual(11);
			expect(p.a).toBeLessThanOrEqual(18);
			expect(p.b).toBeLessThanOrEqual(9);
			expect(p.b).toBeGreaterThan(p.a - 10);
			expect(answerOf(p)).toBeGreaterThanOrEqual(1);
			expect(answerOf(p)).toBeLessThanOrEqual(9);
		}
	});

	it('goes down to 10 first, then takes the rest', () => {
		expect(crossTen({ type: 'cross', a: 13, b: 5 })).toEqual({ down: 3, rest: 2 });
	});

	it('diagnoses ignoring the ten, the wrong split, off by one and adding', () => {
		const p: SubProblem = { type: 'cross', a: 13, b: 5 };
		expect(diagnoseSub(p, 2)).toBe('sub10:ignored-ten');
		expect(diagnoseSub(p, 18)).toBe('sub10:added');
		expect(diagnoseSub(p, 5)).toBe('sub10:wrong-split');
		expect(diagnoseSub(p, 7)).toBe('sub10:off-by-one');
		expect(diagnoseSub(p, 9)).toBe('sub10:off-by-one');
		expect(diagnoseSub(p, 1)).toBe('sub10:unknown');
	});

	it('keeps fact families and word problems within 20 with a bigger max', () => {
		for (const s of SEEDS) {
			expect(generateFamily(s, 20).a).toBeLessThanOrEqual(20);
			expect(generateStory(s, 20).a).toBeLessThanOrEqual(20);
		}
	});
});
