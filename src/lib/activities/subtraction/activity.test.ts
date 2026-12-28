import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import { subtraction, workedExplanation } from './activity';

const p = { minuend: 52, subtrahend: 27 };
const good = { crossed: [1], reduced: { 1: 4 } };
const none = { crossed: [], reduced: {} };

describe('feedbackFor', () => {
	it('marks the right answer correct', () => {
		expect(feedbackFor(subtraction, p, { answer: 25, attempt: 1, support: 'independent', work: none })).toEqual({ kind: 'correct' });
	});

	it('gives a mistake-specific hint on the first try', () => {
		const f = feedbackFor(subtraction, { minuend: 62, subtrahend: 28 }, { answer: 44, attempt: 1, support: 'independent', work: none });
		expect(f).toMatchObject({ kind: 'hint', mistake: 'forgot-to-reduce' });
	});

	it('gives a Worked explanation on the second wrong try', () => {
		expect(feedbackFor(subtraction, p, { answer: 35, attempt: 2, support: 'independent', work: none }).kind).toBe('worked');
	});

	describe('Guided support', () => {
		it('requires the marks before checking the answer, without spending an attempt', () => {
			expect(feedbackFor(subtraction, p, { answer: 25, attempt: 1, support: 'guided', work: none })).toMatchObject({
				kind: 'prompt',
				text: 'Primero, ¿hay bastantes unidades? Si no, tacha la decena: toca o raya la cifra.'
			});
		});

		it('checks the answer once the marks are right', () => {
			expect(feedbackFor(subtraction, p, { answer: 25, attempt: 1, support: 'guided', work: good })).toEqual({ kind: 'correct' });
		});
	});

	describe('Independent support', () => {
		it('accepts a right answer with no marks (regrouping done mentally)', () => {
			expect(feedbackFor(subtraction, p, { answer: 25, attempt: 1, support: 'independent', work: none }).kind).toBe('correct');
		});

		it('blames a wrong reduced digit when the answer is wrong', () => {
			const marks = { crossed: [1], reduced: { 1: 5 } };
			expect(feedbackFor(subtraction, p, { answer: 35, attempt: 1, support: 'independent', work: marks })).toMatchObject({
				kind: 'hint',
				mistake: 'wrong-reduced'
			});
		});
	});

	it('Paper Steps check only the answer', () => {
		expect(feedbackFor(subtraction, p, { answer: 25, attempt: 1, support: 'paper', work: none }).kind).toBe('correct');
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

	it('handles 4 digits and formats with no separator', () => {
		const t = workedExplanation({ minuend: 5324, subtrahend: 1186 });
		expect(t).toContain('5 millares');
		expect(t).toContain('¡Son 4138!');
	});
});

describe('hints for 3–4 digits', () => {
	it('names the wrong-column mistake', () => {
		const f = feedbackFor(subtraction, { minuend: 463, subtrahend: 127 }, { answer: 246, attempt: 1, support: 'independent', work: none });
		expect(f).toMatchObject({ kind: 'hint', mistake: 'wrong-column' });
	});
});

describe('subtraction Activity', () => {
	it('reports every Diagnosed mistake it can give, including those logged before Activities', () => {
		expect([...subtraction.mistakes].sort()).toEqual(
			[
				'forgot-to-reduce',
				'smaller-from-larger',
				'unknown',
				'wrong-column',
				'wrong-reduced',
				'subtraction:skipped-hundred',
				'subtraction:ten-not-nine'
			].sort()
		);
	});

	it('offers blocks as Refuerzo up to 3 digits only', () => {
		expect(subtraction.refuerzo!({ minuend: 452, subtrahend: 127 })).toEqual({
			kind: 'explore',
			text: 'Vamos a verlo con cubitos. Tenemos 452 y quitamos 127.',
			widget: { type: 'blocks', minuend: 452, subtrahend: 127 }
		});
		expect(subtraction.refuerzo!({ minuend: 5324, subtrahend: 1186 })).toBeNull();
	});

	it('guides only Guided Steps', () => {
		expect(subtraction.guide!(p, { support: 'guided', work: none })).toBe('1. ¿Hay bastantes unidades arriba? Si no, tacha una decena.');
		expect(subtraction.guide!(p, { support: 'independent', work: none })).toBeNull();
	});
});

describe('Chained regrouping (S7b)', () => {
	const z = { minuend: 403, subtrahend: 158 };

	it('explains breaking a hundred into tens, then a ten into units, never "quedan en -1"', () => {
		const t = workedExplanation(z);
		expect(t).not.toContain('-1');
		expect(t).toContain('en las decenas hay 0');
		expect(t).toContain('las centenas quedan en 3 y tenemos 10 decenas');
		expect(t).toContain('las decenas quedan en 9 y tenemos 13 unidades');
		expect(t).toContain('13 − 8 = 5');
		expect(t).toContain('9 − 5 = 4');
		expect(t).toContain('3 − 1 = 2');
		expect(t).toContain('¡Son 245!');
	});

	it('explains crossing two zeros', () => {
		const t = workedExplanation({ minuend: 5004, subtrahend: 1386 });
		expect(t).toContain('en las decenas y en las centenas hay 0');
		expect(t).toContain('los millares quedan en 4 y tenemos 10 centenas');
		expect(t).toContain('las centenas quedan en 9 y tenemos 10 decenas');
		expect(t).toContain('las decenas quedan en 9 y tenemos 14 unidades');
		expect(t).toContain('¡Son 3618!');
		expect(workedExplanation({ minuend: 1000, subtrahend: 267 })).toContain('¡Son 733!');
	});

	it('uses the singular for one of a place value', () => {
		expect(workedExplanation({ minuend: 1000, subtrahend: 267 })).toContain('1 millar, 0 centenas, 0 decenas y 0 unidades');
		expect(workedExplanation({ minuend: 1111, subtrahend: 222 })).toContain('1 millar, 1 centena, 1 decena y 1 unidad.');
		expect(workedExplanation({ minuend: 5324, subtrahend: 1186 })).toContain('5 millares, 3 centenas');
	});

	it('the skipped-hundred hint fits 4 digits too: break the first digit that is not 0', () => {
		for (const [m, s, answer] of [[403, 158, 345], [5004, 1386, 4618]]) {
			const f = feedbackFor(subtraction, { minuend: m, subtrahend: s }, { answer, attempt: 1, support: 'independent', work: none });
			expect(f).toMatchObject({ kind: 'hint', mistake: 'subtraction:skipped-hundred' });
			expect(f.kind === 'hint' && f.text).toContain('la primera cifra que no sea 0');
		}
	});

	it('hints the two zero mistakes', () => {
		const at = (answer: number) => feedbackFor(subtraction, z, { answer, attempt: 1, support: 'independent', work: none });
		expect(at(345)).toMatchObject({ kind: 'hint', mistake: 'subtraction:skipped-hundred' });
		expect(at(255)).toMatchObject({ kind: 'hint', mistake: 'subtraction:ten-not-nine' });
	});

	it('guides crossing past a zero', () => {
		expect(subtraction.prompt!(z, { support: 'guided', work: { crossed: [1], reduced: {} } })).toContain('0');
		expect(subtraction.prompt!(z, { support: 'guided', work: { crossed: [1, 2], reduced: {} } })).toContain('9');
		expect(subtraction.prompt!(z, { support: 'guided', work: { crossed: [1, 2], reduced: { 1: 9, 2: 3 } } })).toBeNull();
	});

	it('keeps S7a prompts unchanged when no zero lends', () => {
		expect(subtraction.prompt!({ minuend: 432, subtrahend: 178 }, { support: 'guided', work: none })).toBe(
			'Mira cada columna, empezando por las unidades. Si arriba hay menos que abajo, tacha la cifra de su izquierda.'
		);
	});
});

describe('number agreement with 1', () => {
	it('says «1 unidad» and «queda 1 decena» in the two-digit worked example', () => {
		expect(workedExplanation({ minuend: 21, subtrahend: 5 })).toBe(
			'Mira: 21 son 2 decenas y 1 unidad. Como 1 es menos que 5, rompemos una decena: queda 1 decena y 11 unidades. 11 − 5 = 6, y 1 − 0 = 1. ¡Son 16!'
		);
	});
});
