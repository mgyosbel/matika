import { describe, expect, it } from 'vitest';
import {
	answerOf,
	BLANK_FORMS,
	diagnoseEquality,
	equationText,
	generateBlank,
	generateStory,
	generateTrueFalse,
	isTrue,
	sides,
	sideValue,
	storyText,
	TF_FORMS,
	type EqProblem,
	type Side
} from './equality';

const blank = (left: Side, right: Side): EqProblem => ({ type: 'blank', left, right });

describe('equality maths', () => {
	it('writes sides with a true minus sign and a box for the blank', () => {
		const p: EqProblem = { type: 'blank', left: { a: 13, op: '-', b: null }, right: { a: 6 } };
		expect(equationText(p)).toBe('13 − ? = 6');
		expect(equationText(p, '7')).toBe('13 − 7 = 6');
		expect(equationText({ type: 'story', join: true, change: 5, end: 12, story: 0 })).toBe('? + 5 = 12');
	});

	it('solves the blank wherever it is', () => {
		expect(answerOf(blank({ a: 7, op: '+', b: null }, { a: 12 }))).toBe(5);
		expect(answerOf(blank({ a: null, op: '+', b: 7 }, { a: 12 }))).toBe(5);
		expect(answerOf(blank({ a: null, op: '-', b: 4 }, { a: 9 }))).toBe(13);
		expect(answerOf(blank({ a: 13, op: '-', b: null }, { a: 6 }))).toBe(7);
		expect(answerOf(blank({ a: 12 }, { a: 7, op: '+', b: null }))).toBe(5);
		expect(answerOf(blank({ a: 5, op: '+', b: 3 }, { a: 4, op: '+', b: null }))).toBe(4);
		expect(answerOf(blank({ a: null }, { a: 8 }))).toBe(8);
		expect(answerOf({ type: 'story', join: false, change: 4, end: 9, story: 0 })).toBe(13);
		// Works beyond the old 0–40 brute-force loop.
		expect(answerOf(blank({ a: 50, op: '+', b: null }, { a: 120 }))).toBe(70);
	});

	it('grades true or false as 1 or 0', () => {
		const tf = (left: object, right: object) => ({ type: 'true-false', left, right }) as EqProblem;
		expect(answerOf(tf({ a: 8 }, { a: 8 }))).toBe(1);
		expect(answerOf(tf({ a: 8 }, { a: 5, op: '+', b: 3 }))).toBe(1);
		expect(answerOf(tf({ a: 5, op: '+', b: 3 }, { a: 4, op: '+', b: 4 }))).toBe(1);
		expect(answerOf(tf({ a: 5, op: '+', b: 3 }, { a: 8, op: '+', b: 2 }))).toBe(0);
	});

	it('diagnoses = read as «the answer is», adding everything and subtracting the wrong way', () => {
		expect(diagnoseEquality(blank({ a: 7, op: '+', b: null }, { a: 12 }), 19)).toBe('equality:answer-is');
		expect(diagnoseEquality(blank({ a: 12 }, { a: 7, op: '+', b: null }), 19)).toBe('equality:answer-is');
		expect(diagnoseEquality(blank({ a: 5, op: '+', b: 3 }, { a: 4, op: '+', b: null }), 8)).toBe('equality:answer-is');
		expect(diagnoseEquality(blank({ a: 5, op: '+', b: 3 }, { a: 4, op: '+', b: null }), 12)).toBe('equality:add-all');
		expect(diagnoseEquality(blank({ a: null, op: '-', b: 4 }, { a: 9 }), 5)).toBe('equality:wrong-way');
		expect(diagnoseEquality(blank({ a: 13, op: '-', b: null }, { a: 6 }), 19)).toBe('equality:wrong-way');
		expect(diagnoseEquality({ type: 'story', join: true, change: 5, end: 12, story: 0 }, 17)).toBe('equality:answer-is');
		expect(diagnoseEquality({ type: 'story', join: false, change: 4, end: 9, story: 0 }, 5)).toBe('equality:wrong-way');
		expect(diagnoseEquality(blank({ a: 7, op: '+', b: null }, { a: 12 }), 6)).toBe('equality:off-by-one');
		expect(diagnoseEquality(blank({ a: 7, op: '+', b: null }, { a: 12 }), 2)).toBe('equality:unknown');
	});

	it('diagnoses true-or-false answers that read = as «the answer is»', () => {
		const tf = (left: object, right: object) => ({ type: 'true-false', left, right }) as EqProblem;
		expect(diagnoseEquality(tf({ a: 8 }, { a: 5, op: '+', b: 3 }), 0)).toBe('equality:answer-is');
		expect(diagnoseEquality(tf({ a: 5, op: '+', b: 3 }, { a: 4, op: '+', b: 4 }), 0)).toBe('equality:answer-is');
		expect(diagnoseEquality(tf({ a: 5, op: '+', b: 3 }, { a: 8, op: '+', b: 2 }), 1)).toBe('equality:answer-is');
		expect(diagnoseEquality(tf({ a: 5, op: '+', b: 3 }, { a: 9 }), 1)).toBe('equality:unknown');
	});
});

describe('generators', () => {
	const numbers = (p: EqProblem) => sides(p).flatMap((s) => [s.a, s.b].filter((n): n is number => typeof n === 'number'));

	it('make blanks with one whole answer from 1 to 20, numbers within 20, and graded as no mistake', () => {
		const bad: unknown[] = [];
		for (const form of BLANK_FORMS)
			for (let seed = 0; seed < 300; seed++) {
				const p = generateBlank(seed, form);
				const x = answerOf(p);
				const [l, r] = sides(p);
				const ok =
					x >= 1 &&
					x <= 20 &&
					numbers(p).every((n) => n >= 1 && n <= 20) &&
					sideValue(l, x) === sideValue(r, x) &&
					sideValue(l, x) <= 20 &&
					diagnoseEquality(p, x) === 'equality:unknown';
				let others = 0;
				for (let y = 0; y <= 40; y++) if (y !== x && sideValue(l, y) === sideValue(r, y)) others++;
				if (!ok || others > 0) bad.push({ form, seed, p });
			}
		expect(bad).toEqual([]);
	});

	it('make true-or-false items that are clearly true or clearly false, as asked', () => {
		for (const form of TF_FORMS)
			for (const truth of [true, false])
				for (let seed = 0; seed < 300; seed++) {
					const p = generateTrueFalse(seed, form, truth);
					expect(isTrue(p)).toBe(truth);
					for (const n of numbers(p)) expect(n >= 1 && n <= 20).toBe(true);
					for (const s of sides(p)) expect(sideValue(s)).toBeGreaterThanOrEqual(1);
					const [l, r] = sides(p);
					if (form !== 'same') expect(JSON.stringify(l)).not.toBe(JSON.stringify(r));
				}
	});

	it('make missing-start stories with plural amounts and a start within 20', () => {
		for (const join of [true, false])
			for (let seed = 0; seed < 300; seed++) {
				const p = generateStory(seed, join);
				if (p.type !== 'story') throw new Error();
				expect(p.change).toBeGreaterThanOrEqual(2);
				expect(p.end).toBeGreaterThanOrEqual(2);
				expect(answerOf(p)).toBeGreaterThanOrEqual(2);
				expect(answerOf(p)).toBeLessThanOrEqual(20);
				expect(storyText(p)).toContain(String(p.change));
				expect(storyText(p)).toContain(String(p.end));
			}
	});
});
