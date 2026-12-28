import { describe, expect, it } from 'vitest';
import { checkInProblems } from './check-in';
import { feedbackFor, MAX_ATTEMPTS } from './feedback';
import { nextNumber } from './next-number.fixture';
import { distinctMistakes } from './registry';
import { defineActivity, type ActivityView } from './view';
import { isAnswer, type Activity } from './types';

const p = { from: 41 };
const at = (answer: number, attempt: number) => ({ answer, attempt, support: 'independent' as const, work: null });

describe('feedbackFor with any Activity', () => {
	it('marks the right answer correct', () => {
		expect(feedbackFor(nextNumber, p, at(42, 1))).toEqual({ kind: 'correct' });
	});
	it('gives the Activity hint for its Diagnosed mistake on the first try', () => {
		expect(feedbackFor(nextNumber, p, at(40, 1))).toEqual({
			kind: 'hint',
			mistake: 'went-back',
			text: 'Ese va antes. ¿Cuál va después?'
		});
	});
	it('gives the Worked explanation on the last try', () => {
		expect(feedbackFor(nextNumber, p, at(7, MAX_ATTEMPTS))).toEqual({ kind: 'worked', text: 'Después del 41 viene el 42.' });
	});
	it('asks for the written step first when the Activity prompts, without grading', () => {
		const prompting = { ...nextNumber, prompt: () => 'Primero señala el número.' };
		expect(feedbackFor(prompting, p, at(42, 1))).toEqual({ kind: 'prompt', text: 'Primero señala el número.' });
	});
});

describe('checkInProblems', () => {
	it('draws distinct problems by the Activity key', () => {
		const ps = checkInProblems(nextNumber, (s) => ({ from: s % 5 }), 0, 4);
		expect(ps).toHaveLength(4);
		expect(new Set(ps.map(nextNumber.key)).size).toBe(4);
	});
	it('terminates with repeats when fewer distinct problems exist', () => {
		const ps = checkInProblems(nextNumber, (s) => ({ from: s % 2 }), 0, 5);
		expect(ps).toHaveLength(5);
		expect(new Set(ps.map(nextNumber.key)).size).toBe(2);
	});
	it('passes each try its index, whatever the seed', () => {
		const tries: number[] = [];
		checkInProblems(nextNumber, (s, i) => (tries.push(i), { from: s }), 1000, 3);
		expect(tries).toEqual([0, 1, 2]);
	});
});

describe('Diagnosed mistake registry', () => {
	it('collects every Activity mistake', () => {
		expect(distinctMistakes([nextNumber])).toEqual(new Set(['went-back', 'next-unknown']));
	});
	it('rejects an id claimed by two Activities', () => {
		expect(() => distinctMistakes([nextNumber, { ...nextNumber, id: 'other' }])).toThrow(/went-back/);
	});
});

describe('defineActivity', () => {
	it('pairs an Activity with a view of the same types, and rejects a mismatched view at compile time', () => {
		const view = {} as ActivityView<{ from: number }, undefined, null>;
		expect(defineActivity(nextNumber, view).activity).toBe(nextNumber);
		const wrong = {} as ActivityView<{ minuend: number; subtrahend: number }, undefined, null>;
		// @ts-expect-error the view's problem type differs from the Activity's
		defineActivity(nextNumber, wrong);
	});
});

describe('an Activity with a richer answer', () => {
	const pair: Activity<{ a: number }, undefined, null, { x: number; y: number }> = {
		id: 'pair-fixture',
		mistakes: ['pair-fixture:swapped'],
		initialWork: () => null,
		key: (q) => String(q.a),
		isCorrect: (q, { x, y }) => x === q.a && y === q.a + 1,
		diagnose: () => 'pair-fixture:swapped',
		hint: () => 'Al revés.',
		worked: () => 'Así.',
		checkInText: 'Responde.'
	};
	it('grades and diagnoses the answer object', () => {
		const at = (answer: { x: number; y: number }) => ({ answer, attempt: 1, support: 'independent' as const, work: null });
		expect(feedbackFor(pair, { a: 1 }, at({ x: 1, y: 2 }))).toEqual({ kind: 'correct' });
		expect(feedbackFor(pair, { a: 1 }, at({ x: 2, y: 1 }))).toMatchObject({ kind: 'hint', mistake: 'pair-fixture:swapped' });
	});
	it('only JSON-safe answers can be stored', () => {
		for (const ok of [3, 'las tres', null, { hour: 75, minute: 180 }, [1, [true]]]) expect(isAnswer(ok)).toBe(true);
		for (const bad of [undefined, NaN, Infinity, new Date(0), { f: () => 1 }, [undefined]]) expect(isAnswer(bad)).toBe(false);
	});
});
