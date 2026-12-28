import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import { STEPS, TILES, type PatternProblem } from '$lib/math/patterns';
import { signed } from '$lib/math/format';
import { pattern, tilesCount } from './activity';

const at = (p: PatternProblem, answer: number) => feedbackFor(pattern, p, { answer, attempt: 1, support: 'independent', work: null });
const [A, B, C] = TILES.shape;

describe('pattern Activity', () => {
	it('prefixes every Diagnosed mistake id', () => {
		for (const m of pattern.mistakes) expect(m).toMatch(/^pattern:/);
	});

	it('hints at the repeating part when the last shape is repeated', () => {
		const f = at({ type: 'shape-next', core: [A, B, B], length: 6, options: [A, B, C] }, 1);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'pattern:repeat-last' });
		if (f.kind === 'hint') expect(f.text).toContain('trozo que se repite');
	});

	it('hints at the direction, for a series going up or down', () => {
		for (const step of STEPS) {
			const p = { type: 'number-next' as const, start: 50, step, length: 4, ahead: 1 };
			const f = at(p, 50 + step * 2);
			expect(f).toMatchObject({ kind: 'hint', mistake: 'pattern:wrong-direction' });
			if (f.kind === 'hint') expect(f.text).toMatch(/subiendo o bajando/);
		}
	});

	it('counts the jumps with the right number', () => {
		const f = at({ type: 'number-next', start: 10, step: 10, length: 4, ahead: 3 }, 80);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'pattern:off-by-step' });
		if (f.kind === 'hint') expect(f.text).toContain('3 saltos');
	});

	it('explains the next number, a later one, a missing one and the rule', () => {
		expect(pattern.worked({ type: 'number-next', start: 20, step: -2, length: 4, ahead: 1 })).toBe('La serie baja de 2 en 2: 14 − 2 = 12.');
		expect(pattern.worked({ type: 'number-next', start: 5, step: 5, length: 4, ahead: 2 })).toContain('25, 30. El segundo es el 30.');
		expect(pattern.worked({ type: 'number-missing', start: 7, step: 2, length: 5, hole: 0 })).toContain('9 − 2 = 7');
		expect(pattern.worked({ type: 'rule', start: 9, step: -1, length: 4, options: [-1, 1, -2] })).toContain('Es −1.');
		expect(pattern.worked({ type: 'shape-missing', core: [A, B], length: 6, hole: 3, options: [A, B, C] })).toContain('en el hueco va un triángulo azul');
	});

	it('uses singular and plural correctly', () => {
		expect(tilesCount(1, A)).toBe('1 círculo rojo');
		expect(tilesCount(2, B)).toBe('2 triángulos azules');
		expect(pattern.worked({ type: 'shape-count', core: [A, B, B], length: 9, target: A })).toContain('hay 1 círculo rojo: 1 + 1 + 1 = 3');
		expect(signed(-2)).toBe('−2');
	});

	it('offers a Refuerzo demo within 0–100 for every problem', () => {
		const r = pattern.refuerzo?.({ type: 'rule', start: 94, step: 2, length: 4, options: [2, -2, 5] });
		expect(r).toMatchObject({ kind: 'explore', widget: { type: 'grow-numbers', total: 4 } });
		expect(pattern.refuerzo?.({ type: 'shape-count', core: [A, B], length: 6, target: B })).toMatchObject({ widget: { type: 'grow-shapes' } });
	});
});
