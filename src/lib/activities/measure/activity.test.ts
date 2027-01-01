import { describe, expect, it } from 'vitest';
import type { MeasureProblem } from '$lib/math/measure';
import { measure, options, question } from './activity';

const hint = (p: MeasureProblem, answer: number) => measure.hint(p, measure.diagnose(p, { support: 'independent', work: null, answer }), 'independent');

const aligned: MeasureProblem = { type: 'compare', dim: 'length', things: ['lapiz', 'cinta'], sizes: [8, 5], starts: [0, 0], ask: 'more' };
const unaligned: MeasureProblem = { ...aligned, starts: [0, 6] };

describe('measure Activity', () => {
	it('asks with the right gender and words', () => {
		expect(question(aligned)).toBe('¿Qué es más largo?');
		expect(question({ ...aligned, dim: 'height', things: ['torre', 'farola'], ask: 'less' })).toBe('¿Qué es más bajo?');
		expect(question({ type: 'count', thing: 'mesa', unit: 'palmo', size: 5 })).toBe('¿Cuántos palmos mide la mesa?');
		expect(question({ type: 'capacity-count', thing: 'cubo', glasses: 8 })).toBe('¿Cuántos vasos de agua caben en el cubo?');
		expect(question({ type: 'weigh', things: ['globo', 'goma'], ask: 'less' })).toBe('¿Qué pesa menos?');
	});

	it('labels options with the article, by answer index, and has none for numbers', () => {
		expect(options(aligned)).toEqual(['El lápiz', 'La cinta']);
		expect(options({ ...aligned, dim: 'height', things: ['torre', 'farola'] })).toEqual(['La torre', 'La farola']);
		expect(options({ type: 'which-right', thing: 'lapiz', unit: 'clip', size: 5, wrong: 'gaps', off: 1, right: 0 })).toEqual(['Lucía', 'Hugo']);
		expect(options({ type: 'unit-size', thing: 'cinta', cubitos: 8, units: ['clip', 'cubito'], ask: 'more' })).toEqual(['Clips', 'Cubitos']);
		expect(options({ type: 'count', thing: 'lapiz', unit: 'clip', size: 4 })).toBeNull();
	});

	it('works examples out step by step', () => {
		expect(measure.worked(aligned)).toBe('Empiezan en la misma raya. El lápiz llega más lejos: es más largo. La cinta es más corta.');
		expect(measure.worked(unaligned)).toContain('El lápiz mide 8 cuadritos y la cinta 5');
		expect(measure.worked({ type: 'count', thing: 'lapiz', unit: 'clip', size: 3 })).toBe('Contamos los clips, uno a uno: 1, 2, 3. El lápiz mide 3 clips.');
		expect(measure.worked({ type: 'weigh', things: ['globo', 'goma'], ask: 'more' })).toBe(
			'La balanza baja del lado de la goma: la goma pesa más y el globo pesa menos.'
		);
		expect(measure.worked({ type: 'capacity', things: ['cubo', 'botella'], glasses: [8, 2], ask: 'less' })).toBe(
			'El cubo llena 8 vasos y la botella 2 vasos. En el cubo cabe más agua; en la botella cabe menos.'
		);
	});

	it('maps each wrong answer to a true hint', () => {
		expect(hint(aligned, 1)).toBe('La cinta es más corta. Te preguntan qué es más largo. Como empiezan en la misma raya, es más largo el que llega más lejos.');
		expect(hint(unaligned, 1)).toMatch(/^No empiezan en el mismo sitio/);
		const shorter = hint({ ...unaligned, ask: 'less' }, 0);
		expect(shorter).toMatch(/^El lápiz es más largo\. Te preguntan qué es más corto\. No empiezan/);
		expect(shorter).not.toContain('misma raya');
		expect(hint({ type: 'count', thing: 'lapiz', unit: 'clip', size: 4 }, 5)).toMatch(/^Casi\. Señala cada clip/);
		expect(hint({ type: 'which-right', thing: 'lapiz', unit: 'clip', size: 5, wrong: 'gaps', off: 1, right: 0 }, 1)).toMatch(
			/^Hugo deja huecos entre los clips/
		);
		expect(hint({ type: 'unit-size', thing: 'cinta', cubitos: 8, units: ['clip', 'cubito'], ask: 'more' }, 0)).toMatch(/más cubitos que clips/);
		expect(hint({ type: 'weigh', things: ['globo', 'goma'], ask: 'more' }, 0)).toMatch(/^Ser más grande no es pesar más/);
		expect(hint({ type: 'weigh', things: ['goma', 'mochila'], ask: 'more' }, 0)).toMatch(/^Mira la balanza/);
		expect(hint({ type: 'capacity', things: ['cubo', 'botella'], glasses: [8, 2], ask: 'more' }, 1)).toMatch(/^Te preguntan en qué cabe más agua/);
	});

	it('offers a Refuerzo demo matched to the problem', () => {
		expect(measure.refuerzo!(unaligned)).toMatchObject({ kind: 'explore', widget: { type: 'align' } });
		expect(measure.refuerzo!({ type: 'weigh', things: ['globo', 'goma'], ask: 'more' })).toMatchObject({ widget: { type: 'balance' } });
		expect(measure.refuerzo!({ type: 'capacity-count', thing: 'jarra', glasses: 5 })).toMatchObject({ widget: { type: 'pour', glasses: 5 } });
	});
});
