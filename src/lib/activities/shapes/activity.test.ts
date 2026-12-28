import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import { shapeCode, type ShapeProblem } from '$lib/math/shapes';
import { shapes } from './activity';

const at = (p: ShapeProblem, answer: number) => feedbackFor(shapes, p, { answer, attempt: 1, support: 'independent', work: null });
const sq = (rot = 0) => ({ kind: 'cuadrado' as const, w: 1, h: 1, rot });

describe('shapes Activity', () => {
	it('prefixes every Diagnosed mistake id', () => {
		for (const m of shapes.mistakes) expect(m).toMatch(/^shapes:/);
	});

	it('marks the right answer correct', () => {
		expect(at({ type: 'name', shape: sq(), options: ['cuadrado', 'rectangulo', 'rombo'] }, shapeCode('cuadrado'))).toEqual({ kind: 'correct' });
		expect(at({ type: 'count', shape: sq(), what: 'vertices' }, 4)).toEqual({ kind: 'correct' });
	});

	it('hints that a turned square is still a square', () => {
		const f = at({ type: 'name', shape: sq(45), options: ['cuadrado', 'rectangulo', 'rombo'] }, shapeCode('rombo'));
		expect(f).toMatchObject({ kind: 'hint', mistake: 'shapes:tilted-square' });
		if (f.kind === 'hint') expect(f.text).toContain('gir');
	});

	it('hints at equal sides for square and rectangle', () => {
		const f = at({ type: 'name', shape: sq(), options: ['cuadrado', 'rectangulo', 'rombo'] }, shapeCode('rectangulo'));
		expect(f).toMatchObject({ kind: 'hint', mistake: 'shapes:square-rectangle' });
		if (f.kind === 'hint') expect(f.text).toContain('iguales');
	});

	it('explains with the shape name and its sides', () => {
		expect(shapes.worked({ type: 'count', shape: { kind: 'hexagono', w: 1, h: 1, rot: 0 }, what: 'lados' })).toContain('6 lados');
		expect(shapes.worked({ type: 'object', object: 'ceda', options: ['triangulo', 'cuadrado', 'circulo'] })).toContain('triángulo');
	});

	it('offers a Refuerzo demo for every problem', () => {
		expect(shapes.refuerzo?.({ type: 'count', shape: sq(), what: 'lados' })).toMatchObject({ kind: 'explore' });
		expect(shapes.refuerzo?.({ type: 'odd', shapes: [sq(), sq(), sq(30), { kind: 'rectangulo', w: 1, h: 0.5, rot: 0 }] })).toMatchObject({
			kind: 'explore'
		});
	});
});
