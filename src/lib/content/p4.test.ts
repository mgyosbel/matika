import { describe, expect, it } from 'vitest';
import { instructions, promptText } from '$lib/activities/instructions/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOf, expand, INSTRUCTIONS_MISTAKES, samePos, simulate, type InstructionsProblem } from '$lib/math/instructions';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { CHECK_IN_SIZE, checkInP4, unitP4 } from './p4';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitP4(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitP4(seed).lessons) {
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind !== 'practice') continue;
			const p = s.problem;
			texts.push(promptText(p));
			texts.push(instructions.worked(p));
			const r = instructions.refuerzo?.(p);
			if (r) texts.push(r.text);
			for (const m of INSTRUCTIONS_MISTAKES) {
				for (const sup of SUPPORTS) texts.push(instructions.hint(p, m, sup));
			}
		}
	}
	for (const p of checkInP4(seed)) {
		texts.push(promptText(p));
		texts.push(instructions.worked(p));
	}
	return texts;
}

describe('unitP4', () => {
	const unit = unitP4(42);

	it('has 4 Lessons of 8–12 Steps', () => {
		expect(unit.id).toBe('p4');
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(12);
		}
	});

	it('fades support within each Lesson, from explore to paper', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			for (const r of [1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('covers sequences, obstacles, loops, compression and bug finding in order', () => {
		const types = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : []))));
		expect(types[0]).toEqual(new Set(['trace']));
		expect(types[1].has('choose-sequence')).toBe(true);
		expect(types[2]).toEqual(new Set(['compress-loop', 'loop-trace']));
		expect(types[3].has('find-bug')).toBe(true);
	});

	it('has zero device emoji, zero G10 coordinate labels, and no "Bien:" reveal text', () => {
		const texts = new Set<string>();
		for (let seed = 0; seed < 20; seed++) for (const t of allTexts(seed)) texts.add(t);
		expectNoMatch(texts, /\p{Extended_Pictographic}/u, /\b[A-E][1-5]\b/, /^¡?Bien\b/i);
	});

	it('keeps every generated Practice problem solvable and unambiguous', () => {
		for (let seed = 0; seed < 15; seed++) {
			for (const s of practice(seed)) {
				const p = s.problem;
				expect(instructions.isCorrect(p, answerOf(p))).toBe(true);
				if (p.type === 'trace') {
					expect(simulate(p.start, p.moves, p.obstacles).valid).toBe(true);
				} else if (p.type === 'loop-trace') {
					expect(simulate(p.start, expand(p.program), p.obstacles).valid).toBe(true);
				} else if (p.type === 'choose-sequence') {
					expect(p.options.filter((o) => o.mistake === null)).toHaveLength(1);
				} else if (p.type === 'compress-loop') {
					expect(p.options.filter((o) => o.mistake === null)).toHaveLength(1);
				} else {
					const fixed = p.moves.map((d, i) => (i === p.bugIndex ? p.fixDir : d));
					const sim = simulate(p.start, fixed, p.obstacles);
					expect(sim.valid && samePos(sim.end, p.goal)).toBe(true);
				}
			}
		}
	});

	it('provides an interactive Refuerzo Step for every Practice problem', () => {
		for (const s of practice(42)) {
			const r = instructions.refuerzo?.(s.problem);
			expect(r).toBeTruthy();
			expect(r?.kind).toBe('explore');
		}
	});
});

describe('checkInP4', () => {
	it('returns 8 mixed problems without repeats covering every problem type', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps: InstructionsProblem[] = checkInP4(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(instructions.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['trace', 'choose-sequence', 'loop-trace', 'compress-loop', 'find-bug']));
			for (const p of ps) expect(promptText(p).length).toBeGreaterThan(10);
		}
	});
});

describe('P4 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs G1 Completed', () => {
		expect(prerequisites('p4')).toEqual([{ unit: 'g1', mastered: false }]);
		const built = new Set(['g1', 'p4']);
		expect(unitStatuses(built, { g1: m('in-progress') }).p4).toBe('locked');
		expect(unitStatuses(built, { g1: m('completed') }).p4).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.p4.activity).toBe(instructions);
		expect(BUILT.p4.unit(1).id).toBe('p4');
		expect(BUILT.p4.checkIn).toBeTypeOf('function');
	});
});
