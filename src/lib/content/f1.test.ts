import { describe, expect, it } from 'vitest';
import { answerOf, entryText, equalParts, guideCaption, NO, NOT_EQUAL, optionLabels, questionOf, verdictOf, YES } from '$lib/activities/equal-parts/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { EQUAL_PARTS_MISTAKES, PART_COUNTS, type EqualPartsProblem } from '$lib/math/equal-parts';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { CHECK_IN_SIZE, checkInF1, unitF1 } from './f1';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitF1(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInF1(seed)];

function textsOf(p: EqualPartsProblem): string[] {
	const texts = [questionOf(p), entryText(p), guideCaption(p), equalParts.worked(p), verdictOf(p)];
	for (const o of optionLabels(p)) texts.push(o.label);
	for (const m of EQUAL_PARTS_MISTAKES) for (const sup of SUPPORTS) texts.push(equalParts.hint(p, m, sup));
	const r = equalParts.refuerzo!(p);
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
	for (const l of unitF1(seed).lessons) {
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'explore' && s.widget) {
				if (s.widget.caption) texts.push(s.widget.caption);
				if (s.widget.kind === 'shapes') for (const item of s.widget.items) texts.push(item.caption);
			}
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	}
	for (const p of checkInF1(seed)) texts.push(...textsOf(p));
	return texts;
}

function wrongAnswers(p: EqualPartsProblem): number[] {
	const right = answerOf(p);
	if (p.type === 'equal') return [YES, NO].filter((v) => v !== right);
	if (p.type === 'name') {
		const opts = p.includeNotEqual ? [2, 3, 4, NOT_EQUAL] : [2, 3, 4];
		return opts.filter((v) => v !== right);
	}
	if (p.type === 'pick') return [0, 1, 2].filter((v) => v !== right);
	return Array.from({ length: p.total + 2 }, (_, v) => v).filter((v) => v !== right);
}

describe('unitF1', () => {
	const unit = unitF1(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('f1');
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

	it('links to X5 exact division with Spain colon notation and never ÷', () => {
		const texts = allTexts(42).join(' ');
		expect(texts).toContain('8 : 2 = 4');
		expect(texts).toContain('12 : 3 = 4');
		expect(texts).toContain('20 : 4 = 5');
		expect(texts).not.toContain('÷');
	});

	it('never offers the correct answer as a wrong option and has unique option values', () => {
		for (let seed = 0; seed < 20; seed++) {
			for (const p of problems(seed)) {
				const opts = optionLabels(p);
				if (opts.length > 0) {
					expect(new Set(opts.map((o) => o.value)).size).toBe(opts.length);
					expect(opts.filter((o) => equalParts.isCorrect(p, o.value))).toHaveLength(1);
				}
				if (p.type === 'pick') {
					const rightCount = p.choices.filter((_, i) => equalParts.isCorrect(p, i)).length;
					expect(rightCount).toBe(1);
				}
			}
		}
	});

	it('gives safe hints that never leak the answer, and a Refuerzo for every problem', () => {
		for (let seed = 0; seed < 20; seed++) {
			for (const p of problems(seed)) {
				for (const wrong of wrongAnswers(p)) {
					for (const sup of SUPPORTS) {
						const mistake = equalParts.diagnose(p, { support: sup, work: null, answer: wrong });
						const hint = equalParts.hint(p, mistake, sup);
						expect(hint.length).toBeGreaterThan(10);
						if (p.type === 'quantity') {
							const q = p.total / p.part;
							expect(hint).not.toMatch(new RegExp(`=\\s*${q}\\b`));
							expect(hint).toContain(`${p.total} : ${p.part}`);
						}
					}
				}
				const r = equalParts.refuerzo!(p);
				expect(r?.kind).toBe('explore');
				expect(r?.kind === 'explore' && r.widget).toBeTruthy();
			}
		}
	});

	it('gives a Worked explanation that reaches the answer for quantity problems', () => {
		for (let seed = 0; seed < 20; seed++) {
			for (const p of problems(seed)) {
				const w = equalParts.worked(p);
				expect(w.length).toBeGreaterThan(10);
				if (p.type === 'quantity') {
					expect(w).toContain(`${p.total} : ${p.part} = ${p.total / p.part}`);
				}
			}
		}
	});

	it('uses no emoji, no ÷, and agrees in Spanish number and gender', () => {
		expectNoMatch(
			Array.from({ length: 20 }, (_, seed) => allTexts(seed)).flat(),
			/\p{Extended_Pictographic}/u,
			/÷/,
			/\b(un|el) mitad\b/i,
			/\b(una|la) (tercio|cuarto)\b/i,
			/\b1 (partes|trozos|grupos|manzanas|galletas|naranjas|peras|pelotas|huevos|lápices|libros|globos|platos)\b/,
			/\b([02-9]|\d\d) (parte|trozo|grupo|manzana|galleta|naranja|pera|pelota|huevo|lápiz|libro|globo|plato)\b/,
			/undefined|NaN/
		);
	});
});

describe('checkInF1', () => {
	it('returns 8 mixed problems without repeats covering every type and part count', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps = checkInF1(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(equalParts.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['equal', 'name', 'pick', 'quantity']));
			expect(new Set(ps.filter((p) => p.type === 'quantity').map((p) => p.part))).toEqual(new Set(PART_COUNTS));
		}
	});
});

describe('F1 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs X5 Completed, and is built and tracked with a Reto', () => {
		expect(prerequisites('f1')).toEqual([{ unit: 'x5', mastered: false }]);
		const built = new Set(['x5', 'f1']);
		expect(unitStatuses(built, { x5: m('in-progress') }).f1).toBe('locked');
		expect(unitStatuses(built, { x5: m('completed') }).f1).toBe('available');
		expect(BUILT.f1.activity).toBe(equalParts);
		expect(BUILT.f1.unit(1).id).toBe('f1');
		expect(BUILT.f1.checkIn).toBeTypeOf('function');
	});
});
