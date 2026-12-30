import { formatNumber } from './format';
import { numberWord } from './place-value';
import { between, rng } from './random';

/**
 * Big numbers (N8 · Grandes números): 5- to 9-digit numbers up to 999 999 999,
 * narrow no-break space (U+202F) grouping, Spanish RAE spelling with agreement
 * and apocopation, place-value table (CMM, DMM, UMM | CM, DM, UM | C, D, U),
 * decomposition, comparison and ordering.
 */

export const MAX_BIG_NUMBER = 999_999_999;

export const BIG_PLACE_CODES = ['U', 'D', 'C', 'UM', 'DM', 'CM', 'UMM', 'DMM', 'CMM'] as const;

/** All place names are feminine in Spanish textbooks («las unidades de millón»). */
export const BIG_PLACE_NAME = [
	'unidad',
	'decena',
	'centena',
	'unidad de millar',
	'decena de millar',
	'centena de millar',
	'unidad de millón',
	'decena de millón',
	'centena de millón'
] as const;

export const BIG_PLACE_NAMES = [
	'unidades',
	'decenas',
	'centenas',
	'unidades de millar',
	'decenas de millar',
	'centenas de millar',
	'unidades de millón',
	'decenas de millón',
	'centenas de millón'
] as const;

/** "1 unidad de millón", "3 unidades de millón". */
export const bigPlaceCount = (x: number, place: number): string => `${x} ${(x === 1 ? BIG_PLACE_NAME : BIG_PLACE_NAMES)[place]}`;

export const bigDigitAt = (n: number, place: number): number => Math.floor(Math.abs(n) / 10 ** place) % 10;

export const bigDigitsOf = (n: number): number => String(Math.max(0, Math.abs(Math.trunc(n)))).length;

export type Triads = { millions: number; thousands: number; units: number };

export function bigTriads(n: number): Triads {
	const v = Math.abs(Math.trunc(n));
	return {
		millions: Math.floor(v / 1_000_000),
		thousands: Math.floor((v % 1_000_000) / 1000),
		units: v % 1000
	};
}

/** Format a whole number using RAE / ADR 0001 rules (no separator for 1–4 digits, U+202F from 5 digits on). */
export const formatBig = (n: number): string => formatNumber(n);

/** Format a raw typed digit string live with U+202F grouping from 5 digits on, preserving any leading zeros. */
export function formatTyped(raw: string): string {
	const digits = raw.replace(/\D/g, '');
	if (digits.length < 5) return digits;
	return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
}

/**
 * Apocopate a 1..999 triad placed before masculine «mil» or «millones»:
 * 21 → «veintiún», 31 → «treinta y un», 101 → «ciento un», 121 → «ciento veintiún».
 */
function apocopateTriad(triad: number): string {
	const w = numberWord(triad);
	if (w.endsWith('veintiuno')) return `${w.slice(0, -9)}veintiún`;
	if (w.endsWith(' uno')) return w.slice(0, -1);
	return w;
}

/** RAE cardinal spelling for 0 to 999 999 999. */
export function bigNumberWord(n: number): string {
	if (n === 0) return 'cero';
	const { millions, thousands, units } = bigTriads(n);
	const parts: string[] = [];
	if (millions === 1) parts.push('un millón');
	else if (millions > 1) parts.push(`${apocopateTriad(millions)} millones`);
	if (thousands === 1) parts.push('mil');
	else if (thousands > 1) parts.push(`${apocopateTriad(thousands)} mil`);
	if (units > 0) parts.push(numberWord(units));
	return parts.join(' ');
}

/** Period description for compose problems: «4 millones, 35 mil y 8». */
export function periodsText(millions: number, thousands: number, units: number): string {
	const parts: string[] = [];
	if (millions === 1) parts.push('1 millón');
	else if (millions > 1) parts.push(`${millions} millones`);
	if (thousands === 1) parts.push('mil');
	else if (thousands > 1) parts.push(`${thousands} mil`);
	if (units > 0) parts.push(String(units));
	if (parts.length <= 1) return parts[0] ?? '0';
	return `${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}`;
}

/** Expanded sum parts of n, highest place first, omitting zeros: [3000000, 500000, 40]. */
export function expandedParts(n: number): { place: number; value: number }[] {
	const out: { place: number; value: number }[] = [];
	for (let p = bigDigitsOf(n) - 1; p >= 0; p--) {
		const d = bigDigitAt(n, p);
		if (d > 0) out.push({ place: p, value: d * 10 ** p });
	}
	return out;
}

export type CompareOp = '<' | '=' | '>';

export type BigNumberProblem =
	/** What digit is in `place`, or how much does that digit stand for? */
	| { type: 'place'; n: number; place: number; ask: 'digit' | 'value' }
	/** Read Spanish words and type the number in digits. */
	| { type: 'word'; n: number }
	/** Pick the correct Spanish reading for `n`. */
	| { type: 'name'; n: number }
	/** Compose the number from period counts (zero-padding inside triads!). */
	| { type: 'compose'; millions: number; thousands: number; units: number }
	/** Expanded sum with one non-zero place value missing. */
	| { type: 'split'; n: number; missingPlace: number }
	/** Compare two large numbers with <, = or >. */
	| { type: 'compare'; a: number; b: number }
	/** Order 3 distinct large numbers ascending or descending. */
	| { type: 'order'; nums: number[]; dir: 'asc' | 'desc' };

export const BIG_MISTAKES = [
	'big-numbers:missing-zero',
	'big-numbers:extra-zero',
	'big-numbers:million-as-hundred-thousand',
	'big-numbers:wrong-place',
	'big-numbers:value-not-count',
	'big-numbers:swapped-groups',
	'big-numbers:agreement',
	'big-numbers:wrong-comparison',
	'big-numbers:wrong-order',
	'big-numbers:off-by-one',
	'big-numbers:unknown'
] as const;

export type BigMistake = (typeof BIG_MISTAKES)[number];

export const AGREEMENT_SLIP = 'slip:agreement';

export function sortedOrder(nums: number[], dir: 'asc' | 'desc'): number[] {
	return [...nums].sort((a, b) => (dir === 'asc' ? a - b : b - a));
}

export function compareSign(a: number, b: number): CompareOp {
	return a < b ? '<' : a > b ? '>' : '=';
}

export function answerOf(p: BigNumberProblem): string {
	switch (p.type) {
		case 'place': {
			const d = bigDigitAt(p.n, p.place);
			return String(p.ask === 'digit' ? d : d * 10 ** p.place);
		}
		case 'word':
		case 'name':
			return String(p.n);
		case 'compose':
			return String(p.millions * 1_000_000 + p.thousands * 1000 + p.units);
		case 'split':
			return String(bigDigitAt(p.n, p.missingPlace) * 10 ** p.missingPlace);
		case 'compare':
			return compareSign(p.a, p.b);
		case 'order':
			return sortedOrder(p.nums, p.dir).join(',');
	}
}

export function isCorrectBig(p: BigNumberProblem, answer: string): boolean {
	return answer === answerOf(p);
}

/** First place from the left where `a` and `b` differ (or -1 if equal). */
export function firstDiffPlace(a: number, b: number): number {
	const top = Math.max(bigDigitsOf(a), bigDigitsOf(b)) - 1;
	for (let p = top; p >= 0; p--) {
		if (bigDigitAt(a, p) !== bigDigitAt(b, p)) return p;
	}
	return -1;
}

/** Produce a plausible wrong Spanish agreement reading for `n`, or null when none applies. */
export function agreementSlip(n: number): string | null {
	const w = bigNumberWord(n);
	const { millions, thousands } = bigTriads(n);
	if (w.includes('veintiún ')) {
		return w.replace('veintiún ', 'veintiuno ');
	}
	if (w.includes('y un ')) {
		return w.replace('y un ', 'y uno ');
	}
	if (w.includes('cien millones')) {
		return w.replace('cien millones', 'ciento millones');
	}
	if (w.includes('cien mil')) {
		return w.replace('cien mil', 'ciento mil');
	}
	if (w.includes('doscientos mil')) {
		return w.replace('doscientos mil', 'doscientas mil');
	}
	if (thousands === 1) {
		return w.replace(/\bmil\b/, 'un mil');
	}
	if (millions >= 2 && w.includes(' millones')) {
		return w.replace(' millones', ' millón');
	}
	if (millions === 1 && w.startsWith('un millón')) {
		return w.replace('un millón', 'un millones');
	}
	return null;
}

function droppedZeroVariants(n: number): number[] {
	const s = String(n);
	const out = new Set<number>();
	for (let i = 1; i < s.length; i++) {
		if (s[i] === '0') {
			const v = Number(s.slice(0, i) + s.slice(i + 1));
			if (v > 0 && v !== n) out.add(v);
		}
	}
	return [...out];
}

function swappedGroupVariants(n: number): number[] {
	const { millions, thousands, units } = bigTriads(n);
	const out = new Set<number>();
	if (thousands !== units) {
		const v = millions * 1_000_000 + units * 1000 + thousands;
		if (v > 0 && v !== n) out.add(v);
	}
	if (millions > 0 && millions !== thousands) {
		const v = thousands * 1_000_000 + millions * 1000 + units;
		if (v > 0 && v !== n) out.add(v);
	}
	return [...out];
}

export type BigChoice = { label: string; value: string };

/** Deterministic small hash so the correct option lands in varied positions. */
function shuffleChoices(items: BigChoice[], seed: number): BigChoice[] {
	const copy = [...items];
	const r = rng(seed);
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

/** Three distinct Spanish word choices for `name` problems, guaranteed to include `n` exactly once. */
export function nameOptions(n: number): BigChoice[] {
	const correctWord = bigNumberWord(n);
	const opts: BigChoice[] = [{ label: correctWord, value: String(n) }];
	const seenLabels = new Set([correctWord]);
	const seenValues = new Set([String(n)]);

	const add = (label: string, value: string) => {
		if (opts.length >= 3 || seenLabels.has(label) || seenValues.has(value)) return;
		opts.push({ label, value });
		seenLabels.add(label);
		seenValues.add(value);
	};

	// Classic misconception: 1 000 000 read as «cien mil».
	if (n === 1_000_000) add(bigNumberWord(100_000), '100000');

	const slip = agreementSlip(n);
	if (slip) add(slip, AGREEMENT_SLIP);

	for (const v of droppedZeroVariants(n)) add(bigNumberWord(v), String(v));
	for (const v of swappedGroupVariants(n)) add(bigNumberWord(v), String(v));

	// Fallbacks with nearby values of same magnitude or power of 10.
	const fallbacks = [Math.floor(n / 10), n * 10, n + 1000, n + 100_000, n - 1000, n + 10_000].filter((v) => v > 0 && v <= MAX_BIG_NUMBER && v !== n);
	for (const v of fallbacks) add(bigNumberWord(v), String(v));

	return shuffleChoices(opts, n * 31 + 7);
}

/** Numeric target for word/name/compose problems, or null for others. */
function wholeTarget(p: BigNumberProblem): number | null {
	if (p.type === 'word' || p.type === 'name') return p.n;
	if (p.type === 'compose') return p.millions * 1_000_000 + p.thousands * 1000 + p.units;
	return null;
}

export function diagnoseBig(p: BigNumberProblem, answer: string): BigMistake {
	if (isCorrectBig(p, answer)) return 'big-numbers:unknown';

	if (p.type === 'compare') return 'big-numbers:wrong-comparison';
	if (p.type === 'order') return 'big-numbers:wrong-order';
	if (p.type === 'name' && answer === AGREEMENT_SLIP) return 'big-numbers:agreement';

	const numeric = /^\d+$/.test(answer) ? Number(answer) : null;
	if (numeric === null) return 'big-numbers:unknown';

	const expected = Number(answerOf(p));
	const target = wholeTarget(p);

	if (target === 1_000_000 && numeric === 100_000) return 'big-numbers:million-as-hundred-thousand';

	if (p.type === 'place') {
		const d = bigDigitAt(p.n, p.place);
		if (p.ask === 'digit') {
			if (p.place > 0 && d > 0 && numeric === d * 10 ** p.place) return 'big-numbers:value-not-count';
			for (let q = 0; q < bigDigitsOf(p.n); q++) {
				if (q !== p.place && bigDigitAt(p.n, q) === numeric) return 'big-numbers:wrong-place';
			}
		} else {
			if (numeric === d) return 'big-numbers:wrong-place';
			if (p.place > 0 && numeric === d * 10 ** (p.place - 1)) return 'big-numbers:missing-zero';
			if (numeric === d * 10 ** (p.place + 1)) return 'big-numbers:extra-zero';
		}
	}

	if (p.type === 'split') {
		const d = bigDigitAt(p.n, p.missingPlace);
		if (numeric === d) return 'big-numbers:wrong-place';
		if (numeric > 0 && numeric < expected && String(expected).startsWith(String(numeric)) && expected % numeric === 0) return 'big-numbers:missing-zero';
		if (numeric > expected && String(numeric).startsWith(String(expected)) && numeric % expected === 0) return 'big-numbers:extra-zero';
	}

	if (target !== null) {
		if (swappedGroupVariants(target).includes(numeric)) return 'big-numbers:swapped-groups';
		if (droppedZeroVariants(target).includes(numeric)) return 'big-numbers:missing-zero';
		const tNoZero = String(target).replaceAll('0', '');
		const aNoZero = String(numeric).replaceAll('0', '');
		if (numeric < target && tNoZero === aNoZero) return 'big-numbers:missing-zero';
		if (numeric > target && tNoZero === aNoZero) return 'big-numbers:extra-zero';
	}

	if (Math.abs(numeric - expected) === 1) return 'big-numbers:off-by-one';
	return 'big-numbers:unknown';
}

/** Generate a 7- to 9-digit number with distinct non-zero digits where requested. */
function distinctBigNumber(r: () => number, digits: number): number {
	const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
	const picked: number[] = [];
	for (let i = 0; i < digits; i++) {
		const idx = Math.floor(r() * pool.length);
		picked.push(pool.splice(idx, 1)[0]);
	}
	return Number(picked.join(''));
}

export function generatePlace(seed: number, ask: 'digit' | 'value' = 'digit', minDigits = 7, maxDigits = 9): Extract<BigNumberProblem, { type: 'place' }> {
	const r = rng(seed);
	const digits = between(r, minDigits, maxDigits);
	const n = distinctBigNumber(r, digits);
	const place = ask === 'value' ? between(r, Math.max(3, digits - 3), digits - 1) : between(r, 0, digits - 1);
	return { type: 'place', n, place, ask };
}

export function generateWord(seed: number, kind: 'zero' | 'agreement' | 'any' = 'any'): Extract<BigNumberProblem, { type: 'word' }> {
	const r = rng(seed);
	if (kind === 'agreement') {
		const pool = [
			1_000_000, 1_021_000, 1_100_000, 2_000_000, 2_200_000, 21_000_000, 31_000_000, 100_000_000, 101_000_000, 125_000_000, 200_000_000, 221_000_000,
			500_000_000, 121_000, 100_000
		];
		return { type: 'word', n: pool[between(r, 0, pool.length - 1)] };
	}
	if (kind === 'zero') {
		const m = between(r, 1, 999);
		const patterns: (() => number)[] = [
			() => m * 1_000_000 + between(r, 1, 9) * 1000 + between(r, 1, 9),
			() => m * 1_000_000 + between(r, 1, 9) * 10_000 + between(r, 1, 9) * 10,
			() => m * 1_000_000 + between(r, 1, 99) * 1000,
			() => m * 1_000_000 + between(r, 1, 99)
		];
		return { type: 'word', n: patterns[between(r, 0, patterns.length - 1)]() };
	}
	const m = between(r, 1, 99);
	const t = between(r, 0, 999);
	const u = between(r, 0, 999);
	return { type: 'word', n: m * 1_000_000 + t * 1000 + u };
}

export function generateName(seed: number): Extract<BigNumberProblem, { type: 'name' }> {
	const r = rng(seed);
	const roll = r();
	if (roll < 0.45) return { type: 'name', n: generateWord(seed + 1, 'agreement').n };
	if (roll < 0.85) return { type: 'name', n: generateWord(seed + 2, 'zero').n };
	return { type: 'name', n: generateWord(seed + 3, 'any').n };
}

export function generateCompose(seed: number, withZeros = true): Extract<BigNumberProblem, { type: 'compose' }> {
	const r = rng(seed);
	const millions = between(r, 1, 250);
	if (!withZeros) {
		return { type: 'compose', millions, thousands: between(r, 100, 999), units: between(r, 100, 999) };
	}
	const mode = between(r, 0, 2);
	if (mode === 0) return { type: 'compose', millions, thousands: between(r, 1, 99), units: between(r, 1, 99) };
	if (mode === 1) return { type: 'compose', millions, thousands: 0, units: between(r, 1, 999) };
	return { type: 'compose', millions, thousands: between(r, 1, 99), units: 0 };
}

export function generateSplit(seed: number): Extract<BigNumberProblem, { type: 'split' }> {
	const r = rng(seed);
	const digits = between(r, 7, 9);
	const n = distinctBigNumber(r, digits);
	const maxKeep = between(r, 4, 6);
	let val = n;
	// Drop a couple of lower places so the expanded sum stays concise on phones.
	for (let p = 0; p < digits && expandedParts(val).length > maxKeep; p++) {
		if (p === digits - 1) break;
		val -= bigDigitAt(val, p) * 10 ** p;
	}
	const parts = expandedParts(val);
	const pick = parts[between(r, 0, parts.length - 1)];
	return { type: 'split', n: val, missingPlace: pick.place };
}

export function generateCompare(seed: number): Extract<BigNumberProblem, { type: 'compare' }> {
	const r = rng(seed);
	const roll = seed % 5;
	if (roll === 0) {
		// Equal pair
		const a = distinctBigNumber(r, between(r, 6, 8));
		return { type: 'compare', a, b: a };
	}
	if (roll === 1 || roll === 2) {
		// Different digit count (classic trap: 980 000 vs 1 020 000)
		const small = between(r, 600, 999) * 1000 + between(r, 0, 9) * 100;
		const big = between(r, 1, 2) * 1_000_000 + between(r, 0, 99) * 1000;
		return r() < 0.5 ? { type: 'compare', a: small, b: big } : { type: 'compare', a: big, b: small };
	}
	// Same digit count, differing at a middle place
	const m = between(r, 1, 95);
	const d1 = between(r, 1, 8);
	const d2 = d1 + between(r, 1, 9 - d1);
	const place = between(r, 2, 5);
	const base = m * 1_000_000 + between(r, 0, 9) * 10 ** (place === 5 ? 4 : 5);
	const a = base + d1 * 10 ** place + between(r, 1, 9) * 10;
	const b = base + d2 * 10 ** place + between(r, 1, 9) * 10;
	return r() < 0.5 ? { type: 'compare', a, b } : { type: 'compare', a: b, b: a };
}

export function generateOrder(seed: number, dir: 'asc' | 'desc' = 'asc'): Extract<BigNumberProblem, { type: 'order' }> {
	const r = rng(seed);
	const baseM = between(r, 1, 50);
	const candidates = new Set<number>();
	const mixed = r() < 0.45;
	if (mixed) {
		candidates.add(between(r, 700, 999) * 1000);
		candidates.add(1_000_000 + between(r, 10, 95) * 1000);
		candidates.add(1_000_000 + between(r, 120, 450) * 1000);
	} else {
		while (candidates.size < 3) {
			const h = between(r, 0, 4);
			const t = between(r, 0, 9) * 10;
			candidates.add(baseM * 1_000_000 + h * 100_000 + t * 1000);
		}
	}
	const nums = [...candidates];
	const target = sortedOrder(nums, dir);
	// Shuffle until different from already-sorted target.
	for (let tries = 0; tries < 10; tries++) {
		const shuffled = [...nums];
		for (let i = shuffled.length - 1; i > 0; i--) {
			const j = Math.floor(r() * (i + 1));
			[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
		}
		if (shuffled.join(',') !== target.join(',')) {
			return { type: 'order', nums: shuffled, dir };
		}
	}
	return { type: 'order', nums: [...target].reverse(), dir };
}
