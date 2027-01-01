import { describe, expect, it } from 'vitest';
import { symmetry, workedSymmetry } from '$lib/activities/symmetry/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import type { UnitMastery } from '$lib/progress/mastery';
import { answerOf, completeOptions, COUNT_OPTIONS, foldIsAxis, GRID, SYMMETRY_MISTAKES, type SymmetryProblem } from '$lib/math/symmetry';
import { BUILT } from './built';
import { checkInG5, CHECK_IN_SIZE, unitG5 } from './g5';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;

/** A few wrong answers the Widget lets a child give, plus every option for choice problems. */
function offered(p: SymmetryProblem): number[] {
	switch (p.type) {
		case 'fold':
			return [0, 1];
		case 'count':
			return COUNT_OPTIONS;
		case 'draw':
			return completeOptions(p);
		case 'pick':
			return p.options.map((_, i) => i);
		default: {
			const all = Array.from({ length: GRID.cols * GRID.rows }, (_, i) => 1 << i);
			return [0, ...all, ...all.map((b) => answerOf(p) ^ b)];
		}
	}
}

describe('unitG5', () => {
	const unit = unitG5(42);
	const steps = unit.lessons.flatMap((l) => l.steps);
	const practice = steps.flatMap((s) => (s.kind === 'practice' ? [s] : []));
	const problems = [...practice.map((s) => s.problem), ...[1, 7, 100, 555].flatMap(checkInG5)];

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore on, with a Paper Step drawing a symmetric figure', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			expect(ranks).toContain(1);
			expect(ranks).toContain(2);
		}
		const paper = practice.filter((s) => s.support === 'paper');
		expect(paper.map((s) => s.problem.type)).toEqual(['draw']);
		expect(paper[0].text).toMatch(/cuaderno de cuadros/);
	});

	it('asks every problem type, and both symmetric and non-symmetric folds', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['fold', 'count', 'complete', 'draw', 'slide', 'pick']));
		const folds = problems.filter((p) => p.type === 'fold');
		expect(folds.some(foldIsAxis)).toBe(true);
		expect(folds.some((p) => !foldIsAxis(p))).toBe(true);
	});

	it('offers exactly one correct answer among the choices', () => {
		for (const p of problems) if (p.type !== 'complete' && p.type !== 'slide') expect(offered(p).filter((a) => symmetry.isCorrect(p, a))).toHaveLength(1);
	});

	it('has a true, emoji-free hint for every wrong answer at every support level', () => {
		for (const p of problems)
			for (const a of offered(p).filter((x) => !symmetry.isCorrect(p, x)))
				for (const support of SUPPORTS) {
					const m = symmetry.diagnose(p, { answer: a, support, work: null });
					expect(SYMMETRY_MISTAKES).toContain(m);
					const h = symmetry.hint(p, m, support);
					expect(h.length).toBeGreaterThan(20);
					expect(h).not.toMatch(EMOJI);
					if (p.type === 'fold') expect(h.startsWith('Sí') || h.startsWith('No')).toBe(false);
				}
	});

	it('never uses emoji, and offers a Refuerzo for every problem', () => {
		for (const s of steps) expect(s.text).not.toMatch(EMOJI);
		for (const p of problems) {
			expect(workedSymmetry(p)).not.toMatch(EMOJI);
			expect(symmetry.refuerzo?.(p)).toMatchObject({ kind: 'explore' });
		}
	});

	it('agrees in number: 1 eje, 2 ejes, ningún eje; 1 cuadro, 2 cuadros', () => {
		const texts = problems.map(workedSymmetry).join(' ');
		expect(texts).not.toMatch(/\b1 ejes|\b[02-9] eje\b|\b1 cuadros|\b[02-9] cuadro\b/);
		expect(workedSymmetry({ type: 'count', shape: 'paralelogramo' })).toBe('El romboide no tiene ningún eje de simetría.');
		expect(workedSymmetry({ type: 'count', shape: 'isosceles' })).toBe('El triángulo de dos lados iguales tiene 1 eje de simetría.');
		expect(workedSymmetry({ type: 'count', shape: 'rectangulo' })).toBe('El rectángulo tiene 2 ejes de simetría. Sus diagonales no lo son.');
	});

	it('spots the rectangle-diagonal mistake', () => {
		expect(symmetry.diagnose({ type: 'count', shape: 'rectangulo' }, { answer: 4, support: 'independent', work: null })).toBe('symmetry:diagonal');
		const diag = unit.lessons[0].steps[2];
		expect(diag.kind === 'explore' && diag.widget?.type === 'fold' && !foldIsAxis({ type: 'fold', figure: diag.widget.figure, axis: diag.widget.axis })).toBe(
			true
		);
	});
});

describe('G5 in the curriculum', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs G2 Completed', () => {
		expect(prerequisites('g5')).toEqual([{ unit: 'g2', mastered: false }]);
		const built = new Set(['g2', 'g5']);
		expect(unitStatuses(built, { g2: m('in-progress') }).g5).toBe('locked');
		expect(unitStatuses(built, { g2: m('completed') }).g5).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.g5.activity).toBe(symmetry);
		expect(BUILT.g5.unit(1).id).toBe('g5');
		expect(BUILT.g5.checkIn).toBeTypeOf('function');
	});
});

describe('checkInG5', () => {
	it('mixes the problem types without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInG5(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(symmetry.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(5);
		}
	});
});
