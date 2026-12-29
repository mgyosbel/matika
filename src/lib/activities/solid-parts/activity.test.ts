import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import { SOLID_PARTS_IDS, type SolidPartsProblem } from '$lib/math/solid-parts';
import { askOf, solidParts, workedSolidParts } from './activity';

const at = (p: SolidPartsProblem, answer: number, support: 'guided' | 'independent' | 'paper' = 'independent') =>
	feedbackFor(solidParts, p, { answer, attempt: 1, support, work: null });

describe('solidParts Activity', () => {
	it('prefixes every Diagnosed mistake id with solid-parts:', () => {
		for (const m of solidParts.mistakes) expect(m).toMatch(/^solid-parts:/);
	});

	it('returns hints that are valid at every Support level without leaking direction or "cara curva"', () => {
		const cases: [SolidPartsProblem, number, string][] = [
			[{ type: 'count', solid: 'cubo', part: 'caras' }, 3, 'solid-parts:only-visible'],
			[{ type: 'count', solid: 'cubo', part: 'aristas' }, 8, 'solid-parts:confused-part'],
			[{ type: 'count', solid: 'cilindro', part: 'caras' }, 3, 'solid-parts:curved-as-face'],
			[{ type: 'surfaces', solid: 'esfera' }, 0, 'solid-parts:curved-as-face'],
			[{ type: 'volume', l: 3, w: 2, h: 2 }, 6, 'solid-parts:front-face-only'],
			[{ type: 'volume', l: 3, w: 2, h: 2 }, 10, 'solid-parts:only-visible'],
			[{ type: 'count', solid: 'prisma-triangular', part: 'vertices' }, 1, 'solid-parts:unknown']
		];
		for (const [p, wrong, expected] of cases) {
			for (const support of ['guided', 'independent', 'paper'] as const) {
				const f = at(p, wrong, support);
				expect(f.kind).toBe('hint');
				if (f.kind === 'hint') {
					expect(f.mistake).toBe(expected);
					expect(f.text).not.toMatch(/cara curva|caras curvas/i);
					expect(f.text).not.toMatch(/más grande|más pequeño|demasiado alto|demasiado bajo/i);
				}
			}
		}
	});

	it('produces grammatically accurate Spanish questions and worked explanations', () => {
		expect(askOf({ type: 'count', solid: 'piramide-cuadrada', part: 'caras' })).toBe('¿Cuántas caras planas tiene la pirámide cuadrada?');
		expect(askOf({ type: 'count', solid: 'cubo', part: 'vertices' })).toBe('¿Cuántos vértices tiene el cubo?');
		expect(askOf({ type: 'surfaces', solid: 'cilindro' })).toBe('¿Cómo son las caras y superficies del cilindro?');
		expect(askOf({ type: 'surfaces', solid: 'esfera' })).toBe('¿Cómo son las caras y superficies de la esfera?');
		expect(askOf({ type: 'volume', l: 3, w: 2, h: 2 })).toBe('¿Cuántos cubos hay en total?');

		expect(workedSolidParts({ type: 'count', solid: 'cubo', part: 'caras' })).toContain('6 caras planas');
		expect(workedSolidParts({ type: 'count', solid: 'cono', part: 'caras' })).toContain('1 cara plana');
		expect(workedSolidParts({ type: 'count', solid: 'esfera', part: 'caras' })).toContain('0 caras planas');
		expect(workedSolidParts({ type: 'count', solid: 'cilindro', part: 'superficies_curvas' })).toContain('1 superficie curva');
		expect(workedSolidParts({ type: 'volume', l: 3, w: 2, h: 2 })).toContain('12 cubos');
		for (const id of SOLID_PARTS_IDS) {
			expect(workedSolidParts({ type: 'surfaces', solid: id })).not.toMatch(/cara curva|caras curvas/i);
		}
	});

	it('offers a Refuerzo demo for every problem type', () => {
		const ps: SolidPartsProblem[] = [
			{ type: 'count', solid: 'cubo', part: 'aristas' },
			{ type: 'count', solid: 'cilindro', part: 'caras' },
			{ type: 'surfaces', solid: 'cono' },
			{ type: 'volume', l: 3, w: 2, h: 2 }
		];
		for (const p of ps) expect(solidParts.refuerzo?.(p)).toMatchObject({ kind: 'explore' });
	});
});
