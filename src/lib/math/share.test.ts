import { describe, expect, it } from 'vitest';
import {
	AGRUPAMIENTO,
	answerOf,
	countText,
	diagnoseShare,
	divText,
	DIVISORS,
	generateBare,
	generateDivide,
	generateMeaning,
	isCorrectShare,
	MAX_DIVIDEND,
	REPARTO,
	SHARE_MISTAKES,
	type ShareProblem
} from './share';

const share = (total: number, divisor: number): ShareProblem => ({ type: 'share', total, divisor, item: 'galleta', ask: 'word' });
const group = (total: number, divisor: number): ShareProblem => ({ type: 'group', total, divisor, item: 'galleta', ask: 'word' });
const bare = (total: number, divisor: number): ShareProblem => ({ type: 'bare', total, divisor, ask: 'div' });

describe('notation and words', () => {
	it('writes division with «:»', () => {
		expect(divText(12, 3)).toBe('12 : 3');
	});

	it('agrees in number and gender', () => {
		expect(countText(1, 'huevo')).toBe('1 huevo');
		expect(countText(3, 'huevo')).toBe('3 huevos');
		expect(countText(4, 'lapiz')).toBe('4 lápices');
	});
});

describe('answers', () => {
	it('is the same number for both meanings: 12 entre 3 niños → 4 cada uno; 12 en bolsas de 3 → 4 bolsas', () => {
		expect(answerOf(share(12, 3))).toBe(4);
		expect(answerOf(group(12, 3))).toBe(4);
		expect(answerOf(bare(12, 3))).toBe(4);
	});

	it('names the meaning for a meaning question', () => {
		expect(answerOf({ type: 'meaning', meaning: 'share', total: 12, divisor: 3, item: 'galleta' })).toBe(REPARTO);
		expect(answerOf({ type: 'meaning', meaning: 'group', total: 12, divisor: 3, item: 'galleta' })).toBe(AGRUPAMIENTO);
		expect(isCorrectShare({ type: 'meaning', meaning: 'group', total: 12, divisor: 3, item: 'galleta' }, REPARTO)).toBe(false);
	});
});

describe('diagnoseShare', () => {
	it('spots the divisor, the total, multiplying and being one off', () => {
		for (const p of [share(20, 5), group(20, 5), bare(20, 5)]) {
			expect(diagnoseShare(p, 5)).toBe('share:divisor');
			expect(diagnoseShare(p, 20)).toBe('share:total');
			expect(diagnoseShare(p, 100)).toBe('share:multiplied');
			expect(diagnoseShare(p, 3)).toBe('share:off-by-one');
			expect(diagnoseShare(p, 30)).toBe('share:other');
		}
	});

	it('puts the divisor before one off when both fit: 6 : 2 = 3 → 2', () => {
		expect(diagnoseShare(bare(6, 2), 2)).toBe('share:divisor');
		expect(diagnoseShare(share(10, 2), 4)).toBe('share:off-by-one');
	});

	it('calls a swapped meaning a meaning mistake', () => {
		expect(diagnoseShare({ type: 'meaning', meaning: 'share', total: 12, divisor: 3, item: 'galleta' }, AGRUPAMIENTO)).toBe('share:meaning-swapped');
	});

	it('uses only prefixed ids', () => {
		for (const m of SHARE_MISTAKES) expect(m.startsWith('share:')).toBe(true);
	});
});

describe('generators', () => {
	const all = (seed: number): ShareProblem[] => [
		generateDivide(seed, 'share', 'act'),
		generateDivide(seed, 'group', 'act'),
		generateDivide(seed, 'share', 'word'),
		generateDivide(seed, 'group', 'word'),
		generateBare(seed, 'div'),
		generateBare(seed, 'link'),
		generateMeaning(seed, 'share'),
		generateMeaning(seed, 'group')
	];

	it('divides exactly, by 2, 5 or 10, with a dividend up to 50 and a quotient from 2 to 10', () => {
		for (let seed = 0; seed < 500; seed++)
			for (const p of all(seed)) {
				expect(DIVISORS).toContain(p.divisor);
				expect(p.total % p.divisor).toBe(0);
				expect(p.total).toBeLessThanOrEqual(MAX_DIVIDEND);
				expect(p.total / p.divisor).toBeGreaterThanOrEqual(2);
				expect(p.total / p.divisor).toBeLessThanOrEqual(10);
			}
	});

	it('keeps tap-to-deal and bag-making small: at most 20 to move, and at most 5 children', () => {
		for (let seed = 0; seed < 300; seed++) {
			const d = generateDivide(seed, 'share', 'act');
			const b = generateDivide(seed, 'group', 'act');
			expect(d.total).toBeLessThanOrEqual(20);
			expect(d.divisor).toBeLessThanOrEqual(5);
			expect(b.total).toBeLessThanOrEqual(20);
		}
	});

	it('can be steered to one divisor', () => {
		for (let seed = 0; seed < 50; seed++) expect(generateBare(seed, 'div', 5).divisor).toBe(5);
	});
});
