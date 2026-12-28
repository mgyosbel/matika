import { describe, expect, it } from 'vitest';
import { equality } from '$lib/activities/equality/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOf, EQUALITY_MISTAKES, equationText, falseEqualities, isTrue, sides, sideValue, storyText } from '$lib/math/equality';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { checkInP2, CHECK_IN_SIZE, unitP2 } from './p2';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitP2(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

/** Every text a Learner can meet in P2: Step texts, stories, hints for every mistake and support, worked examples. */
function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitP2(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind !== 'practice') continue;
			const p = s.problem;
			texts.push(equality.worked(p));
			if (p.type === 'story') texts.push(storyText(p));
			for (const m of EQUALITY_MISTAKES) for (const sup of SUPPORTS) texts.push(equality.hint(p, m, sup));
		}
	for (const p of checkInP2(seed)) {
		texts.push(equality.worked(p));
		if (p.type === 'story') texts.push(storyText(p));
	}
	return texts;
}

describe('unitP2', () => {
	const unit = unitP2(42);

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.id).toBe('p2');
		expect(unit.lessons).toHaveLength(4);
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

	it('goes true or false → missing number → either side of the = → missing-start stories', () => {
		const kinds = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : []))));
		expect(kinds[0]).toEqual(new Set(['true-false']));
		expect(kinds[1]).toEqual(new Set(['blank']));
		expect(kinds[2]).toEqual(new Set(['blank', 'true-false']));
		expect(kinds[3]).toEqual(new Set(['story', 'blank']));
	});

	it('asks for true and false ones, with the operation on the left, the right, both sides or none', () => {
		const tfs = practice(42).flatMap((s) => (s.problem.type === 'true-false' ? [s.problem] : []));
		expect(tfs.some(isTrue)).toBe(true);
		expect(tfs.some((p) => !isTrue(p))).toBe(true);
		const shape = (p: (typeof tfs)[number]) => `${!!p.left.op}${!!p.right.op}`;
		expect(new Set(tfs.map(shape))).toEqual(new Set(['falsefalse', 'truefalse', 'falsetrue', 'truetrue']));
	});

	it('puts the blank on both sides of the =, in sums and subtractions, and on both sides with an operation each', () => {
		const blanks = practice(42).flatMap((s) => (s.problem.type === 'blank' ? [s.problem] : []));
		const hole = (s: { a: unknown; b?: unknown }) => s.a === null || s.b === null;
		expect(blanks.some((p) => hole(p.left))).toBe(true);
		expect(blanks.some((p) => hole(p.right))).toBe(true);
		expect(blanks.some((p) => p.left.op && p.right.op)).toBe(true);
		expect(blanks.some((p) => p.left.op === '-' && p.left.a === null)).toBe(true);
		expect(blanks.some((p) => [p.left, p.right].some((s) => s.op === '-' && s.b === null))).toBe(true);
	});

	it('keeps every number, side and answer within 20', () => {
		for (let seed = 0; seed < 60; seed++)
			for (const s of practice(seed)) {
				const x = s.problem.type === 'true-false' ? 0 : answerOf(s.problem);
				for (const side of sides(s.problem)) {
					expect(sideValue(side, x)).toBeGreaterThanOrEqual(1);
					expect(sideValue(side, x)).toBeLessThanOrEqual(20);
					for (const n of [side.a, side.b]) if (typeof n === 'number') expect(n).toBeLessThanOrEqual(20);
				}
			}
	});

	it('never writes a false equality as true, uses no emoji and keeps singulars right', () => {
		const texts = new Set<string>();
		for (let seed = 0; seed < 40; seed++) for (const t of allTexts(seed)) texts.add(t);
		expect([...texts].filter((t) => falseEqualities(t).length > 0)).toEqual([]);
		expectNoMatch(
			texts,
			/\p{Extended_Pictographic}/u,
			/el resultado es (?!»)|después del =|= (dice|da) /,
			/\b1 (cromos|personas|pájaros|canicas|galletas|globos)\b/,
			/\bquedan 1\b/
		);
	});

	it('only shows true equalities in its demos, unless they say they are not equal', () => {
		for (const l of unit.lessons)
			for (const s of l.steps)
				if (s.kind === 'explore' && s.widget) {
					const { left, right } = s.widget;
					const blank = [left, right].some((x) => x.a === null || x.b === null);
					if (!blank && sideValue(left) !== sideValue(right)) expect(s.text).toContain('no valen lo mismo');
				}
	});
});

describe('checkInP2', () => {
	it('mixes every problem kind without repeats', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps = checkInP2(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(equality.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['true-false', 'blank', 'story']));
			for (const p of ps) expect(equationText(p)).not.toBe('');
		}
	});
});

describe('P2 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs S3 Completed', () => {
		expect(prerequisites('p2')).toEqual([{ unit: 's3', mastered: false }]);
		const built = new Set(['s3', 'p2']);
		expect(unitStatuses(built, { s3: m('in-progress') }).p2).toBe('locked');
		expect(unitStatuses(built, { s3: m('completed') }).p2).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.p2.activity).toBe(equality);
		expect(BUILT.p2.unit(1).id).toBe('p2');
		expect(BUILT.p2.checkIn).toBeTypeOf('function');
	});
});
