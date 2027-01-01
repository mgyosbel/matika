import { describe, expect, it } from 'vitest';
import { lines, relWord, workedLines } from '$lib/activities/lines/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { CLOSURES, drawOptions, isClear, isUpright, LINE_KINDS, LINES_MISTAKES, RELATIONS, type LinesProblem } from '$lib/math/lines';
import { BUILT } from './built';
import { checkInG4, CHECK_IN_SIZE, DEMO_PAIRS, unitG4 } from './g4';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;

/** Every answer the Practice Widget offers for a problem. */
const offered = (p: LinesProblem): number[] =>
	p.type === 'draw'
		? drawOptions(p)
		: p.type === 'kind'
			? LINE_KINDS.map((_, i) => i)
			: p.type === 'closure'
				? CLOSURES.map((_, i) => i)
				: p.type === 'pick'
					? p.pairs.map((_, i) => i)
					: RELATIONS.map((_, i) => i);

describe('unitG4', () => {
	const unit = unitG4(42);
	const steps = unit.lessons.flatMap((l) => l.steps);
	const practice = steps.flatMap((s) => (s.kind === 'practice' ? [s] : []));
	const problems = [...practice.map((s) => s.problem), ...[1, 7, 100, 555].flatMap(checkInG4)];

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore on, and ends on squared paper', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			expect(ranks).toContain(1);
			expect(ranks).toContain(2);
		}
		const paper = practice.filter((s) => s.support === 'paper');
		expect(paper.length).toBeGreaterThan(0);
		for (const s of paper) expect(['draw', 'pair']).toContain(s.problem.type);
		const draw = paper.filter((s) => s.problem.type === 'draw');
		expect(draw.length).toBeGreaterThan(0);
		for (const s of draw) expect(s.text).toMatch(/dibuja otra raya paralela/);
	});

	it('asks every problem type', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['kind', 'closure', 'pair', 'shape', 'object', 'pick', 'draw']));
	});

	it('draws only clear pairs, and demo pairs turned away from level and upright', () => {
		for (const p of problems) {
			if (p.type === 'pair') expect(isClear(p.pair)).toBe(true);
			if (p.type === 'pick') for (const q of p.pairs) expect(isClear(q)).toBe(true);
		}
		for (const q of DEMO_PAIRS) expect(isClear(q)).toBe(true);
		for (const q of DEMO_PAIRS.slice(0, 3)) expect(isUpright(q.a) || isUpright(q.b)).toBe(false);
	});

	it('offers exactly one correct answer, so a true answer is never a wrong option', () => {
		for (const p of problems) expect(offered(p).filter((a) => lines.isCorrect(p, a))).toHaveLength(1);
	});

	it('has a true, emoji-free hint for every wrong answer at every support level', () => {
		for (const p of problems)
			for (const a of offered(p).filter((x) => !lines.isCorrect(p, x)))
				for (const support of SUPPORTS) {
					const m = lines.diagnose(p, { answer: a, support, work: null });
					expect(LINES_MISTAKES).toContain(m);
					const h = lines.hint(p, m, support);
					expect(h.length).toBeGreaterThan(20);
					expect(h).not.toMatch(EMOJI);
				}
	});

	it('never slips «ni…ni» without «no»: secant questions and explanations say «no son ni…»', () => {
		const texts = [...steps.map((s) => s.text), ...problems.map(workedLines)];
		for (const t of texts) expect(t).not.toMatch(/(?<!no son )(?<!no es )\bni (paralel|una cosa)/i);
	});

	it('never uses emoji in Step texts or worked explanations', () => {
		for (const s of steps) expect(s.text).not.toMatch(EMOJI);
		for (const p of problems) expect(workedLines(p)).not.toMatch(EMOJI);
	});

	it('agrees in gender: las rectas paralelas, los lados paralelos', () => {
		expect(relWord('paralelas')).toBe('paralelas');
		expect(relWord('paralelas', true)).toBe('paralelos');
		expect(relWord('secantes', true)).toBe('ni paralelos ni perpendiculares');
		for (const p of problems) {
			if (p.type === 'shape') expect(workedLines(p)).not.toMatch(/paralelas|ni paralelas/);
			if (p.type === 'pair') expect(workedLines(p)).not.toMatch(/paralelos/);
		}
	});

	it('needs G2 Completed and is built with a Reto', () => {
		expect(prerequisites('g4')).toEqual([{ unit: 'g2', mastered: false }]);
		expect(BUILT.g4.unit(1).id).toBe('g4');
		expect(BUILT.g4.checkIn).toBeTypeOf('function');
	});
});

describe('checkInG4', () => {
	it('mixes the problem types without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInG4(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(lines.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(5);
		}
	});
});
