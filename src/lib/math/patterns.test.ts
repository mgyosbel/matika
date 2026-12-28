import { describe, expect, it } from 'vitest';
import {
	answerOf,
	consistentAnswers,
	CORES,
	diagnosePattern,
	generateNumberMissing,
	generateNumberNext,
	generateRule,
	generateShapeCount,
	generateShapeMissing,
	generateShapeNext,
	isCorrectPattern,
	numberTerms,
	sameTile,
	shapeSeries,
	STEPS,
	TILES,
	type PatternProblem
} from './patterns';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const [A, B, C, D] = TILES.shape;

describe('consistentAnswers', () => {
	it('finds the one continuation of a repeating series shown twice', () => {
		expect(consistentAnswers([A, B, A, B], 4)).toEqual([A]);
		expect(consistentAnswers([A, B, B, A, B, B], 6)).toEqual([A]);
	});

	it('finds several continuations when no part is shown twice', () => {
		expect(consistentAnswers([A, B, B], 3)).toEqual([]);
		expect(consistentAnswers([A, B, B, A], 4).length).not.toBe(1);
	});

	it('fills a hole from the repeats around it', () => {
		expect(consistentAnswers([A, null, C, A, B, C, A, B, C], 1)).toEqual([B]);
	});
});

describe('shape series', () => {
	const shapeProblems: PatternProblem[] = SEEDS.flatMap((s) =>
		CORES.flatMap((core) =>
			(['shape', 'colour'] as const).flatMap((mode) => [generateShapeNext(s, core, mode), generateShapeMissing(s, core, mode)])
		)
	);

	it('shows at least two full repeats, besides any hole', () => {
		for (const p of shapeProblems) {
			if (p.type === 'shape-next') expect(p.length).toBeGreaterThanOrEqual(2 * p.core.length);
			if (p.type === 'shape-missing') {
				const fullBefore = Math.floor(p.hole / p.core.length);
				const fullAfter = Math.floor((p.length - p.hole - 1) / p.core.length);
				expect(fullBefore + fullAfter).toBeGreaterThanOrEqual(2);
			}
		}
	});

	it('has exactly one possible answer for every series shown', () => {
		for (const p of shapeProblems) {
			if (p.type !== 'shape-next' && p.type !== 'shape-missing') continue;
			const series = shapeSeries(p);
			const at = p.type === 'shape-next' ? p.length : p.hole;
			const fits = consistentAnswers(series, at);
			expect(fits).toHaveLength(1);
			expect(sameTile(fits[0], p.options[answerOf(p)])).toBe(true);
		}
	});

	it('offers distinct options, only one of them right', () => {
		for (const p of shapeProblems) {
			if (p.type !== 'shape-next' && p.type !== 'shape-missing') continue;
			expect(p.options).toHaveLength(3);
			const keys = p.options.map((t) => `${t.shape}-${t.colour}`);
			expect(new Set(keys).size).toBe(3);
			expect(p.options.filter((_, i) => isCorrectPattern(p, i))).toHaveLength(1);
		}
	});

	it('uses circles of different colours in colour mode, and different shapes and colours in shape mode', () => {
		const c = generateShapeNext(3, 'ABC', 'colour');
		expect(new Set(c.core.map((t) => t.shape))).toEqual(new Set(['circulo']));
		// Red and green look alike with red/green colour blindness, so colour-only series never use green.
		expect(TILES.colour.map((t) => t.colour)).not.toContain('verde');
		const s = generateShapeNext(3, 'ABC', 'shape');
		expect(new Set(s.core.map((t) => t.shape)).size).toBe(3);
		expect(new Set(s.core.map((t) => t.colour)).size).toBe(3);
	});

	it('diagnoses repeating the last shape and the wrong period', () => {
		const p = { type: 'shape-next' as const, core: [A, B, B], length: 6, options: [A, B, D] };
		// A B B A B B → A; picking B repeats the last one.
		expect(answerOf(p)).toBe(0);
		expect(diagnosePattern(p, 1)).toBe('pattern:repeat-last');
		expect(diagnosePattern(p, 2)).toBe('pattern:unknown');
		const q = { type: 'shape-next' as const, core: [A, B, C], length: 7, options: [A, B, C] };
		// A B C A B C A → B; C is in the series but out of turn.
		expect(diagnosePattern(q, 2)).toBe('pattern:wrong-period');
		expect(diagnosePattern(q, 0)).toBe('pattern:repeat-last');
	});

	it('counts a tile in a drawn series', () => {
		const p = generateShapeCount(5, 'ABB', 'shape');
		const drawn = Array.from({ length: p.length }, (_, i) => p.core[i % p.core.length]);
		expect(answerOf(p)).toBe(drawn.filter((t) => sameTile(t, p.target)).length);
		expect(p.core.some((t) => sameTile(t, p.target))).toBe(true);
	});
});

describe('number series', () => {
	it('keeps every term, and the answer, within 0–100', () => {
		for (const s of SEEDS)
			for (const step of STEPS) {
				for (const p of [generateNumberNext(s, step), generateNumberNext(s, step, 3), generateNumberMissing(s, step), generateRule(s, step)]) {
					const terms = numberTerms(p);
					for (const t of terms) if (t !== null) expect(t).toBeGreaterThanOrEqual(0);
					for (const t of terms) if (t !== null) expect(t).toBeLessThanOrEqual(100);
					if (p.type !== 'rule') {
						expect(answerOf(p)).toBeGreaterThanOrEqual(0);
						expect(answerOf(p)).toBeLessThanOrEqual(100);
					}
				}
			}
	});

	it('shows at least three terms, so the step can be checked twice', () => {
		for (const s of SEEDS)
			for (const step of STEPS) {
				expect(generateNumberNext(s, step).length).toBeGreaterThanOrEqual(3);
				const m = generateNumberMissing(s, step);
				expect(m.hole).toBeLessThan(m.length - 1);
				expect(m.length - 1).toBeGreaterThanOrEqual(3);
			}
	});

	it('answers the next term, a later one, and a missing one', () => {
		const next = { type: 'number-next' as const, start: 4, step: 2, length: 4, ahead: 1 };
		expect(numberTerms(next)).toEqual([4, 6, 8, 10]);
		expect(answerOf(next)).toBe(12);
		expect(answerOf({ ...next, ahead: 3 })).toBe(16);
		expect(answerOf({ type: 'number-missing', start: 50, step: -10, length: 5, hole: 2 })).toBe(30);
	});

	it('diagnoses the wrong direction, off by a step and repeating the last number', () => {
		const p = { type: 'number-next' as const, start: 20, step: -2, length: 4, ahead: 1 }; // 20 18 16 14 → 12
		expect(diagnosePattern(p, 16)).toBe('pattern:wrong-direction');
		expect(diagnosePattern(p, 10)).toBe('pattern:off-by-step');
		expect(diagnosePattern(p, 14)).toBe('pattern:repeat-last');
		expect(diagnosePattern(p, 13)).toBe('pattern:unknown');
		const m = { type: 'number-missing' as const, start: 5, step: 5, length: 5, hole: 2 }; // 5 10 _ 20 25
		expect(diagnosePattern(m, 10)).toBe('pattern:repeat-last');
		expect(diagnosePattern(m, 20)).toBe('pattern:off-by-step');
		expect(diagnosePattern(m, 5)).toBe('pattern:wrong-direction');
		expect(diagnosePattern(m, 25)).toBe('pattern:wrong-direction');
	});

	it('offers the step, its opposite and another step for the rule, only one of them right', () => {
		for (const s of SEEDS)
			for (const step of STEPS) {
				const p = generateRule(s, step);
				expect(p.options).toContain(step);
				expect(p.options).toContain(-step);
				expect(new Set(p.options).size).toBe(3);
				expect(p.options.filter((o) => isCorrectPattern(p, o))).toEqual([step]);
			}
		const p = { type: 'rule' as const, start: 9, step: -1, length: 4, options: [-1, 1, -2] };
		expect(diagnosePattern(p, 1)).toBe('pattern:wrong-direction');
		expect(diagnosePattern(p, -2)).toBe('pattern:wrong-step');
	});
});
