import { describe, expect, it } from 'vitest';
import {
	answerOf,
	carries,
	COLUMN_MISTAKES,
	generateBlocks,
	generateCarryBlocks,
	generateCarryColumn,
	generateCarrySplit,
	generateCarryStory,
	generateColumn,
	generateSplit,
	generateStory,
	generateTens,
	type ColumnProblem
} from '$lib/math/column';
import { column } from './activity';
import { expectNoMatch } from '$lib/testing/texts';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const problems: ColumnProblem[] = Array.from({ length: 60 }, (_, s) =>
	(['+', '-'] as const).flatMap((op) => [
		generateBlocks(s, op),
		generateColumn(s, op, 1),
		generateColumn(s, op, 2),
		generateTens(s, op),
		generateSplit(s, op),
		generateStory(s, op)
	])
).flat();
const carried: ColumnProblem[] = Array.from({ length: 60 }, (_, s) => [
	generateCarryBlocks(s),
	generateCarryColumn(s, 1),
	generateCarryColumn(s, 2),
	generateCarryColumn(s, 2, false),
	generateCarrySplit(s),
	generateCarryStory(s)
]).flat();
problems.push(...carried);

/** Evaluates «3 + 2 + 1» or «8 − 3». */
const evaluate = (e: string) =>
	e
		.split(' ')
		.reduce((acc, t, i, xs) => (i === 0 ? Number(t) : t === '+' || t === '−' ? acc : xs[i - 1] === '+' ? acc + Number(t) : acc - Number(t)), 0);
const EXPR = /\d+(?: [+−] \d+)+/;

describe('column Activity', () => {
	it('grades and keys', () => {
		const p: ColumnProblem = { type: 'column', op: '+', a: 34, b: 25 };
		expect(column.isCorrect(p, 59)).toBe(true);
		expect(column.isCorrect(p, 58)).toBe(false);
		expect(column.key(p)).not.toBe(column.key({ ...p, type: 'split' }));
		expect(column.mistakes).toEqual(COLUMN_MISTAKES);
	});

	it('diagnoses the issue’s mistakes', () => {
		const p: ColumnProblem = { type: 'column', op: '+', a: 34, b: 5 };
		expect(column.diagnose(p, { answer: 84, support: 'guided', work: null })).toBe('column:misaligned');
	});

	it('gives hints that hold at every support level: no picture, no answer given away', () => {
		const bad: string[] = [];
		for (const p of problems)
			for (const m of COLUMN_MISTAKES)
				for (const s of SUPPORTS) {
					const h = column.hint(p, m, s);
					if (h.length <= 10 || /\b(mira|toca|dibujo|bloques|barras|cubos|marco)\b/i.test(h) || h.includes(`= ${answerOf(p)}`)) bad.push(h);
				}
		expect(bad).toEqual([]);
	});

	it('gives hint arithmetic that adds up to the right answer, across seeds', () => {
		for (const p of problems) {
			const h = column.hint(p, 'column:unknown', 'independent');
			const units = h.match(new RegExp(`unidades: (${EXPR.source})`));
			const tens = h.match(new RegExp(`decenas: (${EXPR.source})`));
			if (units && tens) expect(10 * evaluate(tens[1]) + evaluate(units[1]) - (carries(p.op, p.a, p.b) ? 10 : 0), h).toBe(answerOf(p));
			const split = h.match(new RegExp(`unidades: (${EXPR.source}) y (${EXPR.source})`));
			if (split) expect(evaluate(split[1]) + evaluate(split[2]), h).toBe(answerOf(p));
			if (carries(p.op, p.a, p.b)) {
				expect(units || split, h).toBeTruthy();
				for (const m of ['column:forgot-carry', 'column:off-by-ten'] as const) {
					const t = column.hint(p, m, 'independent').match(new RegExp(`decenas: (${EXPR.source})`));
					expect(t && evaluate(t[1]), m).toBe(Math.floor(answerOf(p) / 10));
				}
			}
		}
	});

	it('writes only true sums in worked examples', () => {
		for (const p of problems)
			for (const m of column.worked(p).matchAll(new RegExp(`(${EXPR.source}) = (\\d+)`, 'g'))) expect(evaluate(m[1]), m[0]).toBe(Number(m[2]));
	});

	it('explains the carry: the small 1 goes to the tens', () => {
		const p: ColumnProblem = { type: 'column', op: '+', a: 25, b: 38 };
		expect(column.worked(p)).toBe(
			'25 + 38. En las unidades, 5 + 8 = 13: son 1 decena y 3 unidades. Escribimos el 3 y nos llevamos 1 a las decenas. En las decenas, 2 + 3 + 1 = 6. ¡Son 63!'
		);
		expect(column.hint(p, 'column:forgot-carry', 'guided')).toContain('2 + 3 + 1');
		expect(column.hint(p, 'column:units-two-digits', 'guided')).toContain('solo cabe una cifra');
		expect(column.hint({ type: 'column', op: '+', a: 47, b: 8 }, 'column:carry-wrong-column', 'guided')).toContain('4 + 1');
	});

	it('tells the truth about the tens on a carry sum, whichever way the answer is off by ten', () => {
		for (const p of carried.filter((q) => carries(q.op, q.a, q.b))) {
			const c = answerOf(p);
			const hintFor = (answer: number) => column.hint(p, column.diagnose(p, { answer, support: 'independent', work: null }), 'independent');
			if (c - 10 !== p.a - p.b) expect(hintFor(c - 10)).toMatch(/te llevas 1 decena/);
			const over = hintFor(c + 10);
			expect(over).toMatch(/te sobra una decena/);
			expect(over).not.toMatch(/también/);
		}
	});

	it('only mentions columns in the carry hints of column problems', () => {
		for (const p of carried.filter((q) => q.type !== 'column'))
			for (const m of ['column:forgot-carry', 'column:units-two-digits', 'column:carry-wrong-column', 'column:off-by-ten', 'column:unknown'] as const)
				expect(column.hint(p, m, 'guided')).not.toMatch(/columna/);
	});

	it('works every problem out to its answer', () => {
		for (const p of problems) expect(column.worked(p)).toContain(`¡Son ${answerOf(p)}!`);
	});

	it('avoids «Juntamos 0 y …» when tens cancel in a split subtraction', () => {
		const w = column.worked({ type: 'split', op: '-', a: 57, b: 53 });
		expect(w).toBe('57 − 53. Separamos en decenas y unidades: 50 − 50 = 0 y 7 − 3 = 4. No quedan decenas, solo 4. ¡Son 4!');
		expect(w).not.toContain('Juntamos 0');
	});

	it('uses true singulars, no emoji and no misconception in any text', () => {
		const texts = problems.flatMap((p) => [
			column.worked(p),
			...COLUMN_MISTAKES.flatMap((m) => SUPPORTS.map((s) => column.hint(p, m, s))),
			(column.refuerzo!(p) as { text: string }).text
		]);
		texts.push(column.checkInText);
		expectNoMatch(
			texts,
			/\p{Extended_Pictographic}/u,
			/\b1 (decenas|unidades|cubos|barras)\b/,
			/\b(0|[2-9]|\d\d) (decena|unidad)\b(?!es)/,
			/=\s*(dice|da) cuánto|después del =/,
		);
	});

	it('names the misaligned digit as units', () => {
		const h = column.hint({ type: 'column', op: '+', a: 34, b: 5 }, 'column:misaligned', 'independent');
		expect(h).toContain('5 unidades');
		expect(h).toContain('debajo de las unidades');
	});

	it('offers a blocks Refuerzo that must be played through', () => {
		const r = column.refuerzo!({ type: 'column', op: '-', a: 48, b: 23 });
		expect(r).toMatchObject({ kind: 'explore', widget: { type: 'blocks', op: '-', a: 48, b: 23 } });
		expect(column.demoNeedsDone!({ type: 'blocks', op: '+', a: 1, b: 1 })).toBe(true);
		expect(column.demoNeedsDone!({ type: 'column', op: '+', a: 1, b: 1 })).toBe(false);
	});
});
