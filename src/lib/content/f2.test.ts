import { describe, expect, it } from 'vitest';
import { answerOfFraction, fractions, guideCaption, questionOf, verdictOf } from '$lib/activities/fractions/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { FRACTION_MISTAKES, type FractionAnswer, type FractionProblem } from '$lib/math/fractions';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { CHECK_IN_SIZE, checkInF2, unitF2 } from './f2';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitF2(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInF2(seed)];

function textsOf(p: FractionProblem): string[] {
	const texts = [questionOf(p), guideCaption(p), fractions.worked(p), verdictOf(p)];
	for (const m of FRACTION_MISTAKES) for (const sup of SUPPORTS) texts.push(fractions.hint(p, m, sup));
	const r = fractions.refuerzo!(p);
	if (r) {
		texts.push(r.text);
		if (r.kind === 'explore' && r.widget) {
			if (r.widget.caption) texts.push(r.widget.caption);
			if (r.widget.kind === 'shapes') for (const item of r.widget.items) texts.push(item.caption);
		}
	}
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitF2(seed).lessons) {
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'explore' && s.widget) {
				if (s.widget.caption) texts.push(s.widget.caption);
				if (s.widget.kind === 'shapes') for (const item of s.widget.items) texts.push(item.caption);
			}
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	}
	for (const p of checkInF2(seed)) texts.push(...textsOf(p));
	return texts;
}

function wrongAnswers(p: FractionProblem): FractionAnswer[] {
	if (p.type === 'term') return [p.ask === 'numerador' ? p.den : p.num];
	if (p.type === 'read' || p.type === 'pick') return [0, 1, 2].filter((i) => i !== p.correct);
	if (p.type === 'build') {
		const out: number[] = [];
		const unshaded = p.den - p.num;
		if (unshaded > 0 && unshaded !== p.num) out.push(unshaded);
		out.push(p.num === 1 ? 2 : p.num - 1);
		return out;
	}
	const out: FractionAnswer[] = [{ num: p.num, den: p.den + 1 }];
	if (p.num !== p.den) out.push({ num: p.den, den: p.num });
	const unshaded = p.den - p.num;
	if (unshaded > 0 && unshaded !== p.num) out.push({ num: unshaded, den: p.den });
	return out;
}

describe('unitF2', () => {
	const unit = unitF2(42);

	it('has 4 Lessons of 8–15 Steps fading support from explore to paper', () => {
		expect(unit.id).toBe('f2');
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

	it('never offers the correct answer as a wrong option and has unique options', () => {
		for (let seed = 0; seed < 20; seed++) {
			for (const p of problems(seed)) {
				if (p.type === 'read') {
					expect(new Set(p.options.map((o) => `${o.num}:${o.den}`)).size).toBe(3);
					expect([0, 1, 2].filter((i) => fractions.isCorrect(p, i))).toHaveLength(1);
				}
				if (p.type === 'pick') {
					expect([0, 1, 2].filter((i) => fractions.isCorrect(p, i))).toHaveLength(1);
				}
				if (p.type === 'term') {
					expect(p.num).not.toBe(p.den);
					expect([p.num, p.den].filter((v) => fractions.isCorrect(p, v))).toHaveLength(1);
				}
				expect(fractions.isCorrect(p, answerOfFraction(p))).toBe(true);
			}
		}
	});

	it('gives safe hints and a concrete Refuerzo for every problem', () => {
		for (let seed = 0; seed < 20; seed++) {
			for (const p of problems(seed)) {
				for (const wrong of wrongAnswers(p)) {
					for (const sup of SUPPORTS) {
						const mistake = fractions.diagnose(p, { support: sup, work: null, answer: wrong });
						const hint = fractions.hint(p, mistake, sup);
						expect(hint.length).toBeGreaterThan(15);
					}
				}
				const r = fractions.refuerzo!(p);
				expect(r?.kind).toBe('explore');
				expect(r?.kind === 'explore' && r.widget).toBeTruthy();
				if (p.type === 'build') {
					expect(verdictOf(p)).not.toMatch(/^Bien:/);
				}
				if (p.type === 'read') {
					expect(fractions.hint(p, 'fractions:counted-unshaded', 'independent')).not.toMatch(/pintadas/i);
					expect(fractions.hint(p, 'fractions:wrong-denominator', 'independent')).not.toMatch(/la figura o el grupo/i);
				}
			}
		}
	});

	it('uses no emoji, no slashes, no ÷, and agrees in Spanish number and gender', () => {
		expectNoMatch(
			Array.from({ length: 20 }, (_, seed) => allTexts(seed)).flat(),
			/\p{Extended_Pictographic}/u,
			/÷/,
			/\d+\/\d+/,
			/\b1 (partes|trozos|manzanas|galletas|naranjas|peras|pelotas|huevos|lápices|libros|globos|platos)\b/,
			/\b([02-9]|\d\d) (parte|trozo|manzana|galleta|naranja|pera|pelota|huevo|lápiz|libro|globo|plato)\b/,
			/\b(manzana|galleta|naranja|pera|pelota)s? marcado(s)?\b/i,
			/\b(huevo|lápiz|lápices|libro|globo|plato)s? marcada(s)?\b/i,
			/de los\b[^?]*\bmarcado\b/i,
			/undefined|NaN/
		);
	});
});

describe('checkInF2', () => {
	it('returns 8 mixed problems covering every problem type and all 4 representations without repeats', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps = checkInF2(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(fractions.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['term', 'read', 'write', 'build', 'pick']));
		}
	});
});

describe('F2 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs F1 Completed, and is built and tracked with a Reto', () => {
		expect(prerequisites('f2')).toEqual([{ unit: 'f1', mastered: false }]);
		const built = new Set(['f1', 'f2']);
		expect(unitStatuses(built, { f1: m('in-progress') }).f2).toBe('locked');
		expect(unitStatuses(built, { f1: m('completed') }).f2).toBe('available');
		expect(BUILT.f2.activity).toBe(fractions);
		expect(BUILT.f2.unit(1).id).toBe('f2');
		expect(BUILT.f2.checkIn).toBeTypeOf('function');
	});
});
