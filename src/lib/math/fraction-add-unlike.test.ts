import { describe, expect, it } from 'vitest';
import {
	ADD_UNLIKE_MISTAKES,
	addUnlikeKey,
	addUnlikeSpoken,
	answerOfAddUnlike,
	diagnoseAddUnlike,
	generateAddUnlike,
	isCorrectAddUnlike,
	lcm,
	type AddUnlikeProblem
} from './fraction-add-unlike';

describe('fraction-add-unlike math', () => {
	it('computes lcm accurately', () => {
		expect(lcm(2, 4)).toBe(4);
		expect(lcm(2, 3)).toBe(6);
		expect(lcm(4, 6)).toBe(12);
		expect(lcm(3, 5)).toBe(15);
		expect(lcm(6, 6)).toBe(6);
	});

	it('computes simplified answer for related denominators', () => {
		const p: AddUnlikeProblem = {
			op: 'add',
			a: 1,
			denA: 2,
			b: 1,
			denB: 4,
			kind: 'related',
			simplifyResult: true,
			story: null
		};
		expect(answerOfAddUnlike(p)).toEqual({ num: 3, den: 4 });
		expect(isCorrectAddUnlike(p, { num: 3, den: 4 })).toBe(true);
		expect(isCorrectAddUnlike(p, { num: 6, den: 8 })).toBe(false);
	});

	it('computes simplified answer for subtraction with LCM', () => {
		const p: AddUnlikeProblem = {
			op: 'sub',
			a: 5,
			denA: 6,
			b: 1,
			denB: 4,
			kind: 'lcm',
			simplifyResult: true,
			story: null
		};
		expect(answerOfAddUnlike(p)).toEqual({ num: 7, den: 12 });
		expect(isCorrectAddUnlike(p, { num: 7, den: 12 })).toBe(true);
	});

	it('reduces the result to irreducible form', () => {
		const p: AddUnlikeProblem = {
			op: 'add',
			a: 1,
			denA: 4,
			b: 1,
			denB: 4,
			kind: 'related',
			simplifyResult: true,
			story: null
		};
		expect(answerOfAddUnlike(p)).toEqual({ num: 1, den: 2 });
		expect(diagnoseAddUnlike(p, { num: 2, den: 4 })).toBe('fraction-add-unlike:not-simplified');
	});

	it('diagnoses added-denominators mistake', () => {
		const p: AddUnlikeProblem = {
			op: 'add',
			a: 1,
			denA: 2,
			b: 1,
			denB: 3,
			kind: 'lcm',
			simplifyResult: true,
			story: null
		};
		expect(diagnoseAddUnlike(p, { num: 2, den: 5 })).toBe('fraction-add-unlike:added-denominators');
	});

	it('diagnoses kept-larger-den without converting numerator', () => {
		const p: AddUnlikeProblem = {
			op: 'add',
			a: 1,
			denA: 2,
			b: 1,
			denB: 4,
			kind: 'related',
			simplifyResult: true,
			story: null
		};
		expect(diagnoseAddUnlike(p, { num: 2, den: 4 })).toBe('fraction-add-unlike:kept-larger-den');
	});

	it('diagnoses wrong-op mistake', () => {
		const p: AddUnlikeProblem = {
			op: 'sub',
			a: 3,
			denA: 4,
			b: 1,
			denB: 8,
			kind: 'related',
			simplifyResult: true,
			story: null
		};
		expect(diagnoseAddUnlike(p, { num: 7, den: 8 })).toBe('fraction-add-unlike:wrong-op');
	});

	it('diagnoses unknown mistake for invalid or unrelated answers', () => {
		const p: AddUnlikeProblem = {
			op: 'add',
			a: 1,
			denA: 2,
			b: 1,
			denB: 3,
			kind: 'lcm',
			simplifyResult: true,
			story: null
		};
		expect(diagnoseAddUnlike(p, { num: 9, den: 11 })).toBe('fraction-add-unlike:unknown');
		expect(ADD_UNLIKE_MISTAKES.every((m) => m.startsWith('fraction-add-unlike:'))).toBe(true);
	});

	it('generates valid related and lcm problems deterministically', () => {
		for (let seed = 1; seed <= 40; seed++) {
			const rel = generateAddUnlike(seed, { kind: 'related' });
			expect(rel.denA).not.toBe(rel.denB);
			const ansRel = answerOfAddUnlike(rel);
			expect(ansRel.num).toBeGreaterThan(0);
			expect(ansRel.num).toBeLessThanOrEqual(ansRel.den);
			expect(addUnlikeKey(rel)).toBeTruthy();
			expect(addUnlikeSpoken(rel)).toContain(rel.op === 'add' ? 'más' : 'menos');

			const l = generateAddUnlike(seed + 100, { kind: 'lcm', word: true });
			expect(l.denA).not.toBe(l.denB);
			expect(l.story).not.toBeNull();
			const ansL = answerOfAddUnlike(l);
			expect(ansL.num).toBeGreaterThan(0);
			expect(ansL.num).toBeLessThanOrEqual(ansL.den);
		}
	});
});
