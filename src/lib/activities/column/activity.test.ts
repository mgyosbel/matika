import { describe, expect, it } from 'vitest';
import { answerOf, COLUMN_MISTAKES, generateBlocks, generateColumn, generateSplit, generateStory, generateTens, type ColumnProblem } from '$lib/math/column';
import { column } from './activity';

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
		for (const p of problems)
			for (const m of COLUMN_MISTAKES)
				for (const s of SUPPORTS) {
					const h = column.hint(p, m, s);
					expect(h.length).toBeGreaterThan(10);
					expect(h).not.toMatch(/\b(mira|toca|dibujo|bloques|barras|cubos|marco)\b/i);
					expect(h).not.toContain(`= ${answerOf(p)}`);
				}
	});

	it('works every problem out to its answer', () => {
		for (const p of problems) expect(column.worked(p)).toContain(`¡Son ${answerOf(p)}!`);
	});

	it('uses true singulars, no emoji and no misconception in any text', () => {
		const texts = problems.flatMap((p) => [
			column.worked(p),
			...COLUMN_MISTAKES.flatMap((m) => SUPPORTS.map((s) => column.hint(p, m, s))),
			(column.refuerzo!(p) as { text: string }).text
		]);
		texts.push(column.checkInText);
		for (const t of texts) {
			expect(t).not.toMatch(/\p{Extended_Pictographic}/u);
			expect(t).not.toMatch(/\b1 (decenas|unidades|cubos|barras)\b/);
			expect(t).not.toMatch(/\b(0|[2-9]|\d\d) (decena|unidad)\b(?!es)/);
			expect(t).not.toMatch(/=\s*(dice|da) cuánto|después del =/);
		}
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
