import { describe, expect, it } from 'vitest';
import { answerOfFractionOf, fractionOf, guideCaption, questionOf, verdictOf } from '$lib/activities/fraction-of/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { CONTEXT_IDS, FRACTION_OF_MISTAKES, type FractionOfProblem } from '$lib/math/fraction-of';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { CHECK_IN_SIZE, checkInF4, unitF4 } from './f4';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitF4(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInF4(seed)];

function textsOf(p: FractionOfProblem): string[] {
	const texts = [questionOf(p), guideCaption(p), fractionOf.worked(p), verdictOf(p)];
	for (const m of FRACTION_OF_MISTAKES) for (const sup of SUPPORTS) texts.push(fractionOf.hint(p, m, sup));
	const r = fractionOf.refuerzo!(p);
	if (r) {
		texts.push(r.text);
		if (r.kind === 'explore' && r.widget) {
			if (r.widget.kind === 'bar' && r.widget.bar.caption) texts.push(r.widget.bar.caption);
			if (r.widget.kind === 'compare') {
				if (r.widget.caption) texts.push(r.widget.caption);
				for (const item of r.widget.items) if (item.caption) texts.push(item.caption);
			}
		}
	}
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitF4(seed).lessons) {
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'explore' && s.widget) {
				if (s.widget.kind === 'bar' && s.widget.bar.caption) texts.push(s.widget.bar.caption);
				if (s.widget.kind === 'compare') {
					if (s.widget.caption) texts.push(s.widget.caption);
					for (const item of s.widget.items) if (item.caption) texts.push(item.caption);
				}
			}
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	}
	for (const p of checkInF4(seed)) texts.push(...textsOf(p));
	return texts;
}

describe('unitF4', () => {
	const unit = unitF4(42);

	it('has 4 Lessons of 8–15 Steps fading support from explore to paper', () => {
		expect(unit.id).toBe('f4');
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

	it('covers all 5 familiar Spanish word-problem contexts and exact divisions only', () => {
		const seen = new Set<string>();
		for (let seed = 0; seed < 20; seed++) {
			for (const p of problems(seed)) {
				expect(p.total % p.den).toBe(0);
				expect(p.num).toBeGreaterThanOrEqual(1);
				expect(p.num).toBeLessThan(p.den);
				expect(fractionOf.isCorrect(p, answerOfFractionOf(p))).toBe(true);
				if (p.type === 'word') seen.add(p.context);
			}
		}
		expect(seen).toEqual(new Set(CONTEXT_IDS));
	});

	it('gives safe non-leaking hints, neutral verdicts, and concrete Refuerzos', () => {
		for (let seed = 0; seed < 20; seed++) {
			for (const p of problems(seed)) {
				const ans = answerOfFractionOf(p);
				const perGroup = p.total / p.den;
				expect(verdictOf(p)).not.toMatch(/^Bien:/);
				expect(guideCaption(p)).not.toMatch(new RegExp(`=\\s*${perGroup}\\b`));
				expect(guideCaption(p)).not.toMatch(new RegExp(`=\\s*${ans}\\b`));
				for (const m of FRACTION_OF_MISTAKES) {
					for (const sup of SUPPORTS) {
						const hint = fractionOf.hint(p, m, sup);
						expect(hint.length).toBeGreaterThan(20);
					}
				}
				const r = fractionOf.refuerzo!(p);
				expect(r?.kind).toBe('explore');
				expect(r?.kind === 'explore' && r.widget?.kind).toBe('bar');
			}
		}
	});

	it('uses no emoji, no ÷, no raw slashes, always «entre», and proper Spanish gender/number', () => {
		expectNoMatch(
			Array.from({ length: 20 }, (_, seed) => allTexts(seed)).flat(),
			/\p{Extended_Pictographic}/u,
			/÷/,
			/\d+\/\d+/,
			/divid\w*\s+por\b/i,
			/\b1 (cromos|canicas|libros|galletas|euros|partes)\b/,
			/\b([02-9]|\d\d) (cromo|canica|libro|galleta|euro|parte)\b/,
			/cuántas (cromos|libros|euros)\b/i,
			/cuántos (canicas|galletas)\b/i,
			/undefined|NaN/
		);
	});
});

describe('checkInF4', () => {
	it('returns 8 mixed problems covering unit, non-unit and word types without repeats', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps = checkInF4(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(fractionOf.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['unit', 'non-unit', 'word']));
		}
	});
});

describe('F4 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs F2 and X5 Completed, and is built and tracked with a Reto', () => {
		expect(prerequisites('f4')).toEqual([
			{ unit: 'f2', mastered: false },
			{ unit: 'x5', mastered: false }
		]);
		const built = new Set(['f2', 'x5', 'f4']);
		expect(unitStatuses(built, { f2: m('completed'), x5: m('in-progress') }).f4).toBe('locked');
		expect(unitStatuses(built, { f2: m('in-progress'), x5: m('completed') }).f4).toBe('locked');
		expect(unitStatuses(built, { f2: m('completed'), x5: m('completed') }).f4).toBe('available');
		expect(BUILT.f4.activity).toBe(fractionOf);
		expect(BUILT.f4.unit(1).id).toBe('f4');
		expect(BUILT.f4.checkIn).toBeTypeOf('function');
	});
});
