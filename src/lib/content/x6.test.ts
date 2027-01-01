import { describe, expect, it } from 'vitest';
import { entryText, guideCaption, questionOf, share, startPicture, verdictOf } from '$lib/activities/share/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOf, quotientOf, remainderOf, REMAINDER_DIVISORS, SHARE_MISTAKES, SHARE_X6_MISTAKES, type ShareProblem } from '$lib/math/share';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { checkInX6, CHECK_IN_SIZE, unitX6 } from './x6';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const MISTAKES = [...SHARE_MISTAKES, ...SHARE_X6_MISTAKES];
const practice = (seed: number) => unitX6(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX6(seed)];
const kind = (p: ShareProblem) => (p.type === 'rem' ? `${p.meaning}-${p.ask}` : p.type);

function textsOf(p: ShareProblem): string[] {
	const texts = [questionOf(p), entryText(p), guideCaption(p), share.worked(p), verdictOf(p)];
	for (const m of MISTAKES) for (const sup of SUPPORTS) texts.push(share.hint(p, m, sup));
	const r = share.refuerzo!(p);
	if (r) {
		texts.push(r.text);
		if (r.kind === 'explore' && r.widget?.caption) texts.push(r.widget.caption);
	}
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitX6(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'explore' && s.widget?.caption) texts.push(s.widget.caption);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	for (const p of checkInX6(seed)) texts.push(...textsOf(p));
	return texts;
}

const wrongAnswers = (p: ShareProblem) => Array.from({ length: 100 }, (_, a) => a).filter((a) => !share.isCorrect(p, a));

describe('unitX6', () => {
	const unit = unitX6(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x6');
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

	it('goes leftovers → the four words and the check → the tables → word problems', () => {
		const asks = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [kind(s.problem)] : []))));
		expect(asks[0]).toEqual(new Set(['share-act', 'group-act', 'share-word', 'group-word']));
		expect(asks[1]).toEqual(new Set(['largest', 'check', 'rembare']));
		expect(asks[2]).toEqual(new Set(['rembare']));
		expect(asks[3]).toEqual(new Set(['needed', 'share-word', 'group-word']));
	});

	it('names dividendo, divisor, cociente and resto, and writes the remainder in words with «:»', () => {
		const explores = unit.lessons.flatMap((l) => l.steps.filter((s) => s.kind === 'explore').map((s) => s.text)).join(' ');
		for (const w of ['dividendo', 'divisor', 'cociente', 'resto', 'siempre es menor que el divisor', '17 : 5 = 3 y sobran 2', '7 : 2 = 3 y sobra 1'])
			expect(explores).toContain(w);
		expect(allTexts(1).join(' ')).not.toMatch(/÷|\//);
	});

	it('always has dividendo = cociente × divisor + resto with 0 < resto < divisor ≤ 9, using the tables up to ×9', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) {
				expect(REMAINDER_DIVISORS).toContain(p.divisor);
				if (p.type === 'largest') continue;
				expect(p.divisor * quotientOf(p) + remainderOf(p)).toBe(p.total);
				expect(remainderOf(p)).toBeGreaterThan(0);
				expect(remainderOf(p)).toBeLessThan(p.divisor);
				expect(quotientOf(p)).toBeLessThanOrEqual(9);
			}
	});

	it('taps out only small divisions among at most 4 children, with a picture only for them', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const p of problems(seed)) {
				const pic = startPicture(p);
				expect(pic !== null).toBe(p.type === 'rem' && p.ask === 'act');
				if (pic) expect(pic.pile).toBeLessThanOrEqual(20);
				if (pic?.mode === 'share') expect(pic.counts.length).toBeLessThanOrEqual(4);
			}
	});

	it('gives a hint for every wrong answer that never states the answer, and a Refuerzo with a picture for every problem', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				const a = answerOf(p);
				const hints = new Set<string>();
				for (const w of wrongAnswers(p)) for (const sup of SUPPORTS) hints.add(share.hint(p, share.diagnose(p, { support: sup, work: null, answer: w }), sup));
				for (const h of hints) {
					expect(h).toContain(String(p.divisor));
					expect(h).not.toMatch(new RegExp(`(=|sobran?|es) ${a}\\b`));
					expect(h).not.toMatch(new RegExp(`\\b${a} (para|veces|grupos|cajas|bolsas|cestas|estuches)\\b`));
				}
				const r = share.refuerzo!(p);
				expect(r?.kind === 'explore' && r.widget?.picture).toBeTruthy();
			}
	});

	it('diagnoses every wrong answer with an X5 or X6 id, and the X6 ones on remainder slips', () => {
		const seen = new Set<string>();
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed))
				for (const w of wrongAnswers(p)) {
					const m = share.diagnose(p, { support: 'independent', work: null, answer: w });
					expect(share.mistakes).toContain(m);
					seen.add(m);
				}
		for (const m of SHARE_X6_MISTAKES) expect(seen).toContain(m);
	});

	it('gives a Worked explanation and a verdict that end at the answer', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed)) {
				expect(share.worked(p)).toContain(String(answerOf(p)));
				expect(verdictOf(p)).toContain(String(answerOf(p)));
			}
	});

	it('writes every check as cociente × divisor + resto, the order of GLOSSARY Division', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed)) {
				if (p.type === 'largest') continue;
				for (const t of textsOf(p))
					for (const [, a, b, c] of t.matchAll(/(\d+) × (\d+) \+ (\d+)/g)) expect([+a, +b, +c], t).toEqual([quotientOf(p), p.divisor, remainderOf(p)]);
				if (p.type === 'check') expect(entryText(p)).toBe(`${quotientOf(p)} × ${p.divisor} + ${remainderOf(p)} =`);
			}
		const explores = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'explore' ? [s.text, s.widget?.caption ?? ''] : []))).join(' ');
		expect(explores).toContain('3 × 5 + 2 = 17');
		expect(explores).toContain('4 × 7 + 2 = 30');
		expect(explores).toContain('4 × 7 = 28');
		expect(explores).not.toMatch(/5 × 3 \+ 2|7 × 4/);
	});

	it('says «para el que sobra» with 1 left over and «para los 2 que sobran» otherwise', () => {
		const text = (total: number) => share.refuerzo!({ type: 'needed', total, divisor: 5, item: 'huevo' })!.text;
		expect(text(16)).toContain('para el que sobra.');
		expect(text(17)).toContain('para los 2 que sobran.');
		expect(share.refuerzo!({ type: 'needed', total: 16, divisor: 5, item: 'galleta' })!.text).toContain('para la que sobra.');
		expectNoMatch(Array.from({ length: 20 }, (_, seed) => allTexts(seed)).flat(), /\b(los|las) 1 que/);
	});

	it('uses no emoji, and agrees in number and gender', () => {
		expectNoMatch(
			Array.from({ length: 20 }, (_, seed) => allTexts(seed)).flat(),
			/\p{Extended_Pictographic}/u,
			/\b1 (galletas|huevos|lápices|manzanas|bolsas|cajas|estuches|cestas|grupos|veces|niños)\b/,
			/\b([02-9]|\d\d) (galleta|huevo|lápiz|manzana|bolsa|caja|estuche|cesta|grupo|vez|niño)\b/,
			/\bsobran 1\b|\bsobra ([02-9]|\d\d)\b/,
			/\b(cuántos) (galletas|manzanas|bolsas|cajas|cestas)|\b(cuántas) (huevos|lápices|estuches)/i,
			/\blos \d+ (galletas|manzanas)|\blas \d+ (huevos|lápices|niños)/,
			/\d+ (bolsas?|cajas?|cestas?) llenos?\b|\d+ estuches? llenas?\b/,
			/\b(otra|una) (estuche)|\b(otro|un) (bolsa|caja|cesta)\b/,
			/de una en una (huevos|lápices)|de uno en uno (galletas|manzanas)/,
			/undefined|NaN/
		);
	});
});

describe('checkInX6', () => {
	it('mixes cociente, resto, both meanings, containers needed, the check and the largest resto without repeats', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps = checkInX6(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(share.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['rembare', 'rem', 'needed', 'check', 'largest']));
		}
	});
});

describe('X6 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs X5 and X4 Completed, and is built and tracked with a Reto', () => {
		expect(
			prerequisites('x6')
				.map((p) => p.unit)
				.sort()
		).toEqual(['x4', 'x5']);
		const built = new Set(['x4', 'x5', 'x6']);
		expect(unitStatuses(built, { x4: m('completed'), x5: m('in-progress') }).x6).toBe('locked');
		expect(unitStatuses(built, { x4: m('in-progress'), x5: m('completed') }).x6).toBe('locked');
		expect(unitStatuses(built, { x4: m('completed'), x5: m('completed') }).x6).toBe('available');
		expect(BUILT.x6.activity).toBe(share);
		expect(BUILT.x6.unit(1).id).toBe('x6');
		expect(BUILT.x6.checkIn).toBeTypeOf('function');
		expect(BUILT.x6.checkInText).toBe('Divide y busca lo que sobra.');
	});
});
