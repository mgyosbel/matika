import { numberWord } from './place-value';
import { between, rng } from './random';

/**
 * Roman numerals from I (1) to M (1000) for N7 (Números romanos): conversion, strict validation,
 * structural breakdown, Spanish context readings, problem generation, and Diagnosed mistakes.
 */

export const ROMAN_SYMBOLS = [
	{ symbol: 'I', value: 1, repeatable: true },
	{ symbol: 'V', value: 5, repeatable: false },
	{ symbol: 'X', value: 10, repeatable: true },
	{ symbol: 'L', value: 50, repeatable: false },
	{ symbol: 'C', value: 100, repeatable: true },
	{ symbol: 'D', value: 500, repeatable: false },
	{ symbol: 'M', value: 1000, repeatable: true }
] as const;

export type RomanSymbol = (typeof ROMAN_SYMBOLS)[number]['symbol'];

export const ROMAN_VALUE: Record<RomanSymbol, number> = {
	I: 1,
	V: 5,
	X: 10,
	L: 50,
	C: 100,
	D: 500,
	M: 1000
};

export const MAX_ROMAN = 1000;

const ENCODE_TABLE: readonly [string, number][] = [
	['M', 1000],
	['CM', 900],
	['D', 500],
	['CD', 400],
	['C', 100],
	['XC', 90],
	['L', 50],
	['XL', 40],
	['X', 10],
	['IX', 9],
	['V', 5],
	['IV', 4],
	['I', 1]
];

const VALID_SUBTRACTIVE = new Set(['IV', 'IX', 'XL', 'XC', 'CD', 'CM']);
export const REPEAT_VLD = /V.*V|L.*L|D.*D/;
const REPEAT_OVER_3 = /I{4}|X{4}|C{4}|M{4}/;
const ONLY_ROMAN = /^[IVXLCDM]+$/;

/** Converts an integer in 1..1000 to its canonical uppercase Roman numeral. */
export function toRoman(n: number): string {
	if (!Number.isInteger(n) || n < 1 || n > MAX_ROMAN) {
		throw new RangeError(`Roman numeral out of range (1..${MAX_ROMAN}): ${n}`);
	}
	let rest = n;
	let out = '';
	for (const [roman, val] of ENCODE_TABLE) {
		while (rest >= val) {
			out += roman;
			rest -= val;
		}
	}
	return out;
}

export type RomanParseError = 'empty' | 'bad-symbol' | 'repeat-vld' | 'repeat-over-3' | 'bad-subtractive' | 'order';

export type RomanParseResult = { valid: true; value: number } | { valid: false; reason: RomanParseError };

/** Strictly parses and validates a Roman numeral in 1..1000, explaining why invalid strings fail. */
export function parseRoman(raw: string): RomanParseResult {
	const s = raw.trim().toUpperCase();
	if (s.length === 0) return { valid: false, reason: 'empty' };
	if (!ONLY_ROMAN.test(s)) return { valid: false, reason: 'bad-symbol' };
	if (REPEAT_VLD.test(s)) return { valid: false, reason: 'repeat-vld' };
	if (REPEAT_OVER_3.test(s)) return { valid: false, reason: 'repeat-over-3' };

	let total = 0;
	for (let i = 0; i < s.length; i++) {
		const cur = ROMAN_VALUE[s[i] as RomanSymbol];
		const next = i + 1 < s.length ? ROMAN_VALUE[s[i + 1] as RomanSymbol] : 0;
		if (cur < next) {
			const pair = s[i] + s[i + 1];
			if (!VALID_SUBTRACTIVE.has(pair)) return { valid: false, reason: 'bad-subtractive' };
			total += next - cur;
			i++;
		} else {
			total += cur;
		}
	}

	if (total < 1 || total > MAX_ROMAN || toRoman(total) !== s) {
		return { valid: false, reason: 'order' };
	}
	return { valid: true, value: total };
}

/** Parses a canonical Roman numeral in 1..1000, or returns null if invalid. */
export function fromRoman(raw: string): number | null {
	const res = parseRoman(raw);
	return res.valid ? res.value : null;
}

/** Sums every symbol value ignoring subtractive rules (e.g. IV → 6, XIV → 16, CM → 1100). */
export function naiveAddRoman(raw: string): number {
	const s = raw.trim().toUpperCase();
	let total = 0;
	for (const ch of s) {
		if (ch in ROMAN_VALUE) total += ROMAN_VALUE[ch as RomanSymbol];
	}
	return total;
}

export type RomanContext = 'siglo' | 'capitulo';
export const CONTEXT_LABEL: Record<RomanContext, string> = { siglo: 'siglo', capitulo: 'capítulo' };

/** Returns all subtractive pairs present in a Roman numeral (e.g. 'CDXLIV' → ['CD', 'XL', 'IV']). */
export function subtractivePairsIn(raw: string): string[] {
	const s = raw.trim().toUpperCase();
	const out: string[] = [];
	for (let i = 0; i < s.length - 1; i++) {
		const a = ROMAN_VALUE[s[i] as RomanSymbol];
		const b = ROMAN_VALUE[s[i + 1] as RomanSymbol];
		if (a !== undefined && b !== undefined && a < b) {
			out.push(s[i] + s[i + 1]);
			i++;
		}
	}
	return out;
}

/** True when a Roman numeral uses at least one subtractive pair (IV, IX, XL, XC, CD, CM). */
export const hasSubtractivePair = (raw: string): boolean => subtractivePairsIn(raw).length > 0;

export type RomanPart = { roman: string; value: number; kind: 'symbol' | 'repeat' | 'subtract' };

/** Splits an integer in 1..1000 into visual chunks: single symbol, repeated run (XX, III), or subtractive pair (IV, CM). */
export function explainRomanParts(n: number): RomanPart[] {
	const s = toRoman(n);
	const parts: RomanPart[] = [];
	let i = 0;
	while (i < s.length) {
		const cur = ROMAN_VALUE[s[i] as RomanSymbol];
		const next = i + 1 < s.length ? ROMAN_VALUE[s[i + 1] as RomanSymbol] : 0;
		if (cur < next) {
			parts.push({ roman: s[i] + s[i + 1], value: next - cur, kind: 'subtract' });
			i += 2;
		} else {
			let j = i + 1;
			while (j < s.length && s[j] === s[i]) j++;
			const count = j - i;
			parts.push({
				roman: s.slice(i, j),
				value: cur * count,
				kind: count > 1 ? 'repeat' : 'symbol'
			});
			i = j;
		}
	}
	return parts;
}

/** Spanish reading for a century or chapter: «siglo veintiuno», «capítulo nueve». */
export const contextReading = (context: RomanContext, n: number): string => `${CONTEXT_LABEL[context]} ${numberWord(n)}`;

export const ROMAN_MISTAKES = [
	'roman:add-instead-of-subtract',
	'roman:subtract-instead-of-add',
	'roman:illegal-repeat',
	'roman:bad-order',
	'roman:symbol-value',
	'roman:unknown'
] as const;

export type RomanMistake = (typeof ROMAN_MISTAKES)[number];

export type RomanProblem =
	/** Match one symbol to its value, or a value to its symbol. */
	| { type: 'symbol'; symbol: RomanSymbol; dir: 'toValue' | 'toSymbol' }
	/** Read a Roman numeral and enter its decimal value. */
	| { type: 'read'; n: number }
	/** Write a decimal number using Roman numeral tiles. */
	| { type: 'write'; n: number }
	/** Pick the correctly written Roman numeral (vs an illegal repetition or bad order). */
	| { type: 'valid'; n: number; wrong: string }
	/** Real-life Spanish context: century or book chapter plaque. */
	| { type: 'context'; context: RomanContext; n: number; ask: 'read' | 'write' | 'say' };

/** Canonical string answer for any RomanProblem. */
export function answerOf(p: RomanProblem): string {
	switch (p.type) {
		case 'symbol':
			return p.dir === 'toValue' ? String(ROMAN_VALUE[p.symbol]) : p.symbol;
		case 'read':
			return String(p.n);
		case 'write':
		case 'valid':
			return toRoman(p.n);
		case 'context':
			if (p.ask === 'read') return String(p.n);
			if (p.ask === 'write') return toRoman(p.n);
			return contextReading(p.context, p.n);
	}
}

/** True when the Learner's answer matches the problem's canonical answer. */
export function isCorrectRoman(p: RomanProblem, raw: string): boolean {
	const s = raw.trim();
	if (!s) return false;
	if (p.type === 'read' || (p.type === 'context' && p.ask === 'read')) {
		return /^\d+$/.test(s) && Number(s) === p.n;
	}
	if (p.type === 'symbol' && p.dir === 'toValue') {
		return /^\d+$/.test(s) && Number(s) === ROMAN_VALUE[p.symbol];
	}
	if (p.type === 'context' && p.ask === 'say') {
		return s.toLowerCase() === contextReading(p.context, p.n).toLowerCase();
	}
	return s.toUpperCase() === answerOf(p);
}

/** Pairs of symbols Learners commonly confuse (adjacent on the ladder). */
const CONFUSED_SYMBOLS: Record<RomanSymbol, readonly RomanSymbol[]> = {
	I: ['V'],
	V: ['I', 'X'],
	X: ['V', 'L'],
	L: ['X', 'C'],
	C: ['L', 'D'],
	D: ['C', 'M'],
	M: ['D']
};

/** Possible values obtained by reading one adjacent additive pair as subtraction (always strictly less than n). */
function subtractInsteadCandidates(roman: string): Set<number> {
	const n = fromRoman(roman);
	const out = new Set<number>();
	if (n === null) return out;
	const parts = explainRomanParts(n);
	for (let i = 0; i < parts.length - 1; i++) {
		const a = parts[i];
		const b = parts[i + 1];
		if (a.kind === 'subtract' || b.kind === 'subtract') continue;
		// Compare the single leading/trailing symbol values when descending (e.g. VI → 5 − 1 = 4, XLVI → 40 + 5 − 1 = 44, XII → 10 − 2 = 8).
		if (a.value > b.value) {
			const replaced = n - 2 * b.value;
			if (replaced > 0 && replaced < n) out.add(replaced);
		}
	}
	return out;
}

/** Possible values obtained by turning one or all subtractive pairs into addition. */
function addInsteadCandidates(roman: string): Set<number> {
	const out = new Set<number>();
	const naive = naiveAddRoman(roman);
	if (hasSubtractivePair(roman)) {
		out.add(naive);
		const parts = explainRomanParts(fromRoman(roman)!);
		for (let i = 0; i < parts.length; i++) {
			if (parts[i].kind === 'subtract') {
				const swapped = parts.reduce((sum, part, idx) => sum + (idx === i ? naiveAddRoman(part.roman) : part.value), 0);
				out.add(swapped);
			}
		}
	}
	return out;
}

/** Evaluates a Roman symbol sequence using standard pairwise sign (subtractive when smaller precedes larger). */
function evalSigned(chars: string[]): number {
	let total = 0;
	for (let i = 0; i < chars.length; i++) {
		const cur = ROMAN_VALUE[chars[i] as RomanSymbol];
		const next = i + 1 < chars.length ? ROMAN_VALUE[chars[i + 1] as RomanSymbol] : 0;
		if (cur < next) {
			total += next - cur;
			i++;
		} else {
			total += cur;
		}
	}
	return total;
}

/** Possible values obtained by replacing one symbol in `roman` with a commonly confused neighbour, respecting subtractive sign. */
function confusedValueCandidates(roman: string): Set<number> {
	const out = new Set<number>();
	const target = fromRoman(roman);
	if (target === null) return out;
	const chars = [...roman];
	for (let i = 0; i < chars.length; i++) {
		const sym = chars[i] as RomanSymbol;
		for (const alt of CONFUSED_SYMBOLS[sym]) {
			const copy = [...chars];
			copy[i] = alt;
			const val = evalSigned(copy);
			if (val > 0 && val !== target) out.add(val);
		}
	}
	return out;
}

/** Reversed versions of a subtractive numeral (e.g. IV → VI, IX → XI, XL → LX, XC → CX, CD → DC, CM → MC). */
function reversedSubtractiveSet(n: number): Set<string> {
	const parts = explainRomanParts(n);
	const out = new Set<string>();
	for (let i = 0; i < parts.length; i++) {
		if (parts[i].kind === 'subtract') {
			const rev = parts[i].roman[1] + parts[i].roman[0];
			const built = parts.map((part, idx) => (idx === i ? rev : part.roman)).join('');
			out.add(built);
		}
	}
	return out;
}

function diagnoseNumericRead(n: number, value: number): RomanMistake {
	const roman = toRoman(n);
	if (addInsteadCandidates(roman).has(value)) return 'roman:add-instead-of-subtract';
	if (subtractInsteadCandidates(roman).has(value)) return 'roman:subtract-instead-of-add';
	if (confusedValueCandidates(roman).has(value)) return 'roman:symbol-value';
	return 'roman:unknown';
}

function diagnoseWrittenRoman(n: number, raw: string): RomanMistake {
	const s = raw.trim().toUpperCase();
	const parsed = parseRoman(s);
	if (!parsed.valid) {
		if (parsed.reason === 'repeat-vld' || parsed.reason === 'repeat-over-3') return 'roman:illegal-repeat';
		if (parsed.reason === 'bad-subtractive' || parsed.reason === 'order') return 'roman:bad-order';
		return 'roman:unknown';
	}
	if (reversedSubtractiveSet(n).has(s)) return 'roman:bad-order';
	return 'roman:unknown';
}

/** Classifies a wrong answer into one of ROMAN_MISTAKES. */
export function diagnoseRoman(p: RomanProblem, raw: string): RomanMistake {
	const s = raw.trim();
	if (!s) return 'roman:unknown';
	if (p.type === 'symbol') {
		if (p.dir === 'toValue') {
			const v = Number(s);
			return Object.values(ROMAN_VALUE).includes(v) ? 'roman:symbol-value' : 'roman:unknown';
		}
		return s.toUpperCase() in ROMAN_VALUE ? 'roman:symbol-value' : 'roman:unknown';
	}
	if (p.type === 'read' || (p.type === 'context' && p.ask === 'read')) {
		return /^\d+$/.test(s) ? diagnoseNumericRead(p.n, Number(s)) : 'roman:unknown';
	}
	if (p.type === 'write' || p.type === 'valid' || (p.type === 'context' && p.ask === 'write')) {
		return diagnoseWrittenRoman(p.n, s);
	}
	// context 'say': extract the trailing number word if possible
	const match = s.toLowerCase();
	const roman = toRoman(p.n);
	for (const cand of addInsteadCandidates(roman)) {
		if (match === contextReading(p.context, cand).toLowerCase()) return 'roman:add-instead-of-subtract';
	}
	for (const cand of subtractInsteadCandidates(roman)) {
		if (match === contextReading(p.context, cand).toLowerCase()) return 'roman:subtract-instead-of-add';
	}
	for (const cand of confusedValueCandidates(roman)) {
		if (match === contextReading(p.context, cand).toLowerCase()) return 'roman:symbol-value';
	}
	return 'roman:unknown';
}

export type RomanOption = { label: string; value: string };

function hashSeed(str: string): number {
	let h = 2166136261;
	for (let i = 0; i < str.length; i++) {
		h ^= str.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}

function shuffle<T>(arr: T[], r: () => number): T[] {
	const out = [...arr];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

/** Deterministic, deduplicated multiple-choice options for symbol, valid, and context:say problems. */
export function optionsFor(p: RomanProblem): RomanOption[] {
	const r = rng(hashSeed(JSON.stringify(p)));
	if (p.type === 'symbol') {
		const target = p.symbol;
		const neighbours = shuffle(
			ROMAN_SYMBOLS.map((s) => s.symbol).filter((s) => s !== target),
			r
		);
		const pool = shuffle([target, ...CONFUSED_SYMBOLS[target], ...neighbours].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4), r);
		return pool.map((sym) => (p.dir === 'toValue' ? { label: String(ROMAN_VALUE[sym]), value: String(ROMAN_VALUE[sym]) } : { label: sym, value: sym }));
	}
	if (p.type === 'valid') {
		const correct = toRoman(p.n);
		return shuffle(
			[
				{ label: correct, value: correct },
				{ label: p.wrong, value: p.wrong }
			],
			r
		);
	}
	if (p.type === 'context' && p.ask === 'say') {
		const target = p.n;
		const roman = toRoman(target);
		const min = p.context === 'siglo' ? 11 : 2;
		const max = p.context === 'siglo' ? 21 : 20;
		const nums = new Set<number>([target]);
		for (const c of [
			...addInsteadCandidates(roman),
			...subtractInsteadCandidates(roman),
			target - 1,
			target + 1,
			target - 5,
			target + 5,
			target - 10,
			target + 10
		]) {
			if (nums.size >= 4) break;
			if (c >= min && c <= max && c !== target) nums.add(c);
		}
		for (let c = min; nums.size < 4 && c <= max; c++) nums.add(c);
		return shuffle([...nums], r).map((n) => {
			const label = contextReading(p.context, n);
			return { label, value: label };
		});
	}
	return [];
}

// Curated pools so generated problems feel natural and pedagogically focused.
const ADDITIVE_POOL = [
	2, 3, 6, 7, 8, 11, 12, 13, 15, 16, 17, 18, 20, 21, 22, 25, 26, 30, 31, 35, 51, 55, 60, 61, 65, 70, 75, 80, 105, 110, 115, 120, 150, 160, 200, 250, 300, 510,
	550, 600, 650, 700, 800, 1000
] as const;
const REPEAT_POOL = [2, 3, 7, 8, 12, 13, 20, 22, 23, 30, 32, 33, 60, 70, 80, 120, 130, 200, 220, 300, 310, 600, 700, 800] as const;
const SUBTRACTIVE_POOL = [
	4, 9, 14, 19, 24, 29, 34, 39, 40, 41, 44, 45, 49, 54, 59, 64, 69, 90, 94, 95, 99, 104, 109, 140, 190, 400, 420, 450, 490, 900, 910, 950, 990
] as const;
const VALID_REPEAT_POOL: readonly { n: number; wrong: string }[] = [
	{ n: 10, wrong: 'VV' },
	{ n: 15, wrong: 'VVV' },
	{ n: 20, wrong: 'VVVV' },
	{ n: 100, wrong: 'LL' },
	{ n: 150, wrong: 'LLL' },
	{ n: 1000, wrong: 'DD' }
];
const VALID_SUBTRACTIVE_POOL: readonly { n: number; wrong: string }[] = [
	{ n: 4, wrong: 'IIII' },
	{ n: 9, wrong: 'VIIII' },
	{ n: 14, wrong: 'XIIII' },
	{ n: 40, wrong: 'XXXX' },
	{ n: 90, wrong: 'LXXXX' },
	{ n: 400, wrong: 'CCCC' },
	{ n: 900, wrong: 'DCCCC' }
];
const VALID_POOL: readonly { n: number; wrong: string }[] = [...VALID_REPEAT_POOL, ...VALID_SUBTRACTIVE_POOL];
const SIGLO_POOL = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] as const;
const CAPITULO_POOL = [3, 4, 6, 7, 8, 9, 11, 12, 14, 15, 16, 19, 20] as const;

export type RomanMode = 'additive' | 'repeat' | 'subtractive' | 'compound';

const pick = <T>(arr: readonly T[], r: () => number): T => arr[between(r, 0, arr.length - 1)];

export function generateSymbol(seed: number, dir: 'toValue' | 'toSymbol' = 'toValue'): Extract<RomanProblem, { type: 'symbol' }> {
	const r = rng(seed);
	return { type: 'symbol', symbol: pick(ROMAN_SYMBOLS, r).symbol, dir };
}

function pickForMode(seed: number, mode: RomanMode): number {
	const r = rng(seed);
	if (mode === 'additive') return pick(ADDITIVE_POOL, r);
	if (mode === 'repeat') return pick(REPEAT_POOL, r);
	if (mode === 'subtractive') return pick(SUBTRACTIVE_POOL, r);
	return between(r, 11, 999);
}

export function generateRead(seed: number, mode: RomanMode): Extract<RomanProblem, { type: 'read' }> {
	return { type: 'read', n: pickForMode(seed, mode) };
}

export function generateWrite(seed: number, mode: RomanMode): Extract<RomanProblem, { type: 'write' }> {
	return { type: 'write', n: pickForMode(seed, mode) };
}

export type RomanValidKind = 'all' | 'repeat' | 'subtractive';

export function generateValid(seed: number, kind: RomanValidKind = 'all'): Extract<RomanProblem, { type: 'valid' }> {
	const r = rng(seed);
	const pool = kind === 'repeat' ? VALID_REPEAT_POOL : kind === 'subtractive' ? VALID_SUBTRACTIVE_POOL : VALID_POOL;
	const item = pick(pool, r);
	return { type: 'valid', n: item.n, wrong: item.wrong };
}

export function generateContext(seed: number, context: RomanContext, ask: 'read' | 'write' | 'say'): Extract<RomanProblem, { type: 'context' }> {
	const r = rng(seed);
	const pool = context === 'siglo' ? SIGLO_POOL : CAPITULO_POOL;
	return { type: 'context', context, n: pick(pool, r), ask };
}
