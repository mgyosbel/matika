import { describe, expect, it } from 'vitest';
import { ADD_SAME_MISTAKES, addSameKey, addSameSpoken, answerOfAddSame, diagnoseAddSame, generateAddSame, isCorrectAddSame } from './fraction-add-same';

describe('fraction-add-same', () => {
	it('generates addition problems with same denominator and sum <= 1 whole', () => {
		for (let seed = 1; seed <= 40; seed++) {
			const p = generateAddSame(seed, { op: 'add' });
			expect(p.op).toBe('add');
			expect(p.den).toBeGreaterThanOrEqual(2);
			expect(p.den).toBeLessThanOrEqual(10);
			expect(p.a).toBeGreaterThanOrEqual(1);
			expect(p.b).toBeGreaterThanOrEqual(1);
			expect(p.a + p.b).toBeLessThanOrEqual(p.den);
			expect(answerOfAddSame(p)).toEqual({ num: p.a + p.b, den: p.den });
			expect(isCorrectAddSame(p, { num: p.a + p.b, den: p.den })).toBe(true);
		}
	});

	it('generates subtraction problems with same denominator and clean positive result', () => {
		for (let seed = 1; seed <= 40; seed++) {
			const p = generateAddSame(seed, { op: 'sub' });
			expect(p.op).toBe('sub');
			expect(p.den).toBeGreaterThanOrEqual(2);
			expect(p.den).toBeLessThanOrEqual(10);
			expect(p.b).toBeGreaterThanOrEqual(1);
			expect(p.a).toBeGreaterThan(p.b);
			expect(p.a).toBeLessThanOrEqual(p.den);
			expect(answerOfAddSame(p)).toEqual({ num: p.a - p.b, den: p.den });
			expect(isCorrectAddSame(p, { num: p.a - p.b, den: p.den })).toBe(true);
		}
	});

	it('diagnoses added-denominators on addition and subtraction', () => {
		const addP = {
			op: 'add' as const,
			a: 2,
			b: 1,
			den: 5,
			visual: 'bar' as const,
			story: null
		};
		expect(diagnoseAddSame(addP, { num: 3, den: 10 })).toBe('fraction-add-same:added-denominators');

		const subP = {
			op: 'sub' as const,
			a: 4,
			b: 1,
			den: 5,
			visual: 'bar' as const,
			story: null
		};
		expect(diagnoseAddSame(subP, { num: 3, den: 0 })).toBe('fraction-add-same:added-denominators');
		expect(diagnoseAddSame(subP, { num: 3, den: 10 })).toBe('fraction-add-same:added-denominators');
	});

	it('diagnoses wrong-op and off-by-one and falls back to unknown', () => {
		const addP = {
			op: 'add' as const,
			a: 3,
			b: 2,
			den: 7,
			visual: 'circle' as const,
			story: null
		};
		expect(diagnoseAddSame(addP, { num: 1, den: 7 })).toBe('fraction-add-same:wrong-op');
		expect(diagnoseAddSame(addP, { num: 4, den: 7 })).toBe('fraction-add-same:off-by-one');
		expect(diagnoseAddSame(addP, { num: 6, den: 7 })).toBe('fraction-add-same:off-by-one');
		expect(diagnoseAddSame(addP, { num: 2, den: 3 })).toBe('fraction-add-same:unknown');
	});

	it('prefixes every mistake id with fraction-add-same:', () => {
		for (const id of ADD_SAME_MISTAKES) {
			expect(id.startsWith('fraction-add-same:')).toBe(true);
		}
	});

	it('generates Spanish word problems and clean spoken text with no raw slashes', () => {
		for (let seed = 1; seed <= 20; seed++) {
			const p = generateAddSame(seed, { word: true });
			expect(p.story).not.toBeNull();
			expect(p.story?.prompt.length).toBeGreaterThan(15);
			const spoken = addSameSpoken(p);
			expect(spoken).not.toContain('/');
			expect(spoken).toContain(p.op === 'add' ? 'más' : 'menos');
		}
	});

	it('produces stable deduplication keys', () => {
		const a = { op: 'add' as const, a: 2, b: 1, den: 5, visual: 'bar' as const, story: null };
		const b = { op: 'sub' as const, a: 2, b: 1, den: 5, visual: 'bar' as const, story: null };
		expect(addSameKey(a)).not.toBe(addSameKey(b));
	});
});
