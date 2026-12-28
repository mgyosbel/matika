import { describe, expect, it } from 'vitest';
import { column } from '$lib/activities/column/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOf, COLUMN_MISTAKES, needsRegrouping, storyText } from '$lib/math/column';
import type { UnitMastery } from '$lib/progress/mastery';
import { BUILT } from './built';
import { checkInS4, CHECK_IN_SIZE, unitS4 } from './s4';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitS4(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

describe('unitS4', () => {
	const unit = unitS4(42);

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

	it('goes blocks → whole tens → columns → two-digit columns → in your head and stories', () => {
		const kinds = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : []))));
		expect(kinds).toEqual([new Set(['blocks']), new Set(['tens']), new Set(['column']), new Set(['column']), new Set(['split', 'story'])]);
		const cols = (i: number) => unit.lessons[i].steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.b] : []));
		expect(cols(2).every((b) => b < 10)).toBe(true);
		expect(cols(3).every((b) => b >= 10)).toBe(true);
	});

	it('NEVER needs Regrouping, in any Step, demo or Check-in, and adds and subtracts in every Lesson', () => {
		for (let seed = 0; seed < 200; seed++) {
			for (const l of unitS4(seed).lessons) {
				for (const s of l.steps) {
					const p = s.kind === 'practice' ? s.problem : s.widget;
					if (!p) continue;
					expect(needsRegrouping(p.op, p.a, p.b), JSON.stringify(p)).toBe(false);
				}
				const ops = new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.op] : [])));
				expect(ops).toEqual(new Set(['+', '-']));
			}
			for (const p of checkInS4(seed)) expect(needsRegrouping(p.op, p.a, p.b)).toBe(false);
		}
	});

	it('keeps answers from 1 to 99', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const s of practice(seed)) {
				expect(answerOf(s.problem)).toBeGreaterThanOrEqual(1);
				expect(answerOf(s.problem)).toBeLessThanOrEqual(99);
			}
	});

	it('uses no emoji, no misconception and true singulars in every text, story, hint and worked example', () => {
		const texts: string[] = [];
		for (let seed = 1; seed < 40; seed++)
			for (const l of unitS4(seed).lessons)
				for (const s of l.steps) {
					texts.push(s.text);
					if (s.kind !== 'practice') continue;
					texts.push(column.worked(s.problem));
					if (s.problem.type === 'story') texts.push(storyText(s.problem));
					for (const m of COLUMN_MISTAKES) for (const sup of SUPPORTS) texts.push(column.hint(s.problem, m, sup));
				}
		for (const t of texts) {
			expect(t).not.toMatch(/\p{Extended_Pictographic}/u);
			expect(t).not.toMatch(/=\s*(dice|da) cuánto|después del =/);
			expect(t).not.toMatch(/\b1 (?!es\b)[a-záéíóúñ]+s\b/);
		}
	}, 30_000);

	it('only mentions blocks where the Step shows them', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const s of practice(seed))
				if (/bloques/.test(s.text)) {
					expect(s.problem.type).toBe('blocks');
					expect(s.support).not.toBe('paper');
				}
	});
});

describe('checkInS4', () => {
	it('mixes adding and subtracting tens, columns, in your head and stories without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInS4(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(column.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['column', 'tens', 'split', 'story']));
			expect(new Set(ps.map((p) => p.op))).toEqual(new Set(['+', '-']));
		}
	});
});

describe('S4 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });
	const built = new Set(['n1', 'n2', 's1', 's2', 's3', 's4']);
	const before = { n1: m('completed'), s1: m('mastered'), s2: m('completed') };

	it('needs S3 and N2 Completed', () => {
		expect(prerequisites('s4')).toEqual([
			{ unit: 's3', mastered: false },
			{ unit: 'n2', mastered: false }
		]);
		expect(unitStatuses(built, { ...before, s3: m('completed'), n2: m('in-progress') }).s4).toBe('locked');
		expect(unitStatuses(built, { ...before, s3: m('in-progress'), n2: m('completed') }).s4).toBe('locked');
		expect(unitStatuses(built, { ...before, s3: m('completed'), n2: m('completed') }).s4).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.s4.activity).toBe(column);
		expect(BUILT.s4.unit(1).id).toBe('s4');
		expect(BUILT.s4.checkIn).toBeTypeOf('function');
	});
});
