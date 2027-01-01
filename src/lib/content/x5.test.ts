import { describe, expect, it } from 'vitest';
import { entryText, guideCaption, questionOf, share, startPicture, verdictOf } from '$lib/activities/share/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOf, AGRUPAMIENTO, DIVISORS, MAX_DIVIDEND, quotientOf, REPARTO, SHARE_MISTAKES, type ShareProblem } from '$lib/math/share';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { checkInX5, CHECK_IN_SIZE, unitX5 } from './x5';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitX5(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX5(seed)];
const kind = (p: ShareProblem) => (p.type === 'meaning' ? 'meaning' : p.type === 'bare' ? p.ask : 'ask' in p ? `${p.type}-${p.ask}` : p.type);

function textsOf(p: ShareProblem): string[] {
	const texts = [questionOf(p), entryText(p), guideCaption(p), share.worked(p), verdictOf(p)];
	for (const m of SHARE_MISTAKES) for (const sup of SUPPORTS) texts.push(share.hint(p, m, sup));
	const r = share.refuerzo!(p);
	if (r) {
		texts.push(r.text);
		if (r.kind === 'explore' && r.widget?.caption) texts.push(r.widget.caption);
	}
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitX5(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'explore' && s.widget?.caption) texts.push(s.widget.caption);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	for (const p of checkInX5(seed)) texts.push(...textsOf(p));
	return texts;
}

function wrongAnswers(p: ShareProblem): number[] {
	if (p.type === 'meaning') return [REPARTO, AGRUPAMIENTO].filter((a) => !share.isCorrect(p, a));
	return Array.from({ length: 501 }, (_, a) => a).filter((a) => !share.isCorrect(p, a));
}

describe('unitX5', () => {
	const unit = unitX5(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x5');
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

	it('goes reparto → agrupamiento → the sign «:» and the tables → word problems', () => {
		const asks = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [kind(s.problem)] : []))));
		expect(asks[0]).toEqual(new Set(['share-act', 'share-word']));
		expect(asks[1]).toEqual(new Set(['group-act', 'group-word', 'meaning']));
		expect(asks[2]).toEqual(new Set(['link', 'div']));
		expect(asks[3]).toEqual(new Set(['share-word', 'group-word', 'meaning', 'div']));
	});

	it('names both meanings and writes division with «:»', () => {
		const explores = unit.lessons.flatMap((l) => l.steps.filter((s) => s.kind === 'explore').map((s) => s.text)).join(' ');
		expect(explores).toContain('Esto es un reparto');
		expect(explores).toContain('Esto es un agrupamiento');
		expect(explores).toContain('10 : 2 = 5');
		expect(allTexts(1).join(' ')).not.toContain('÷');
	});

	it('only divides exactly, by 2, 5 or 10, with a dividend up to 50', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) {
				expect(DIVISORS).toContain(p.divisor);
				expect(p.total % p.divisor).toBe(0);
				expect(p.total).toBeLessThanOrEqual(MAX_DIVIDEND);
			}
	});

	it('taps out only small divisions, with a picture only for them', () => {
		for (let seed = 0; seed < 50; seed++)
			for (const p of problems(seed)) {
				const pic = startPicture(p);
				const act = (p.type === 'share' || p.type === 'group') && p.ask === 'act';
				expect(pic !== null).toBe(act);
				if (pic) expect(pic.pile).toBeLessThanOrEqual(20);
				if (pic?.mode === 'share') expect(pic.counts.length).toBeLessThanOrEqual(5);
			}
	});

	it('gives a hint for every wrong answer that names a number of the problem and never the answer, and a Refuerzo for every problem', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				const hints = new Set<string>();
				for (const a of wrongAnswers(p)) for (const sup of SUPPORTS) hints.add(share.hint(p, share.diagnose(p, { support: sup, work: null, answer: a }), sup));
				for (const h of hints) {
					if (p.type === 'meaning') {
						expect(h).toContain('reparto');
						continue;
					}
					expect(h).toContain(String(p.divisor));
					expect(h).not.toMatch(new RegExp(`= ${quotientOf(p)}\\b`));
					expect(h).not.toMatch(new RegExp(`\\b${quotientOf(p)} (para|veces|grupos)`));
				}
				const r = share.refuerzo!(p);
				expect(r?.kind === 'explore' && r.widget?.picture).toBeTruthy();
			}
	});

	it('only says «no da d» when d is not the answer', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed))
				if (p.type !== 'meaning' && !share.isCorrect(p, p.divisor))
					expect(share.diagnose(p, { support: 'guided', work: null, answer: p.divisor })).toBe('share:divisor');
	});

	it('gives a Worked explanation that ends at the answer', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed)) {
				if (p.type === 'meaning') expect(share.worked(p)).toContain(answerOf(p) === REPARTO ? 'es un reparto' : 'es un agrupamiento');
				expect(share.worked(p)).toContain(`= ${quotientOf(p)}`);
			}
	});

	it('uses no emoji, and agrees in number and gender', () => {
		expectNoMatch(
			Array.from({ length: 20 }, (_, seed) => allTexts(seed)).flat(),
			/\p{Extended_Pictographic}/u,
			/\b1 (galletas|huevos|lápices|manzanas|bolsas|cajas|estuches|cestas|grupos|veces|niños)\b/,
			/\b([02-9]|\d\d) (galleta|huevo|lápiz|manzana|bolsa|caja|estuche|cesta|grupo|vez|niño)\b/,
			/\b(cuántos) (galletas|manzanas|bolsas|cajas|cestas)|\b(cuántas) (huevos|lápices|estuches)/i,
			/\blos \d+ (galletas|manzanas)|\blas \d+ (huevos|lápices|niños)/,
			/de una en una (huevos|lápices)|de uno en uno (galletas|manzanas)/,
			/undefined|NaN/
		);
	});
});

describe('checkInX5', () => {
	it('mixes every divisor, both meanings and a meaning question without repeats', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps = checkInX5(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(share.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['bare', 'share', 'group', 'meaning']));
			expect(new Set(ps.filter((p) => p.type === 'bare').map((p) => p.divisor))).toEqual(new Set(DIVISORS));
		}
	});
});

describe('X5 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs X2 Completed, and is built and tracked with a Reto', () => {
		expect(prerequisites('x5')).toEqual([{ unit: 'x2', mastered: false }]);
		const built = new Set(['x2', 'x5']);
		expect(unitStatuses(built, { x2: m('in-progress') }).x5).toBe('locked');
		expect(unitStatuses(built, { x2: m('completed') }).x5).toBe('available');
		expect(BUILT.x5.activity).toBe(share);
		expect(BUILT.x5.unit(1).id).toBe('x5');
		expect(BUILT.x5.checkIn).toBeTypeOf('function');
	});
});
