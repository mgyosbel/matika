import { describe, expect, it } from 'vitest';
import { ACTIVITIES } from '$lib/activities/registry';
import { ADD_MISTAKES, type AddProblem } from '$lib/math/addition';
import { SUB10_MISTAKES, type SubProblem } from '$lib/math/subtraction10';
import { addition } from '../addition/activity';
import { subtraction10 } from '../sub10/activity';
import { minus, plus, to20 } from './activity';

const work = (answer: number) => ({ answer, support: 'independent' as const, work: null });

describe('to20 Activity', () => {
	it('is registered', () => {
		expect(ACTIVITIES.to20.activity).toBe(to20);
	});

	it('grades, diagnoses and hints through add and sub10', () => {
		const add: AddProblem = { type: 'make-ten', a: 8, b: 5 };
		const sub: SubProblem = { type: 'cross', a: 13, b: 5 };
		const p = plus(add);
		const q = minus(sub);
		expect(to20.isCorrect(p, 13)).toBe(true);
		expect(to20.isCorrect(q, 8)).toBe(true);
		expect(to20.diagnose(p, work(3))).toBe('add:ignored-ten');
		expect(to20.diagnose(q, work(2))).toBe('sub10:ignored-ten');
		expect(to20.hint(p, 'add:ignored-ten', 'paper')).toBe(addition.hint(add, 'add:ignored-ten', 'paper'));
		expect(to20.worked(q)).toBe(subtraction10.worked(sub));
	});

	it('only reports mistakes that add and sub10 register', () => {
		const known = new Set<string>([...ADD_MISTAKES, ...SUB10_MISTAKES]);
		for (let a = 0; a <= 20; a++) {
			expect(known.has(to20.diagnose(plus({ type: 'double', a: 6, b: 7, near: true }), work(a)))).toBe(true);
			expect(known.has(to20.diagnose(minus({ type: 'cross', a: 14, b: 6 }), work(a)))).toBe(true);
		}
	});

	it('keeps additions and subtractions apart in its key', () => {
		expect(to20.key(plus({ type: 'sum', a: 9, b: 4 }))).not.toBe(to20.key(minus({ type: 'diff', a: 9, b: 4 })));
	});

	it('wraps the Refuerzo of the Activity it hands the problem to', () => {
		expect(to20.refuerzo!(minus({ type: 'cross', a: 13, b: 5 }))).toEqual({
			kind: 'explore',
			text: 'Vamos a quitar: hay 13 canicas. Quita 5 y cuenta las que quedan.',
			widget: { op: 'sub', widget: { type: 'take', a: 13, b: 5 } }
		});
		expect(to20.demoNeedsDone!({ op: 'add', widget: { type: 'bonds' } })).toBe(false);
		expect(to20.demoNeedsDone!({ op: 'sub', widget: { type: 'back', a: 13, b: 2 } })).toBe(true);
	});
});
