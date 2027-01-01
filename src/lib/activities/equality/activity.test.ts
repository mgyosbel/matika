import { describe, expect, it } from 'vitest';
import { ACTIVITIES } from '$lib/activities/registry';
import { EQUALITY_MISTAKES, falseEqualities, type EqProblem } from '$lib/math/equality';
import { equality } from './activity';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const work = (answer: number) => ({ answer, support: 'independent' as const, work: null });

const tf = (left: object, right: object) => ({ type: 'true-false', left, right }) as EqProblem;
const blank = (left: object, right: object) => ({ type: 'blank', left, right }) as EqProblem;

describe('equality Activity', () => {
	it('is registered with prefixed mistakes', () => {
		expect(ACTIVITIES.equality.activity).toBe(equality);
		expect(equality.mistakes).toEqual(EQUALITY_MISTAKES);
		for (const m of equality.mistakes) expect(m).toMatch(/^equality:/);
	});

	it('grades and diagnoses', () => {
		const p = blank({ a: 7, op: '+', b: null }, { a: 12 });
		expect(equality.isCorrect(p, 5)).toBe(true);
		expect(equality.diagnose(p, work(19))).toBe('equality:answer-is');
	});

	it('hints that = means «igual a», not «the answer is»', () => {
		const h = equality.hint(blank({ a: 7, op: '+', b: null }, { a: 12 }), 'equality:answer-is', 'independent');
		expect(h).toContain('igual a');
		expect(h).toContain('¿Cuánto le falta a 7 para llegar a 12?');
		expect(equality.hint(blank({ a: 5, op: '+', b: 3 }, { a: 4, op: '+', b: null }), 'equality:add-all', 'paper')).toContain(
			'No sumes todos los números'
		);
	});

	it('works the answer out with true equalities, and never writes a false one', () => {
		expect(equality.worked(blank({ a: 13, op: '-', b: null }, { a: 6 }))).toBe(
			'13 − 6 = 7. El número que falta es el 7: 13 − 7 = 6, los dos lados valen 6.'
		);
		expect(equality.worked(tf({ a: 5, op: '+', b: 3 }, { a: 4, op: '+', b: 4 }))).toBe(
			'A un lado del = hay 5 + 3, que vale 8; al otro, 4 + 4, que vale 8. Valen lo mismo, así que 5 + 3 = 4 + 4 es verdadera.'
		);
		expect(equality.worked(tf({ a: 5, op: '+', b: 3 }, { a: 8, op: '+', b: 2 }))).toBe(
			'A un lado del = hay 5 + 3, que vale 8; al otro, 8 + 2, que vale 10. No valen lo mismo, así que es falsa.'
		);
	});

	it('offers a guided Refuerzo with new numbers of the same kind', () => {
		const cases: EqProblem[] = [
			tf({ a: 8 }, { a: 8 }),
			tf({ a: 5, op: '+', b: 3 }, { a: 9 }),
			tf({ a: 8 }, { a: 5, op: '+', b: 3 }),
			tf({ a: 5, op: '+', b: 3 }, { a: 4, op: '+', b: 4 }),
			blank({ a: 7, op: '+', b: null }, { a: 12 }),
			blank({ a: null, op: '-', b: 4 }, { a: 9 }),
			blank({ a: 13, op: '-', b: null }, { a: 6 }),
			blank({ a: 12 }, { a: 7, op: '+', b: null }),
			blank({ a: 6 }, { a: 13, op: '-', b: null }),
			blank({ a: 5, op: '+', b: 3 }, { a: 4, op: '+', b: null }),
			{ type: 'story', join: true, change: 5, end: 12, story: 0 },
			{ type: 'story', join: false, change: 4, end: 9, story: 1 }
		];
		for (const p of cases) {
			const step = equality.refuerzo?.(p);
			expect(step).not.toBeNull();
			expect(step?.kind).toBe('practice');
			if (step?.kind === 'practice') {
				expect(step.support).toBe('guided');
				expect(step.problem.type).toBe(p.type);
				expect(equality.key(step.problem)).not.toBe(equality.key(p));
			}
		}
	});

	it('only refers to the balanza when guided, and the hints for true-or-false hold either way', () => {
		const t = tf({ a: 8 }, { a: 5, op: '+', b: 3 });
		const f = tf({ a: 5, op: '+', b: 3 }, { a: 8, op: '+', b: 2 });
		for (const m of EQUALITY_MISTAKES) {
			expect(equality.hint(t, m, 'guided')).toContain('balanza');
			expect(equality.hint(t, m, 'independent')).not.toContain('balanza');
			expect(equality.hint(t, m, 'paper')).not.toContain('balanza');
			for (const s of SUPPORTS) expect(equality.hint(t, m, s)).toBe(equality.hint(f, m, s));
		}
	});
});

describe('falseEqualities', () => {
	it('finds equalities written as true that are not', () => {
		expect(falseEqualities('Mira: 5 + 3 = 8 y 13 − 7 = 6.')).toEqual([]);
		expect(falseEqualities('5 + 3 = 8 + 2')).toEqual(['5 + 3 = 8 + 2']);
		expect(falseEqualities('12 = 7 + ? y 7 + ? = 12')).toEqual([]);
		expect(falseEqualities('8 = 9.')).toEqual(['8 = 9']);
	});
});
