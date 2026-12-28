import { describe, expect, it } from 'vitest';
import { mass, options, question } from '$lib/activities/mass/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { answerOfMass, CHECKED, MASS_MISTAKES, MASS_THINGS, natural, type MassProblem } from '$lib/math/mass';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { checkInM8, CHECK_IN_SIZE, unitM8 } from './m8';

const practiceOf = (seed: number) => unitM8(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const SUPPORTS = ['guided', 'independent', 'paper'] as const;

const wrongs = (p: MassProblem) => {
	const o = options(p);
	const c = answerOfMass(p);
	return o ? o.map((_, i) => i).filter((i) => i !== c) : [c - 1, c + 1, c - 100, c + 100, c / 100, c / 1000, c * 2, 1, 250, 500].filter((n) => n >= 0 && n !== c);
};

/** Every problem the Unit or its Reto can show, for many seeds. */
const allProblems = () => {
	const ps: MassProblem[] = [];
	for (let seed = 0; seed < 40; seed++) ps.push(...practiceOf(seed).map((s) => s.problem), ...checkInM8(seed));
	return ps;
};

describe('unitM8', () => {
	const unit = unitM8(42);

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.id).toBe('m8');
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore to a Paper Step', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			expect(ranks).toContain(1);
			expect(ranks).toContain(2);
			expect(ranks.at(-1)).toBe(3);
		}
	});

	it('covers every problem kind, and the size trap', () => {
		const steps = practiceOf(42);
		expect(new Set(steps.map((s) => s.problem.type))).toEqual(new Set(['heavier', 'scale', 'convert', 'unit', 'jug', 'bucket']));
		const traps = steps.filter((s) => {
			const p = s.problem;
			if (p.type !== 'heavier') return false;
			const [a, b] = p.things.map((t) => MASS_THINGS[t]);
			return (a.grams > b.grams) !== (a.look > b.look) && a.look !== b.look;
		});
		expect(traps.length).toBeGreaterThanOrEqual(3);
	});

	it('follows every estimate with weighing the same thing on the scale, in its own unit', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const l of unitM8(seed).lessons)
				l.steps.forEach((s, i) => {
					if (s.kind !== 'practice' || !/estima/.test(s.text)) return;
					const p = s.problem;
					expect(p.type).toBe('unit');
					if (p.type !== 'unit') return;
					expect(CHECKED).toContain(p.thing);
					const { n, unit } = natural(p.thing);
					const next = l.steps[i + 1];
					expect(next.kind === 'practice' && next.problem).toEqual({ type: 'scale', dial: unit, thing: p.thing, value: n });
				});
	});

	it('offers exactly one right option, and never a right answer as a wrong one', () => {
		for (const p of allProblems()) {
			const o = options(p);
			if (!o) continue;
			expect(new Set(o).size).toBe(o.length);
			expect(o.filter((_, i) => mass.isCorrect(p, i))).toHaveLength(1);
		}
	});

	it('shows no emoji in any text: Steps, questions, options, hints, worked examples, Refuerzos or the Reto', () => {
		const emoji = /\p{Extended_Pictographic}/u;
		const texts: string[] = [mass.checkInText];
		for (let seed = 0; seed < 30; seed++)
			for (const l of unitM8(seed).lessons) {
				texts.push(l.title);
				for (const s of l.steps) texts.push(s.text);
			}
		for (const p of allProblems()) {
			texts.push(question(p), mass.worked(p), ...(options(p) ?? []));
			for (const m of MASS_MISTAKES) for (const sup of SUPPORTS) texts.push(mass.hint(p, m, sup));
			const r = mass.refuerzo!(p);
			if (r) texts.push(r.text);
		}
		expectNoMatch(texts, emoji);
	});

	it('asks, explains and hints every problem truthfully, the same at every support level', () => {
		const bad: unknown[] = [];
		const hints: string[] = [];
		for (let seed = 0; seed < 50; seed++)
			for (const s of practiceOf(seed)) {
				const p = s.problem;
				const c = answerOfMass(p);
				const worked = mass.worked(p);
				if (!mass.isCorrect(p, c) || !/\?$/.test(question(p)) || /undefined|NaN/.test(worked)) bad.push(p);
				if (!['heavier', 'unit', 'jug'].includes(p.type) && !worked.includes(String(c))) bad.push({ p, worked });
				for (const w of wrongs(p)) {
					const m = mass.diagnose(p, { support: s.support, work: null, answer: w });
					if (!(MASS_MISTAKES as readonly string[]).includes(m)) bad.push({ p, w, m });
					const each = SUPPORTS.map((sup) => mass.hint(p, m, sup));
					if (new Set(each).size !== 1) bad.push({ p, m, each });
					hints.push(...each);
				}
			}
		expect(bad).toEqual([]);
		expectNoMatch(hints, /undefined|NaN/);
	});

	it('gives a Refuerzo for weighing, reading the scale, the jug and changing kilos to gramos', () => {
		for (const p of allProblems()) {
			const r = mass.refuerzo!(p);
			if (['heavier', 'scale', 'jug'].includes(p.type) || (p.type === 'convert' && p.what !== 'quarter-kg')) expect(r?.kind).toBe('explore');
		}
	});

	it('writes amounts the Spain way, with singular and plural', () => {
		const texts: string[] = [];
		for (const p of allProblems()) texts.push(question(p), mass.worked(p), ...(options(p) ?? []));
		for (let seed = 0; seed < 20; seed++) for (const s of practiceOf(seed)) texts.push(s.text);
		expectNoMatch(texts, /\d(kg|g|l)\b/);
		expectNoMatch(texts, /\b1 (kilos|litros|gramos)\b/);
		expectNoMatch(texts, /\b([2-9]|\d\d+) (kilo|litro|gramo)\b/);
		expectNoMatch(texts, /\bkgs\b|\bgrs\b/);
	});

	it('needs M2 Completed', () => {
		expect(prerequisites('m8')).toEqual([{ unit: 'm2', mastered: false }]);
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.m8.unit(1).id).toBe('m8');
		expect(BUILT.m8.checkIn).toBeTypeOf('function');
	});
});

describe('checkInM8', () => {
	it('mixes problem kinds without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInM8(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(mass.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(5);
		}
	});
});
