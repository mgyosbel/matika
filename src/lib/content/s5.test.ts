import { describe, expect, it } from 'vitest';
import { column } from '$lib/activities/column/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOf, carries, COLUMN_MISTAKES, storyText, type ColumnProblem } from '$lib/math/column';
import type { UnitMastery } from '$lib/progress/mastery';
import { BUILT } from './built';
import { checkInS5, CHECK_IN_SIZE, unitS5 } from './s5';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitS5(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

describe('unitS5', () => {
	const unit = unitS5(42);

	it('has 5 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(5);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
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

	it('goes blocks → columns → carry or not → in your head → stories', () => {
		const kinds = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : []))));
		expect(kinds).toEqual([new Set(['blocks']), new Set(['column']), new Set(['column']), new Set(['split']), new Set(['story'])]);
	});

	it('only adds, carries in every Step but the «carry or not» Lesson, which mixes both', () => {
		for (let seed = 0; seed < 200; seed++) {
			const ls = unitS5(seed).lessons;
			ls.forEach((l, i) => {
				const ps = l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem] : s.widget ? [s.widget] : []));
				for (const p of ps) {
					expect(p.op).toBe('+');
					expect(answerOf(p as ColumnProblem)).toBeLessThanOrEqual(99);
				}
				const c = new Set(ps.map((p) => carries(p.op, p.a, p.b)));
				expect(c).toEqual(i === 2 ? new Set([true, false]) : new Set([true]));
			});
		}
	});

	it('shows the carry row on every column', () => {
		for (const l of unit.lessons)
			for (const s of l.steps) {
				const p = s.kind === 'practice' ? s.problem : s.widget;
				if (p?.type === 'column') expect(p.carryRow).toBe(true);
			}
	});

	it('uses no emoji, no misconception and true singulars in every text, story, hint and worked example', () => {
		const texts: string[] = [];
		for (let seed = 1; seed < 40; seed++)
			for (const l of unitS5(seed).lessons)
				for (const s of l.steps) {
					texts.push(s.text);
					if (s.kind !== 'practice') continue;
					texts.push(column.worked(s.problem));
					texts.push((column.refuerzo!(s.problem) as { text: string }).text);
					if (s.problem.type === 'story') texts.push(storyText(s.problem));
					for (const m of COLUMN_MISTAKES) for (const sup of SUPPORTS) texts.push(column.hint(s.problem, m, sup));
				}
		for (const t of texts) {
			expect(t).not.toMatch(/\p{Extended_Pictographic}/u);
			expect(t).not.toMatch(/=\s*(dice|da) cuánto|después del =/);
			expect(t).not.toMatch(/\b1 (?!es\b)[a-záéíóúñ]+s\b/);
			expect(t).not.toMatch(/\b(0|[2-9]|\d\d) (decena|unidad|cuento|cromo|niña|gorrión|canica|croqueta)\b(?!s|es)/);
		}
	}, 30_000);

	it('only mentions blocks where the Step shows them', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const s of practice(seed))
				if (/bloques/.test(s.text)) {
					expect(s.problem.type).toBe('blocks');
					expect(s.support).toBe('guided');
				}
	});

	it('names each carry mistake on its own problems', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const { problem: p } of practice(seed)) {
				if (!carries(p.op, p.a, p.b)) continue;
				const c = answerOf(p);
				const d = (answer: number) => column.diagnose(p, { answer, support: 'independent', work: null });
				if (c - 10 !== p.a - p.b) expect(d(c - 10)).toBe('column:forgot-carry');
				expect(d(c - 9)).toBe('column:carry-wrong-column');
			}
	});
});

describe('checkInS5', () => {
	it('mixes columns, in your head and stories, with and without a carry, without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInS5(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(column.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['column', 'split', 'story']));
			expect(new Set(ps.map((p) => carries(p.op, p.a, p.b)))).toEqual(new Set([true, false]));
			expect(ps.every((p) => p.op === '+')).toBe(true);
		}
	});
});

describe('S5 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });
	const built = new Set(['n1', 'n2', 's1', 's2', 's3', 's4', 's5']);
	const before = { n1: m('completed'), s1: m('mastered'), s2: m('completed'), s3: m('completed') };

	it('needs S4 Completed and N2 Mastered', () => {
		expect(prerequisites('s5')).toEqual([
			{ unit: 's4', mastered: false },
			{ unit: 'n2', mastered: true }
		]);
		expect(unitStatuses(built, { ...before, s4: m('completed'), n2: m('completed') }).s5).toBe('locked');
		expect(unitStatuses(built, { ...before, s4: m('in-progress'), n2: m('mastered') }).s5).toBe('locked');
		expect(unitStatuses(built, { ...before, s4: m('completed'), n2: m('mastered') }).s5).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.s5.activity).toBe(column);
		expect(BUILT.s5.unit(1).id).toBe('s5');
		expect(BUILT.s5.checkIn).toBeTypeOf('function');
	});
});
