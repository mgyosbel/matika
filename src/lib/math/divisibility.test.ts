import { describe, expect, it } from 'vitest';
import {
	answerOf,
	byRule,
	diagnose,
	DIVISIBILITY_MISTAKES,
	divisorsOf,
	generateCount,
	generatePickDivisors,
	generatePickMultiples,
	generatePickPrimes,
	generatePrime,
	generateRelation,
	generateRule,
	holds,
	isComposite,
	isCorrect,
	isPrime,
	mistakesOf,
	multiplesOf,
	PICK_SIZE,
	PRECEDENCE,
	rectanglesOf,
	RULE_DIVISORS,
	type DivisibilityProblem
} from './divisibility';

const N = Array.from({ length: 100 }, (_, i) => i + 1);
const bruteDivisors = (n: number) => N.filter((d) => d <= n && n % d === 0);

describe('facts, cross-checked by brute force over 1–100', () => {
	it('lists multiples', () => {
		for (const n of N) expect(multiplesOf(n)).toEqual(N.filter((m) => m % n === 0));
		expect(multiplesOf(4, 40)).toEqual([4, 8, 12, 16, 20, 24, 28, 32, 36, 40]);
	});

	it('lists divisors', () => {
		for (const n of N) expect(divisorsOf(n)).toEqual(bruteDivisors(n));
		expect(divisorsOf(12)).toEqual([1, 2, 3, 4, 6, 12]);
	});

	it('finds primes, with 1 neither prime nor composite', () => {
		const primes = N.filter(isPrime);
		expect(primes).toEqual(N.filter((n) => bruteDivisors(n).length === 2));
		expect(primes).toHaveLength(25);
		expect(primes.slice(0, 5)).toEqual([2, 3, 5, 7, 11]);
		expect(isPrime(1)).toBe(false);
		expect(isComposite(1)).toBe(false);
		for (const n of N.slice(1)) expect(isPrime(n) !== isComposite(n)).toBe(true);
	});

	it('makes one rectangle for a prime and one per divisor pair otherwise', () => {
		for (const n of N.slice(1)) {
			const rs = rectanglesOf(n);
			for (const [a, b] of rs) expect(a * b).toBe(n);
			expect(rs.length === 1).toBe(isPrime(n));
			expect(rs.flat().sort((a, b) => a - b)).toEqual([...new Set(bruteDivisors(n))].flatMap((d) => (d * d === n ? [d, d] : [d])));
		}
		expect(rectanglesOf(12)).toEqual([
			[1, 12],
			[2, 6],
			[3, 4]
		]);
	});

	it('applies the rules for 2, 3, 5 and 10 exactly', () => {
		for (const d of RULE_DIVISORS) for (const n of N) expect(byRule(d, n)).toBe(n % d === 0);
	});

	it('reads the three phrases both ways', () => {
		expect(holds('multiple', 28, 4)).toBe(true);
		expect(holds('multiple', 4, 28)).toBe(false);
		expect(holds('divisor', 4, 28)).toBe(true);
		expect(holds('divisor', 28, 4)).toBe(false);
		expect(holds('divisible', 28, 4)).toBe(true);
		expect(holds('divisible', 4, 28)).toBe(false);
		for (const a of N) for (const b of N) expect(holds('multiple', a, b)).toBe(holds('divisor', b, a));
	});
});

const pick = (p: DivisibilityProblem, a: number[]) => diagnose(p, a);

describe('grading and diagnosis', () => {
	const mult4: DivisibilityProblem = {
		type: 'pick',
		kind: 'multiple',
		n: 4,
		options: [2, 8, 12, 14, 21, 28, 30, 33]
	};
	const primes: DivisibilityProblem = {
		type: 'pick',
		kind: 'prime',
		n: 0,
		options: [1, 4, 7, 9, 11, 13, 15, 23]
	};

	it('grades «pick all» exactly: every right option and nothing else, in any order', () => {
		expect(answerOf(mult4)).toEqual([8, 12, 28]);
		expect(isCorrect(mult4, [28, 8, 12])).toBe(true);
		expect(isCorrect(mult4, [8, 12])).toBe(false);
		expect(isCorrect(mult4, [8, 12, 28, 30])).toBe(false);
		expect(isCorrect(mult4, 3)).toBe(false);
	});

	it('names each mistake', () => {
		expect(pick(mult4, [8, 12])).toBe('divisibility:missed');
		expect(pick(mult4, [8, 12, 28, 30])).toBe('divisibility:extra');
		expect(pick(mult4, [2, 8, 12, 28])).toBe('divisibility:extra');
		expect(pick(mult4, [2])).toBe('divisibility:swapped');
		expect(pick(primes, [1, 7, 11, 13, 23])).toBe('divisibility:one-prime');
		expect(pick(primes, [4, 7, 11, 13, 23])).toBe('divisibility:even-prime');
		expect(diagnose({ type: 'prime', n: 14 }, 1)).toBe('divisibility:even-prime');
		expect(diagnose({ type: 'relation', rel: 'multiple', x: 4, y: 28 }, 1)).toBe('divisibility:swapped');
		expect(diagnose({ type: 'relation', rel: 'divisor', x: 28, y: 4 }, 1)).toBe('divisibility:swapped');
		expect(diagnose({ type: 'relation', rel: 'divisible', x: 73, y: 3 }, 1)).toBe('divisibility:rule3-last-digit');
		expect(diagnose({ type: 'relation', rel: 'divisible', x: 72, y: 3 }, 0)).toBe('divisibility:rule3-last-digit');
		expect(diagnose({ type: 'count', n: 12 }, 5)).toBe('divisibility:missed');
		expect(diagnose({ type: 'count', n: 12 }, 9)).toBe('divisibility:unknown');
	});

	it('calls a pick list swapped only when the picks are exactly the other kind', () => {
		const mult6: DivisibilityProblem = { type: 'pick', kind: 'multiple', n: 6, options: [2, 3, 12, 18, 20, 30, 33, 54] };
		expect(pick(mult6, [2, 12, 18, 30, 54])).toBe('divisibility:extra');
		expect(pick(mult6, [2, 3])).toBe('divisibility:swapped');
		const div12: DivisibilityProblem = { type: 'pick', kind: 'divisor', n: 12, options: [1, 2, 3, 4, 5, 6, 7, 12, 24] };
		expect(pick(div12, [1, 2, 3, 4, 6, 12, 24])).toBe('divisibility:extra');
		expect(pick(div12, [12, 24])).toBe('divisibility:swapped');
	});

	it('reads the rule-of-3 slip only from a last digit 3, 6 or 9, never 0', () => {
		expect(diagnose({ type: 'relation', rel: 'divisible', x: 40, y: 3 }, 1)).toBe('divisibility:unknown');
		expect(diagnose({ type: 'relation', rel: 'divisible', x: 46, y: 3 }, 1)).toBe('divisibility:rule3-last-digit');
		for (let s = 0; s < 500; s++)
			for (const t of [true, false]) {
				const p = generateRule(s, 3, t, true);
				if (p.type !== 'relation') throw new Error();
				expect(p.x % 10).not.toBe(0);
			}
	});

	it('follows PRECEDENCE when an answer fits several mistakes', () => {
		expect(PRECEDENCE).toEqual(DIVISIBILITY_MISTAKES.slice(0, -1));
		expect(mistakesOf(primes, [1, 4, 7, 11, 13, 23])).toEqual(['divisibility:one-prime', 'divisibility:even-prime', 'divisibility:extra']);
		expect(pick(primes, [1, 4, 7, 11, 13, 23])).toBe('divisibility:one-prime');
		const mult3: DivisibilityProblem = {
			type: 'pick',
			kind: 'multiple',
			n: 3,
			options: [9, 12, 13, 15, 26, 30, 36, 41]
		};
		// Last digits 9, 3, 6, 6 picked (30, ending in 0, left out): 13 and 26 are wrong, 12 and 15 forgotten.
		expect(mistakesOf(mult3, [9, 13, 26, 36])).toEqual(['divisibility:rule3-last-digit', 'divisibility:extra']);
		expect(pick(mult3, [9, 13, 26, 36])).toBe('divisibility:rule3-last-digit');
		const mult3b: DivisibilityProblem = {
			type: 'pick',
			kind: 'multiple',
			n: 3,
			options: [9, 12, 15, 22, 30, 41]
		};
		// Only the ones ending in 3, 6 or 9, all right but some forgotten: rule3 before missed.
		expect(mistakesOf(mult3b, [9])).toEqual(['divisibility:rule3-last-digit', 'divisibility:missed']);
		expect(pick(mult3b, [9])).toBe('divisibility:rule3-last-digit');
	});
});

describe('generators', () => {
	const seeds = Array.from({ length: 200 }, (_, i) => i);

	it('ask relations with the answer asked for, swapped ones always No, within 100', () => {
		for (const s of seeds)
			for (const rel of ['multiple', 'divisor', 'divisible'] as const)
				for (const truth of [true, false]) {
					const p = generateRelation(s, rel, truth);
					if (p.type !== 'relation') throw new Error();
					expect(answerOf(p)).toBe(truth ? 1 : 0);
					expect(Math.max(p.x, p.y)).toBeLessThanOrEqual(100);
					expect(Math.max(p.x, p.y)).toBeLessThan(11 * Math.min(p.x, p.y));
					expect(p.x).not.toBe(p.y);
					const q = generateRelation(s, rel, true, true);
					if (q.type !== 'relation') throw new Error();
					expect(answerOf(q)).toBe(0);
					expect(diagnose(q, 1)).toBe('divisibility:swapped');
				}
	});

	it('gives rule questions, and 3-traps where the last digit misleads', () => {
		for (const s of seeds) {
			for (const d of RULE_DIVISORS) for (const t of [true, false]) expect(answerOf(generateRule(s, d, t))).toBe(t ? 1 : 0);
			const trap = generateRule(s, 3, s % 2 === 0, true);
			expect(diagnose(trap, 1 - (answerOf(trap) as number))).toBe('divisibility:rule3-last-digit');
		}
	});

	it('makes «pick all» lists of distinct options up to 100 with at least 2 right and 2 wrong, never 1 in multiples or divisors', () => {
		for (const s of seeds)
			for (const p of [generatePickMultiples(s), generatePickDivisors(s), generatePickPrimes(s), generatePickPrimes(s, true)]) {
				if (p.type !== 'pick') throw new Error();
				expect(new Set(p.options).size).toBe(p.options.length);
				expect(p.options).toEqual([...p.options].sort((a, b) => a - b));
				expect(Math.max(...p.options)).toBeLessThanOrEqual(100);
				expect(p.options.length).toBeLessThanOrEqual(PICK_SIZE + 1);
				const right = answerOf(p) as number[];
				expect(right.length).toBeGreaterThanOrEqual(2);
				expect(p.options.length - right.length).toBeGreaterThanOrEqual(2);
				if (p.kind === 'prime') expect(Math.max(...p.options)).toBeLessThanOrEqual(50);
			}
	});

	it('asks primes and counts from 2 to 50, never 1', () => {
		for (const s of seeds) {
			for (const k of ['prime', 'composite', 'even'] as const) {
				const p = generatePrime(s, k);
				if (p.type !== 'prime') throw new Error();
				expect(p.n).toBeGreaterThanOrEqual(2);
				expect(p.n).toBeLessThanOrEqual(50);
				expect(answerOf(p)).toBe(k === 'prime' ? 1 : 0);
			}
			for (const pr of [true, false]) {
				const c = generateCount(s, pr);
				if (c.type !== 'count') throw new Error();
				expect(c.n).toBeGreaterThan(1);
				expect(answerOf(c) === 2).toBe(pr);
			}
		}
	});
});
