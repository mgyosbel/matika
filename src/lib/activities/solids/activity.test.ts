import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import { nameCode, optionCode, SOLIDS, type SolidKind, type SolidProblem } from '$lib/math/solids';
import { describeSolid, solids, workedSolids } from './activity';

const at = (p: SolidProblem, answer: number) => feedbackFor(solids, p, { answer, attempt: 1, support: 'independent', work: null });
const d = (kind: SolidKind) => ({ kind, size: 1, ratio: 1, mirror: false });

describe('solids Activity', () => {
	it('prefixes every Diagnosed mistake id', () => {
		for (const m of solids.mistakes) expect(m).toMatch(/^solids:/);
	});

	it('accepts "prisma" for a cube', () => {
		expect(at({ type: 'name', solid: d('cubo'), options: ['cubo', 'piramide', 'cuadrado'] }, nameCode('prisma'))).toEqual({ kind: 'correct' });
	});

	it('hints that a square is flat when a cube is called a square', () => {
		const f = at({ type: 'name', solid: d('cubo'), options: ['cubo', 'piramide', 'cuadrado'] }, optionCode('cuadrado'));
		expect(f).toMatchObject({ kind: 'hint', mistake: 'solids:flat-shape' });
		if (f.kind === 'hint') expect(f.text).toContain('plana');
	});

	it('says a cylinder has 2 flat faces and 1 curved surface, and uses "cara" only for flat ones', () => {
		expect(describeSolid('cilindro')).toContain('2 caras planas');
		expect(describeSolid('cilindro')).toContain('una superficie curva');
		for (const k of SOLIDS) expect(describeSolid(k)).not.toMatch(/cara curva|caras curvas/);
		expect(describeSolid('cubo')).toContain('prisma');
	});

	it('explains rolling and faces', () => {
		expect(workedSolids({ type: 'rolls', solid: d('esfera') })).toMatch(/^Sí rueda/);
		expect(workedSolids({ type: 'rolls', solid: d('piramide') })).toMatch(/^No rueda/);
		expect(workedSolids({ type: 'face', solid: d('cubo'), options: [] })).toContain('cuadrado');
	});

	it('offers a Refuerzo demo for every problem type', () => {
		const ps: SolidProblem[] = [
			{ type: 'name', solid: d('cono'), options: [] },
			{ type: 'rolls', solid: d('cubo') },
			{ type: 'surfaces', solid: d('esfera') },
			{ type: 'face', solid: d('cubo'), options: [] },
			{ type: 'object', object: 'lata', options: [] },
			{ type: 'odd', solids: [d('cono'), d('cono'), d('cilindro'), d('cono')] }
		];
		for (const p of ps) expect(solids.refuerzo?.(p)).toMatchObject({ kind: 'explore' });
	});
});
