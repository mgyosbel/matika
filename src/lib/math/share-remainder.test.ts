import { describe, expect, it } from 'vitest';
import {
	answerOf,
	diagnoseShare,
	generateCheck,
	generateLargest,
	generateNeeded,
	generateRemainder,
	generateRemBare,
	REMAINDER_DIVISORS,
	remText,
	quotientOf,
	remainderOf,
	SHARE_MISTAKES,
	SHARE_X6_MISTAKES,
	type ShareProblem
} from './share';

const rem = (total: number, divisor: number, find: 'quotient' | 'remainder'): ShareProblem => ({ type: 'rembare', total, divisor, find });
const dealt = (total: number, divisor: number, find: 'quotient' | 'remainder'): ShareProblem => ({
	type: 'rem',
	meaning: 'share',
	total,
	divisor,
	item: 'galleta',
	ask: 'word',
	find
});
const needed = (total: number, divisor: number): ShareProblem => ({ type: 'needed', total, divisor, item: 'huevo' });
const check = (total: number, divisor: number): ShareProblem => ({ type: 'check', total, divisor });
const largest = (divisor: number): ShareProblem => ({ type: 'largest', divisor, total: 0 });

describe('notation', () => {
	it('writes the remainder in words, agreeing in number: «17 : 5 = 3 y sobran 2», «16 : 5 = 3 y sobra 1»', () => {
		expect(remText(17, 5)).toBe('17 : 5 = 3 y sobran 2');
		expect(remText(16, 5)).toBe('16 : 5 = 3 y sobra 1');
		expect(remText(15, 5)).toBe('15 : 5 = 3 y no sobra nada');
	});
});

describe('answers', () => {
	it('splits a division into cociente and resto', () => {
		expect(quotientOf(rem(17, 5, 'quotient'))).toBe(3);
		expect(remainderOf(rem(17, 5, 'quotient'))).toBe(2);
		expect(answerOf(rem(17, 5, 'quotient'))).toBe(3);
		expect(answerOf(rem(17, 5, 'remainder'))).toBe(2);
		expect(answerOf(dealt(17, 5, 'remainder'))).toBe(2);
	});

	it('needs one more container for what is left over: 17 huevos en cajas de 5 → 4 cajas', () => {
		expect(answerOf(needed(17, 5))).toBe(4);
	});

	it('checks a division: 5 × 3 + 2 = 17', () => {
		expect(answerOf(check(17, 5))).toBe(17);
	});

	it('knows the largest remainder is one less than the divisor', () => {
		expect(answerOf(largest(6))).toBe(5);
	});
});

describe('diagnoseShare with a remainder', () => {
	it('spots cociente and resto swapped, both ways', () => {
		expect(diagnoseShare(rem(17, 5, 'quotient'), 2)).toBe('share:swapped');
		expect(diagnoseShare(rem(17, 5, 'remainder'), 3)).toBe('share:swapped');
		expect(diagnoseShare(dealt(17, 5, 'remainder'), 3)).toBe('share:swapped');
	});

	it('spots a remainder as big as the divisor or bigger', () => {
		expect(diagnoseShare(rem(17, 5, 'remainder'), 7)).toBe('share:remainder-too-big');
		expect(diagnoseShare(rem(17, 5, 'remainder'), 5)).toBe('share:remainder-too-big');
		expect(diagnoseShare(largest(6), 6)).toBe('share:remainder-too-big');
		expect(diagnoseShare(largest(6), 9)).toBe('share:remainder-too-big');
	});

	it('spots the remainder ignored', () => {
		expect(diagnoseShare(rem(17, 5, 'remainder'), 0)).toBe('share:remainder-ignored');
		expect(diagnoseShare(needed(17, 5), 3)).toBe('share:remainder-ignored');
		expect(diagnoseShare(check(17, 5), 15)).toBe('share:remainder-ignored');
	});

	it('spots a cociente one group off', () => {
		expect(diagnoseShare(rem(17, 5, 'quotient'), 4)).toBe('share:off-by-group');
		expect(diagnoseShare(rem(23, 5, 'quotient'), 3)).toBe('share:off-by-group');
		expect(diagnoseShare(needed(17, 5), 5)).toBe('share:off-by-group');
		expect(diagnoseShare(check(17, 5), 22)).toBe('share:off-by-group');
	});

	it('falls back to the divisor, the total and other', () => {
		expect(diagnoseShare(rem(17, 6, 'quotient'), 6)).toBe('share:divisor');
		expect(diagnoseShare(rem(17, 6, 'quotient'), 17)).toBe('share:total');
		expect(diagnoseShare(rem(17, 6, 'quotient'), 9)).toBe('share:other');
		expect(diagnoseShare(rem(17, 6, 'remainder'), 1)).toBe('share:other');
	});

	it('has a set precedence: swapped > remainder ignored > too big > off by a group', () => {
		// 13 : 4 = 3 y sobra 1: 2 is both the resto+1… and q−1; 1 is the resto, so asking the cociente, 1 is swapped.
		expect(diagnoseShare(rem(13, 4, 'quotient'), 1)).toBe('share:swapped');
		// 47 : 5 = 9 y sobran 2: asked the resto, 9 is the cociente (swapped) though it is also ≥ 5.
		expect(diagnoseShare(rem(47, 5, 'remainder'), 9)).toBe('share:swapped');
		// 14 : 4 = 3 y sobran 2: asked the cociente, 2 is the resto (swapped) though it is also q − 1.
		expect(diagnoseShare(rem(14, 4, 'quotient'), 2)).toBe('share:swapped');
		// 19 : 5 = 3 y sobran 4: 3 more containers is the cociente (ignored), never swapped.
		expect(diagnoseShare(needed(19, 5), 3)).toBe('share:remainder-ignored');
		// 11 : 5 = 2 y sobra 1: 1 is swapped; 2 is ignored.
		expect(diagnoseShare(needed(11, 5), 2)).toBe('share:remainder-ignored');
		expect(diagnoseShare(needed(11, 5), 1)).toBe('share:swapped');
		// 17 : 5 asked the resto: 0 is ignored before anything else.
		expect(diagnoseShare(rem(17, 5, 'remainder'), 0)).toBe('share:remainder-ignored');
	});

	it('appends prefixed ids after the X5 ones', () => {
		for (const m of SHARE_X6_MISTAKES) expect(m.startsWith('share:')).toBe(true);
		for (const m of SHARE_X6_MISTAKES) expect(SHARE_MISTAKES as readonly string[]).not.toContain(m);
	});
});

describe('generators with a remainder', () => {
	const all = (seed: number): ShareProblem[] => [
		generateRemainder(seed, 'share', 'act', 'quotient'),
		generateRemainder(seed, 'share', 'act', 'remainder'),
		generateRemainder(seed, 'group', 'act', 'quotient'),
		generateRemainder(seed, 'group', 'act', 'remainder'),
		generateRemainder(seed, 'share', 'word', 'quotient'),
		generateRemainder(seed, 'group', 'word', 'remainder'),
		generateRemBare(seed, 'quotient'),
		generateRemBare(seed, 'remainder'),
		generateNeeded(seed),
		generateCheck(seed)
	];

	it('always has dividendo = divisor × cociente + resto, with 0 < resto < divisor', () => {
		for (let seed = 0; seed < 1000; seed++)
			for (const p of all(seed)) {
				const q = quotientOf(p);
				const r = remainderOf(p);
				expect(p.divisor * q + r).toBe(p.total);
				expect(r).toBeGreaterThan(0);
				expect(r).toBeLessThan(p.divisor);
			}
	});

	it('divides by 2 to 9 with a cociente from 1 to 9, so the tables up to ×9 are enough', () => {
		const seen = new Set<number>();
		for (let seed = 0; seed < 1000; seed++)
			for (const p of [...all(seed), generateLargest(seed)]) {
				expect(REMAINDER_DIVISORS).toContain(p.divisor);
				seen.add(p.divisor);
				if (p.type === 'largest') continue;
				expect(quotientOf(p)).toBeGreaterThanOrEqual(1);
				expect(quotientOf(p)).toBeLessThanOrEqual(9);
			}
		expect([...seen].sort()).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
	});

	it('keeps tap-to-deal small: at most 20 to move, among at most 4 children, at least 2 each', () => {
		for (let seed = 0; seed < 300; seed++) {
			const d = generateRemainder(seed, 'share', 'act', 'quotient');
			const b = generateRemainder(seed, 'group', 'act', 'quotient');
			expect(d.total).toBeLessThanOrEqual(20);
			expect(d.divisor).toBeLessThanOrEqual(4);
			expect(quotientOf(d)).toBeGreaterThanOrEqual(2);
			expect(b.total).toBeLessThanOrEqual(20);
			expect(b.divisor).toBeLessThanOrEqual(5);
		}
	});

	it('gives the same division for both questions with the same seed', () => {
		const q = generateRemBare(7, 'quotient');
		const r = generateRemBare(7, 'remainder');
		expect([q.total, q.divisor]).toEqual([r.total, r.divisor]);
	});

	it('can be steered to one divisor', () => {
		for (let seed = 0; seed < 50; seed++) expect(generateRemBare(seed, 'quotient', 7).divisor).toBe(7);
	});
});
