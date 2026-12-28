import { describe, expect, it } from 'vitest';
import { feedbackFor, workedExplanation } from './feedback';

const p = { minuend: 52, subtrahend: 27 };
const good = { crossed: [1], reduced: { 1: 4 } };
const none = { crossed: [], reduced: {} };

describe('feedbackFor', () => {
	it('marks the right answer correct', () => {
		expect(feedbackFor(p, { answer: 25, attempt: 1, support: 'independent', marks: none })).toEqual({ kind: 'correct' });
	});

	it('gives a mistake-specific hint on the first try', () => {
		const f = feedbackFor({ minuend: 62, subtrahend: 28 }, { answer: 44, attempt: 1, support: 'independent', marks: none });
		expect(f).toMatchObject({ kind: 'hint', mistake: 'forgot-to-reduce' });
	});

	it('gives a Worked explanation on the second wrong try', () => {
		expect(feedbackFor(p, { answer: 35, attempt: 2, support: 'independent', marks: none }).kind).toBe('worked');
	});

	describe('Guided support', () => {
		it('requires the marks before checking the answer, without spending an attempt', () => {
			expect(feedbackFor(p, { answer: 25, attempt: 1, support: 'guided', marks: none })).toMatchObject({
				kind: 'marks',
				check: 'missing-cross'
			});
		});

		it('checks the answer once the marks are right', () => {
			expect(feedbackFor(p, { answer: 25, attempt: 1, support: 'guided', marks: good })).toEqual({ kind: 'correct' });
		});
	});

	describe('Independent support', () => {
		it('accepts a right answer with no marks (regrouping done mentally)', () => {
			expect(feedbackFor(p, { answer: 25, attempt: 1, support: 'independent', marks: none }).kind).toBe('correct');
		});

		it('blames a wrong reduced digit when the answer is wrong', () => {
			const marks = { crossed: [1], reduced: { 1: 5 } };
			expect(feedbackFor(p, { answer: 35, attempt: 1, support: 'independent', marks })).toMatchObject({
				kind: 'hint',
				mistake: 'wrong-reduced'
			});
		});
	});

	it('Paper Steps check only the answer', () => {
		expect(feedbackFor(p, { answer: 25, attempt: 1, support: 'paper', marks: none }).kind).toBe('correct');
	});
});

describe('workedExplanation', () => {
	it('walks through the Regrouping', () => {
		expect(workedExplanation(p)).toContain('quedan 4 decenas y 12 unidades');
		expect(workedExplanation(p)).toContain('¡Son 25!');
	});
});

describe('workedExplanation with more digits', () => {
	it('walks through two Regroupings in 3 digits', () => {
		const t = workedExplanation({ minuend: 432, subtrahend: 178 });
		expect(t).toContain('4 centenas, 3 decenas y 2 unidades');
		expect(t).toContain('12 − 8 = 4');
		expect(t).toContain('12 − 7 = 5');
		expect(t).toContain('3 − 1 = 2');
		expect(t).toContain('¡Son 254!');
	});

	it('handles 4 digits and formats with a thin space', () => {
		const t = workedExplanation({ minuend: 5324, subtrahend: 1186 });
		expect(t).toContain('5 millares');
		expect(t).toContain('¡Son 4\u202f138!');
	});
});

describe('hints for 3–4 digits', () => {
	it('names the wrong-column mistake', () => {
		const f = feedbackFor({ minuend: 463, subtrahend: 127 }, { answer: 246, attempt: 1, support: 'independent', marks: none });
		expect(f).toMatchObject({ kind: 'hint', mistake: 'wrong-column' });
	});
});
