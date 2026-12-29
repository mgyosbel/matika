import { describe, expect, it } from 'vitest';
import { answerOfCompareFraction, compareFractionsActivity, guideCaption, questionOf, verdictOf } from '$lib/activities/compare-fractions/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { encodeOrder, EQ, GT, LT } from '$lib/math/compare';
import { COMPARE_FRACTIONS_MISTAKES, sortedFractions, type CompareFractionProblem } from '$lib/math/compare-fractions';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { CHECK_IN_SIZE, checkInF3, unitF3 } from './f3';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitF3(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInF3(seed)];

function textsOf(p: CompareFractionProblem): string[] {
	const texts = [questionOf(p), guideCaption(p), compareFractionsActivity.worked(p), verdictOf(p)];
	for (const m of COMPARE_FRACTIONS_MISTAKES) for (const sup of SUPPORTS) texts.push(compareFractionsActivity.hint(p, m, sup));
	const r = compareFractionsActivity.refuerzo!(p);
	if (r) {
		texts.push(r.text);
		if (r.kind === 'explore' && r.widget?.caption) texts.push(r.widget.caption);
	}
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitF3(seed).lessons) {
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'explore' && s.widget?.caption) texts.push(s.widget.caption);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	}
	for (const p of checkInF3(seed)) texts.push(...textsOf(p));
	return texts;
}

function wrongAnswers(p: CompareFractionProblem): number[] {
	const right = answerOfCompareFraction(p);
	if (p.type === 'pick') return [0, 1].filter((v) => v !== right);
	if (p.type === 'compare') return [LT, EQ, GT].filter((v) => v !== right);
	const rev = encodeOrder(sortedFractions(p.items, p.dir === 'up' ? 'down' : 'up'));
	return [rev];
}

describe('unitF3', () => {
	const unit = unitF3(42);

	it('has 4 Lessons of 8–15 Steps fading support from explore to paper', () => {
		expect(unit.id).toBe('f3');
		expect(unit.lessons).toHaveLength(4);
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			for (const r of [0, 1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('has exactly one correct answer for every problem', () => {
		for (let seed = 0; seed < 20; seed++) {
			for (const p of problems(seed)) {
				const ans = answerOfCompareFraction(p);
				expect(compareFractionsActivity.isCorrect(p, ans)).toBe(true);
				if (p.type === 'pick') {
					expect([0, 1].filter((v) => compareFractionsActivity.isCorrect(p, v))).toHaveLength(1);
				}
				if (p.type === 'compare') {
					expect([LT, EQ, GT].filter((v) => compareFractionsActivity.isCorrect(p, v))).toHaveLength(1);
				}
			}
		}
	});

	it('gives safe hints, neutral verdicts, and concrete Refuerzos with bars', () => {
		for (let seed = 0; seed < 20; seed++) {
			for (const p of problems(seed)) {
				for (const wrong of wrongAnswers(p)) {
					for (const sup of SUPPORTS) {
						const mistake = compareFractionsActivity.diagnose(p, { support: sup, work: null, answer: wrong });
						const hint = compareFractionsActivity.hint(p, mistake, sup);
						expect(hint.length).toBeGreaterThan(15);
						if (sup !== 'guided') {
							expect(hint).not.toMatch(/barra/i);
						}
					}
				}
				expect(verdictOf(p)).not.toMatch(/^Bien:/);
				const r = compareFractionsActivity.refuerzo!(p);
				expect(r?.kind).toBe('explore');
				expect(r?.kind === 'explore' && r.widget).toBeTruthy();
			}
		}
	});

	it('uses no emoji, no slashes, no ÷, and no undefined/NaN', () => {
		expectNoMatch(Array.from({ length: 20 }, (_, seed) => allTexts(seed)).flat(), /\p{Extended_Pictographic}/u, /÷/, /\d+\/\d+/, /undefined|NaN/);
	});
});

describe('checkInF3', () => {
	it('returns 8 mixed problems covering every type and rule without repeats', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps = checkInF3(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(compareFractionsActivity.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['pick', 'compare', 'order']));
			expect(new Set(ps.map((p) => p.rule))).toEqual(new Set(['same-den', 'same-num', 'equal']));
		}
	});
});

describe('F3 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs F2 Completed, and is built and tracked with a Reto', () => {
		expect(prerequisites('f3')).toEqual([{ unit: 'f2', mastered: false }]);
		const built = new Set(['f1', 'f2', 'f3']);
		expect(unitStatuses(built, { f1: m('completed'), f2: m('in-progress') }).f3).toBe('locked');
		expect(unitStatuses(built, { f1: m('completed'), f2: m('completed') }).f3).toBe('available');
		expect(BUILT.f3.activity).toBe(compareFractionsActivity);
		expect(BUILT.f3.unit(1).id).toBe('f3');
		expect(BUILT.f3.checkIn).toBeTypeOf('function');
	});
});
