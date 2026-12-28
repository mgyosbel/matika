import { between, pick, rng } from './random';

/**
 * Multiples and divisors (X13 Múltiplos y divisores). «a es múltiplo de b», «b es divisor de a» and «a es divisible
 * entre b» say the same fact: a : b gives resto 0 (X6). Divisibility rules for 2, 5 and 10 (last digit) and 3 (digit
 * sum). Prime numbers have exactly 2 divisors; composite numbers more. 1 is neither: it has only 1 divisor, so it is
 * never asked as prime or composite. Numbers ≤ 100; primes and divisors up to 50. Every fact is computed.
 */
export const MAX = 100;
export const PRIME_MAX = 50;

/** The relation a question asks about, read «x es múltiplo de y», «x es divisor de y», «x es divisible entre y». */
export type Rel = 'multiple' | 'divisor' | 'divisible';
/** What a «pick all» question looks for among its options: multiples of n, divisors of n, or primes (n unused, 0). */
export type PickKind = 'multiple' | 'divisor' | 'prime';
/** The numbers whose rule is taught: last digit for 2, 5 and 10; digit sum for 3. */
export const RULE_DIVISORS = [2, 3, 5, 10] as const;

export type DivisibilityProblem =
	/** «¿Es x múltiplo de y?»: Sí (1) or No (0). */
	| { type: 'relation'; rel: Rel; x: number; y: number }
	/** «¿Cuáles de estos números son múltiplos de n / divisores de n / primos?»: every right option and nothing else. */
	| { type: 'pick'; kind: PickKind; n: number; options: number[] }
	/** «¿Cuántos divisores tiene n?». */
	| { type: 'count'; n: number }
	/** «¿El n es primo o compuesto?»: primo (1) or compuesto (0); n ≥ 2. */
	| { type: 'prime'; n: number };

export type DivisibilityAnswer = number | number[];

export const YES = 1;
export const NO = 0;
export const PRIME = 1;
export const COMPOSITE = 0;
export const YES_NO = [
	{ label: 'Sí', value: YES },
	{ label: 'No', value: NO }
];
export const PRIME_OPTIONS = [
	{ label: 'Primo', value: PRIME },
	{ label: 'Compuesto', value: COMPOSITE }
];

export const DIVISIBILITY_MISTAKES = [
	/** 1 picked as a prime. */
	'divisibility:one-prime',
	/** An even number other than 2 called prime. */
	'divisibility:even-prime',
	/** Múltiplo and divisor swapped: «4 es múltiplo de 28», or divisors picked for multiples. */
	'divisibility:swapped',
	/** The rule of 3 applied to the last digit (73 «divisible entre 3» because it ends in 3). */
	'divisibility:rule3-last-digit',
	/** A multiple, divisor or prime forgotten in a list (or a divisor left out of the count), nothing extra. */
	'divisibility:missed',
	/** A number picked that does not belong. */
	'divisibility:extra',
	'divisibility:unknown'
] as const;

export type DivisibilityMistake = (typeof DIVISIBILITY_MISTAKES)[number];
type Known = Exclude<DivisibilityMistake, 'divisibility:unknown'>;

/** When an answer fits several mistakes, the first one here names it. */
export const PRECEDENCE = DIVISIBILITY_MISTAKES.filter((m) => m !== 'divisibility:unknown') as Known[];

export const divides = (d: number, n: number) => d > 0 && n % d === 0;

/** The multiples of n from n up to max: n × 1, n × 2… */
export function multiplesOf(n: number, max = MAX): number[] {
	const out: number[] = [];
	for (let m = n; m <= max; m += n) out.push(m);
	return out;
}

/** Every divisor of n, smallest first, found as the pairs d × (n : d). */
export function divisorsOf(n: number): number[] {
	const small: number[] = [];
	const big: number[] = [];
	for (let d = 1; d * d <= n; d++)
		if (n % d === 0) {
			small.push(d);
			if (d * d !== n) big.unshift(n / d);
		}
	return [...small, ...big];
}

/** The rectangles of n squares: rows × columns with rows ≤ columns. A prime makes only 1 × n. */
export const rectanglesOf = (n: number): [number, number][] =>
	divisorsOf(n)
		.filter((d) => d * d <= n)
		.map((d) => [d, n / d]);

export const isPrime = (n: number) => divisorsOf(n).length === 2;
export const isComposite = (n: number) => divisorsOf(n).length > 2;

export const digitsOf = (n: number) => String(n).split('').map(Number);
export const lastDigit = (n: number) => n % 10;
export const digitSum = (n: number) => digitsOf(n).reduce((a, b) => a + b, 0);

/** The divisibility rule for d ∈ {2, 3, 5, 10}, by digits alone. */
export function byRule(d: (typeof RULE_DIVISORS)[number], n: number): boolean {
	switch (d) {
		case 2:
		case 5:
		case 10:
			return RULE_DIGITS[d].includes(lastDigit(n));
		case 3:
			return digitSum(n) % 3 === 0;
	}
}

/** The last digits that make a number divisible by 2, 5 and 10. */
export const RULE_DIGITS: Record<2 | 5 | 10, readonly number[]> = { 2: [0, 2, 4, 6, 8], 5: [0, 5], 10: [0] };

/** The rule of 3 misapplied to the last digit: it ends in 3, 6 or 9 (a final 0 is left out: it is the rule of 10, not a misread rule of 3). */
export const lastDigitThree = (n: number) => [3, 6, 9].includes(lastDigit(n));

/** Whether «x es múltiplo de / divisor de / divisible entre y» is true. */
export const holds = (rel: Rel, x: number, y: number) => (rel === 'divisor' ? divides(x, y) : divides(y, x));

export const isRuleDivisor = (y: number): y is (typeof RULE_DIVISORS)[number] => (RULE_DIVISORS as readonly number[]).includes(y);

/** Whether a number belongs in a «pick all» answer. */
export function belongs(kind: PickKind, n: number, o: number): boolean {
	if (kind === 'multiple') return divides(n, o);
	if (kind === 'divisor') return divides(o, n);
	return isPrime(o);
}

export function answerOf(p: DivisibilityProblem): DivisibilityAnswer {
	switch (p.type) {
		case 'relation':
			return holds(p.rel, p.x, p.y) ? YES : NO;
		case 'pick':
			return p.options.filter((o) => belongs(p.kind, p.n, o));
		case 'count':
			return divisorsOf(p.n).length;
		case 'prime':
			return isPrime(p.n) ? PRIME : COMPOSITE;
	}
}

const sorted = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);

export function isCorrect(p: DivisibilityProblem, answer: DivisibilityAnswer): boolean {
	const right = answerOf(p);
	if (Array.isArray(right)) return Array.isArray(answer) && sorted(answer).join() === right.join();
	return answer === right;
}

/** Every mistake a wrong answer fits; diagnose names the first by PRECEDENCE. */
export function mistakesOf(p: DivisibilityProblem, answer: DivisibilityAnswer): Known[] {
	const out: Known[] = [];
	if (isCorrect(p, answer)) return out;
	switch (p.type) {
		case 'relation': {
			const said = answer === YES;
			if (said && !holds(p.rel, p.x, p.y) && holds(p.rel, p.y, p.x)) out.push('divisibility:swapped');
			if (p.rel === 'divisible' && p.y === 3 && said === lastDigitThree(p.x)) out.push('divisibility:rule3-last-digit');
			break;
		}
		case 'prime':
			if (answer === PRIME && p.n % 2 === 0 && p.n !== 2) out.push('divisibility:even-prime');
			break;
		case 'count': {
			const c = divisorsOf(p.n).length;
			if (typeof answer === 'number' && answer < c && answer >= c - 2) out.push('divisibility:missed');
			break;
		}
		case 'pick': {
			if (!Array.isArray(answer)) break;
			const picked = sorted(answer).filter((o) => p.options.includes(o));
			const right = answerOf(p) as number[];
			const extras = picked.filter((o) => !right.includes(o));
			const missing = right.filter((o) => !picked.includes(o));
			if (p.kind === 'prime') {
				if (extras.includes(1)) out.push('divisibility:one-prime');
				if (extras.some((o) => o % 2 === 0 && o !== 2)) out.push('divisibility:even-prime');
			}
			if (p.kind !== 'prime') {
				const other = p.options.filter((o) => belongs(p.kind === 'multiple' ? 'divisor' : 'multiple', p.n, o));
				if (other.length && picked.join() === other.join()) out.push('divisibility:swapped');
			}
			if (p.kind === 'multiple' && p.n === 3 && picked.join() === p.options.filter(lastDigitThree).join()) out.push('divisibility:rule3-last-digit');
			if (missing.length && !extras.length) out.push('divisibility:missed');
			if (extras.length) out.push('divisibility:extra');
			break;
		}
	}
	return out;
}

export function diagnose(p: DivisibilityProblem, answer: DivisibilityAnswer): DivisibilityMistake {
	const found = mistakesOf(p, answer);
	return PRECEDENCE.find((m) => found.includes(m)) ?? 'divisibility:unknown';
}

// Generators. Every one is seeded and checks its own facts.

/** «¿Es x múltiplo de y?» and friends. `truth` picks Sí or No; `swapped` asks the true fact backwards (always No). */
export function generateRelation(seed: number, rel: Rel, truth: boolean, swapped = false): DivisibilityProblem {
	const r = rng(seed);
	const b = between(r, 2, 10);
	// Within the tables: q × b with q up to 10, or between two of its rows.
	const q = between(r, 2, truth || swapped ? 10 : 9);
	const a = truth || swapped ? b * q : b * q + between(r, 1, b - 1);
	// The natural order: «a es múltiplo de b», «b es divisor de a», «a es divisible entre b».
	const [x, y] = rel === 'divisor' ? [b, a] : [a, b];
	return swapped ? { type: 'relation', rel, x: y, y: x } : { type: 'relation', rel, x, y };
}

/** «¿Es n divisible entre d?» for d ∈ {2, 3, 5, 10}, n from 10 to 100. For 3, `trap` gives an n whose last digit misleads. */
export function generateRule(seed: number, d: (typeof RULE_DIVISORS)[number], truth: boolean, trap = false): DivisibilityProblem {
	const r = rng(seed);
	const ok = (n: number) => byRule(d, n) === truth && (!trap || (lastDigitThree(n) !== truth && lastDigit(n) !== 0));
	const pool = Array.from({ length: MAX - 9 }, (_, i) => i + 10).filter(ok);
	return { type: 'relation', rel: 'divisible', x: pick(r, pool), y: d };
}

function shuffleTake(r: () => number, xs: number[], k: number): number[] {
	const pool = [...xs];
	const out: number[] = [];
	while (out.length < k && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
	return out;
}

export const PICK_SIZE = 8;

/** «¿Cuáles son múltiplos de n?», within the table (up to 10 × n): 3–4 multiples, a divisor of n (the swap trap) and near misses; 8 options in order. */
export function generatePickMultiples(seed: number, n?: number): DivisibilityProblem {
	const r = rng(seed);
	const m = n ?? pick(r, [3, 4, 5, 6, 7, 8, 9]);
	const yes = shuffleTake(
		r,
		multiplesOf(m, 10 * m).filter((x) => x > m),
		between(r, 3, 4)
	);
	const trap = pick(
		r,
		divisorsOf(m).filter((d) => d < m)
	);
	const near = Array.from({ length: 10 * m }, (_, i) => i + 1).filter((x) => x > m && !divides(m, x) && x !== trap);
	const no = shuffleTake(r, near, PICK_SIZE - yes.length - 1);
	return {
		type: 'pick',
		kind: 'multiple',
		n: m,
		options: sorted([...yes, trap, ...no])
	};
}

/** Numbers up to 50 with exactly 6 divisors, so the options fit. */
export const PICK_DIVISOR_NUMBERS = [12, 18, 20, 28, 32, 44, 45, 50];

/** «¿Cuáles son divisores de n?»: every divisor of n, 2 numbers that are not, and 2·n (the swap trap). */
export function generatePickDivisors(seed: number, n?: number): DivisibilityProblem {
	const r = rng(seed);
	const m = n ?? pick(r, PICK_DIVISOR_NUMBERS);
	const not = Array.from({ length: m - 2 }, (_, i) => i + 2).filter((x) => !divides(x, m));
	return {
		type: 'pick',
		kind: 'divisor',
		n: m,
		options: sorted([...divisorsOf(m), ...shuffleTake(r, not, 2), 2 * m])
	};
}

/** «¿Cuáles son primos?»: 8 numbers up to 50 with 3 or 4 primes, an even composite, and sometimes 1. */
export function generatePickPrimes(seed: number, withOne = false): DivisibilityProblem {
	const r = rng(seed);
	const upTo = Array.from({ length: PRIME_MAX - 1 }, (_, i) => i + 2);
	const primes = shuffleTake(r, upTo.filter(isPrime), between(r, 3, 4));
	const even = pick(
		r,
		upTo.filter((x) => x % 2 === 0 && x > 2)
	);
	const odd = upTo.filter((x) => x % 2 === 1 && isComposite(x));
	const rest = shuffleTake(r, odd, PICK_SIZE - primes.length - 1 - (withOne ? 1 : 0));
	return {
		type: 'pick',
		kind: 'prime',
		n: 0,
		options: sorted([...primes, even, ...rest, ...(withOne ? [1] : [])])
	};
}

/** «¿Cuántos divisores tiene n?», n from 2 to 50; `prime` picks a prime or a composite. */
export function generateCount(seed: number, prime: boolean): DivisibilityProblem {
	const r = rng(seed);
	const pool = Array.from({ length: PRIME_MAX - 3 }, (_, i) => i + 4).filter((x) => isPrime(x) === prime);
	return { type: 'count', n: pick(r, pool) };
}

/** «¿El n es primo o compuesto?», n from 2 to 50 (never 1). `kind` 'even' gives an even composite. */
export function generatePrime(seed: number, kind: 'prime' | 'composite' | 'even'): DivisibilityProblem {
	const r = rng(seed);
	const ok = (x: number) => (kind === 'prime' ? isPrime(x) : kind === 'even' ? x % 2 === 0 && x > 2 : x % 2 === 1 && isComposite(x));
	const pool = Array.from({ length: PRIME_MAX - 1 }, (_, i) => i + 2).filter(ok);
	return { type: 'prime', n: pick(r, pool) };
}
