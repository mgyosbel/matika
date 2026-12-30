import { describe, expect, it } from 'vitest';
import { combinations, questionOf } from '$lib/activities/combinations/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import {
	answerOf,
	COMBINATION_MISTAKES,
	countCombinations,
	itemsOf,
	MAX_TOTAL,
	type CombinationsProblem
} from '$lib/math/combinations';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { checkInE7, CHECK_IN_SIZE, unitE7 } from './e7';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitE7(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

function textsOf(p: CombinationsProblem): string[] {
	const texts = [questionOf(p), combinations.worked(p)];
	for (const m of COMBINATION_MISTAKES) for (const sup of SUPPORTS) texts.push(combinations.hint(p, m, sup));
	const r = combinations.refuerzo!(p);
	if (r) texts.push(r.text);
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitE7(seed).lessons) {
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	}
	for (const p of checkInE7(seed)) texts.push(...textsOf(p));
	return texts;
}

describe('unitE7', () => {
	const unit = unitE7(42);

	it('has 4 Lessons fading support from explore to paper', () => {
		expect(unit.id).toBe('e7');
		expect(unit.lessons).toHaveLength(4);
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(12);
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			for (const r of [0, 1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('includes 2×3 outfit listing, table, tree diagram, 3×4 menus, ice creams and Paper Steps', () => {
		const ps = practice(1).map((s) => s.problem);
		expect(ps.some((p) => p.type === 'build' && p.scenario === 'ropa' && p.a === 2 && p.b === 3)).toBe(true);
		expect(ps.some((p) => p.type === 'table')).toBe(true);
		expect(ps.some((p) => p.type === 'tree')).toBe(true);
		expect(ps.some((p) => p.type === 'multiply' && p.scenario === 'menu' && p.a === 3 && p.b === 4)).toBe(true);
		expect(ps.some((p) => p.scenario === 'helado')).toBe(true);
		expect(ps.some((p) => p.type === 'paper')).toBe(true);
	});

	it('keeps every total ≤ 24 and computed by enumeration', () => {
		for (let seed = 0; seed < 30; seed++) {
			for (const p of [...practice(seed).map((s) => s.problem), ...checkInE7(seed)]) {
				const expected = countCombinations(itemsOf(p.scenario, 'first', p.a), itemsOf(p.scenario, 'second', p.b));
				expect(answerOf(p)).toBe(expected);
				expect(expected).toBeLessThanOrEqual(MAX_TOTAL);
				expect(combinations.isCorrect(p, expected)).toBe(true);
				expect(combinations.refuerzo!(p)).not.toBeNull();
			}
		}
	});

	it('uses no emoji and keeps Spanish agreement clean', () => {
		expectNoMatch(
			Array.from({ length: 10 }, (_, seed) => allTexts(seed)).flat(),
			/\p{Extended_Pictographic}/u,
			/\b1 (camisetas|pantalones|conjuntos|menús|cucuruchos|meriendas|filas|columnas|ramas|grupos|sabores|postres|bebidas|piezas)(?!\p{L})/u,
			/\b([2-9]|\d\d) (camiseta|pantalón|conjunto|menú|cucurucho|merienda|fila|columna|rama|grupo|sabor|postre|bebida|pieza)(?!\p{L})/u,
			/(?<!\p{L})el merienda(?!\p{L})|(?<!\p{L})la (conjunto|menú|cucurucho|pantalón|postre)(?!\p{L})/iu,
			/(?<!\p{L})algún merienda(?!\p{L})|(?<!\p{L})alguna (conjunto|menú|cucurucho)(?!\p{L})/iu,
			/conjunto repetida|menú repetida|cucurucho repetida|merienda repetido/iu,
			/undefined|NaN/
		);
	});

	it('has a tracked Check-in without repeats', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps = checkInE7(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(combinations.key)).size).toBe(CHECK_IN_SIZE);
			expect(ps.some((p) => p.type === 'table')).toBe(true);
			expect(ps.some((p) => p.type === 'tree')).toBe(true);
			expect(ps.some((p) => p.type === 'multiply')).toBe(true);
		}
	});
});

describe('E7 unlocking', () => {
	it('is locked until X1 and E1 are Completed, and is registered in BUILT', () => {
		expect(prerequisites('e7')).toEqual([
			{ unit: 'x1', mastered: false },
			{ unit: 'e1', mastered: false }
		]);
		const built = new Set(['e7', 'x1', 'e1']);
		const done = { status: 'completed' as const, checkInReady: false, checkInAt: null };
		expect(unitStatuses(built, {}).e7).toBe('locked');
		expect(unitStatuses(built, { x1: done }).e7).toBe('locked');
		expect(unitStatuses(built, { e1: done }).e7).toBe('locked');
		expect(unitStatuses(built, { x1: done, e1: done }).e7).toBe('available');
		expect(BUILT.e7.activity).toBe(combinations);
		expect(BUILT.e7.checkIn).toBeTypeOf('function');
	});
});
