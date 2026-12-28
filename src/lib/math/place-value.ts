import { between, rng } from './random';

/**
 * Place value (N2: tens and units). Places are indexed from the units (0 = units, 1 = tens), so
 * N4 (centenas) and N5 (millares) can build on it; the generators and diagnosis still assume two places.
 */

/** How a quantity is drawn: loose cubes to group, base-ten blocks, or just the digits. */
export type Show = 'loose' | 'blocks' | 'digits';

export type PlaceProblem =
	/** What number is this? Loose cubes (make tens first) or blocks. */
	| { type: 'count'; n: number; show: Exclude<Show, 'digits'> }
	/** How many tens (place 1) or units (place 0) does n have? */
	| { type: 'place'; n: number; place: number; show: Show }
	/** parts[i] pieces of place i (may exceed 9: 3 decenas y 17 unidades): what number is it? */
	| { type: 'compose'; parts: number[] }
	/** Write the number for its word ("cuarenta y siete"). */
	| { type: 'word'; n: number }
	/** Pick the word that names n; the answer is the number the chosen word means. */
	| { type: 'name'; n: number }
	/**
	 * n split with one part missing (null). `places`: parts[i] pieces of place i (47 = 3 decenas y _ unidades).
	 * `sum`: parts are addends, units first (47 = 40 + _).
	 */
	| { type: 'split'; n: number; parts: (number | null)[]; form: 'places' | 'sum' };

export const PLACE_MISTAKES = [
	'place:reversed',
	'place:tens-as-units',
	'place:wrong-place',
	'place:teen-ty',
	'place:split-ten',
	'place:value-not-count',
	'place:unregrouped',
	'place:missing-zero',
	'place:off-by-one',
	'place:unknown'
] as const;

export type PlaceMistake = (typeof PLACE_MISTAKES)[number];

export const PLACE_NAMES = ['unidades', 'decenas', 'centenas', 'millares'];
export const PLACE_NAME = ['unidad', 'decena', 'centena', 'millar'];

/** "1 decena", "3 decenas". */
export const placeCount = (x: number, place: number) => `${x} ${(x === 1 ? PLACE_NAME : PLACE_NAMES)[place]}`;

export const digitAt = (n: number, place: number) => Math.floor(n / 10 ** place) % 10;

/** The value of parts[i] pieces of each place i. */
export const valueOf = (parts: number[]) => parts.reduce((s, x, i) => s + x * 10 ** i, 0);

/** The digits in reverse order: 47 → 74, 40 → 4. */
export const reversed = (n: number) => Number(String(n).split('').reverse().join(''));

const ONES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
const TEENS = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve'];
const VEINTI = ['veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const TENS = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];

/** The Spanish word for 0–99: veintiuno, treinta y dos… */
export function numberWord(n: number): string {
	if (n < 10) return ONES[n];
	if (n < 20) return TEENS[n - 10];
	if (n < 30) return VEINTI[n - 20];
	const [t, u] = [Math.floor(n / 10), n % 10];
	return u ? `${TENS[t]} y ${ONES[u]}` : TENS[t];
}

/** The teen/ty twin: 17 ↔ 70, 13 ↔ 30; null when there is none. */
export function teenTy(n: number): number | null {
	if (n >= 11 && n <= 19) return (n - 10) * 10;
	if (n >= 20 && n <= 90 && n % 10 === 0) return 10 + n / 10;
	return null;
}

export function answerOf(p: PlaceProblem): number {
	switch (p.type) {
		case 'count':
		case 'word':
		case 'name':
			return p.n;
		case 'place':
			return digitAt(p.n, p.place);
		case 'compose':
			return valueOf(p.parts);
		case 'split': {
			const known = p.parts.reduce<number>((s, x, i) => s + (x ?? 0) * (p.form === 'places' ? 10 ** i : 1), 0);
			const i = p.parts.indexOf(null);
			return (p.n - known) / (p.form === 'places' ? 10 ** i : 1);
		}
	}
}

/** The whole number a problem asks for, or null when the answer is only a part of it. */
const targetOf = (p: PlaceProblem) => (p.type === 'place' || p.type === 'split' ? null : answerOf(p));

export function diagnosePlace(p: PlaceProblem, answer: number): PlaceMistake {
	const c = answerOf(p);
	if (answer === c) return 'place:unknown';
	const n = targetOf(p);
	if (n !== null) {
		if ((p.type === 'word' || p.type === 'name') && teenTy(n) === answer) return 'place:teen-ty';
		if (n % 10 === 0 && answer === n / 10) return 'place:missing-zero';
		if (p.type === 'compose' && p.parts[0] > 9 && answer === p.parts[1] * 10 + (p.parts[0] % 10)) return 'place:unregrouped';
		if (n >= 10 && reversed(n) !== n && answer === reversed(n)) return 'place:reversed';
		const parts = p.type === 'compose' ? p.parts : [n % 10, Math.floor(n / 10)];
		if (p.type !== 'word' && p.type !== 'name' && parts[1] > 0 && answer === parts.reduce((s, x) => s + x, 0))
			return 'place:tens-as-units';
	}
	if (p.type === 'place') {
		if (p.place > 0 && (answer === p.n || answer === c * 10 ** p.place)) return 'place:value-not-count';
		if (answer !== c && [0, 1].some((q) => q !== p.place && digitAt(p.n, q) === answer)) return 'place:wrong-place';
	}
	if (p.type === 'split' && p.form === 'places' && c >= 10 && answer === c % 10) return 'place:split-ten';
	if (Math.abs(answer - c) === 1) return 'place:off-by-one';
	return 'place:unknown';
}

/** A two-digit number from lo to hi whose units digit is not 0 and differs from its tens digit. */
function twoDigit(r: () => number, lo: number, hi: number): number {
	for (;;) {
		const n = between(r, lo, hi);
		if (n % 10 !== 0 && n % 10 !== digitAt(n, 1)) return n;
	}
}

export function generateCount(seed: number, show: Exclude<Show, 'digits'>, lo: number, hi: number): Extract<PlaceProblem, { type: 'count' }> {
	return { type: 'count', n: twoDigit(rng(seed), lo, hi), show };
}

export function generatePlace(seed: number, show: Show = 'digits', place?: number): Extract<PlaceProblem, { type: 'place' }> {
	const r = rng(seed);
	return { type: 'place', n: twoDigit(r, 21, 98), place: place ?? (r() < 0.5 ? 0 : 1), show };
}

/** Tens and units to put together; `regroup` gives more than 9 units (3 decenas y 17 unidades). */
export function generateCompose(seed: number, regroup = false): Extract<PlaceProblem, { type: 'compose' }> {
	const r = rng(seed);
	const tens = between(r, regroup ? 1 : 2, regroup ? 7 : 9);
	const units = regroup ? between(r, 11, 19) : between(r, 1, 9);
	return { type: 'compose', parts: [units, tens] };
}

/** A number to read from its word; `teen` picks 11–19, otherwise 21–99 including round tens. */
export function generateWord(seed: number, teen = false): Extract<PlaceProblem, { type: 'word' }> {
	const r = rng(seed);
	return { type: 'word', n: teen ? between(r, 11, 19) : between(r, 21, 99) };
}

export function generateName(seed: number): Extract<PlaceProblem, { type: 'name' }> {
	const r = rng(seed);
	return { type: 'name', n: r() < 0.4 ? between(r, 13, 19) : twoDigit(r, 21, 98) };
}

/** The word choices for a name problem, in number order: n, its reversal and its teen/ty twin when they exist. */
export function nameOptions(n: number): number[] {
	const opts = new Set([n]);
	const twin = teenTy(n);
	if (twin !== null) opts.add(twin);
	if (reversed(n) !== n && reversed(n) >= 10) opts.add(reversed(n));
	for (const d of [n + 10, n - 10, n + 1]) if (opts.size < 3 && d >= 10 && d <= 99) opts.add(d);
	return [...opts].sort((a, b) => a - b);
}

/** 47 = 3 decenas y _ unidades (one ten broken into units), or 47 = 40 + _ / _ + 7. */
export function generateSplit(seed: number, form: 'places' | 'sum'): Extract<PlaceProblem, { type: 'split' }> {
	const r = rng(seed);
	const n = twoDigit(r, 21, 98);
	const [t, u] = [digitAt(n, 1), n % 10];
	if (form === 'places') return { type: 'split', n, parts: [null, t - 1], form };
	return { type: 'split', n, parts: r() < 0.6 ? [null, t * 10] : [u, null], form };
}
