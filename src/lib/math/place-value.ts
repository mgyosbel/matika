import { between, rng } from './random';

/**
 * Place value: tens and units (N2), hundreds (N4) and thousands (N5). Places are indexed from the units
 * (0 = units, 1 = tens, 2 = hundreds, 3 = thousands). `placesOf` says how many places a problem works with;
 * N2's two-place problems keep their own diagnosis and text, three places and more share theirs.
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
	'place:unknown',
	'place:swapped',
	'place:cien',
	'place:digit-not-total',
	'place:un-mil'
] as const;

export type PlaceMistake = (typeof PLACE_MISTAKES)[number];

/** The places as Spanish textbooks name them (UM = unidades de millar). All are feminine: «las», «una», «¿cuántas?». */
export const PLACE_NAMES = ['unidades', 'decenas', 'centenas', 'unidades de millar'];
export const PLACE_NAME = ['unidad', 'decena', 'centena', 'unidad de millar'];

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

const HUNDREDS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

/** The Spanish word for 0–9999: veintiuno, cien, ciento cinco, mil, tres mil cuarenta… (never «un mil»). */
export function numberWord(n: number): string {
	if (n >= 1000) {
		const m = Math.floor(n / 1000);
		const head = m === 1 ? 'mil' : `${numberWord(m)} mil`;
		return n % 1000 ? `${head} ${numberWord(n % 1000)}` : head;
	}
	if (n === 100) return 'cien';
	if (n > 100) return n % 100 ? `${HUNDREDS[Math.floor(n / 100)]} ${numberWord(n % 100)}` : HUNDREDS[n / 100];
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

/** How many digits n has (at least 1). */
export const digitsOf = (n: number) => String(Math.max(0, n)).length;

/** How many places a problem works with: 2 (N2, to 99), 3 (N4, to 999) or 4 (N5, to 9999). */
export function placesOf(p: PlaceProblem): number {
	if (p.type === 'compose') return Math.max(2, p.parts.length, digitsOf(valueOf(p.parts)));
	if (p.type === 'split') return Math.max(2, p.parts.length, digitsOf(p.n));
	return Math.max(2, digitsOf(p.n));
}

/** The answer value of the misspelt cien/ciento option for n («cien cinco», «ciento»): never a real number. */
export const CIEN_SLIP = (n: number) => -n;

/**
 * The «cien»/«ciento» slip for n (100 → «ciento», 105 → «cien cinco»), or the «un mil» slip for 1000–1999
 * (1205 → «un mil doscientos cinco»); null otherwise.
 */
export function cienSlip(n: number): string | null {
	if (n >= 1000 && n < 2000) return `un ${numberWord(n)}`;
	if (n === 100) return 'ciento';
	if (n > 100 && n < 200) return `cien ${numberWord(n - 100)}`;
	return null;
}

/** n with one of its zeros, its end zeros or all its zeros dropped: 305 → [35], 300 → [30, 3], 7005 → [705, 75]. */
export function droppedZeros(n: number): number[] {
	const s = String(n);
	const out = new Set<number>();
	for (let i = 1; i < s.length; i++) if (s[i] === '0') out.add(Number(s.slice(0, i) + s.slice(i + 1)));
	if (/0+$/.test(s)) out.add(Number(s.replace(/0+$/, '')));
	if (s.includes('0')) out.add(Number(s.replaceAll('0', '')));
	out.delete(n);
	return [...out];
}

/** The other orders of n's digits with as many digits as n: 472 → 247, 274, 427, 724, 742. */
export function swaps(n: number): number[] {
	const perms = new Set<string>();
	const go = (left: string, out: string) => {
		if (!left) return void perms.add(out);
		for (let i = 0; i < left.length; i++) go(left.slice(0, i) + left.slice(i + 1), out + left[i]);
	};
	go(String(n), '');
	const out = [...perms].filter((d) => d[0] !== '0').map(Number);
	return out.filter((x) => x !== n).sort((x, y) => x - y);
}

/** The places of a k-place number, highest first: 3 → [2, 1, 0]. */
export const placesDown = (k: number) => Array.from({ length: k }, (_, i) => k - 1 - i);

function diagnoseBig(p: PlaceProblem, answer: number, c: number, k: number): PlaceMistake {
	const n = targetOf(p);
	if (p.type === 'name' && answer === CIEN_SLIP(p.n)) return p.n >= 1000 ? 'place:un-mil' : 'place:cien';
	if (n !== null) {
		if (droppedZeros(n).includes(answer)) return 'place:missing-zero';
		if (n >= 10 ** (k - 1) && swaps(n).includes(answer)) return 'place:swapped';
		const parts =
			p.type === 'compose'
				? p.parts
				: placesDown(k)
						.reverse()
						.map((i) => digitAt(n, i));
		if (p.type !== 'word' && p.type !== 'name' && parts.slice(1).some((x) => x > 0) && answer === parts.reduce((s, x) => s + x, 0))
			return 'place:tens-as-units';
	}
	if (p.type === 'place') {
		if (p.place > 0 && (answer === p.n || answer === c * 10 ** p.place)) return 'place:value-not-count';
		if (placesDown(k).some((q) => q !== p.place && digitAt(p.n, q) === answer)) return 'place:wrong-place';
	}
	if (p.type === 'split' && p.form === 'places' && answer === digitAt(p.n, p.parts.indexOf(null))) return 'place:digit-not-total';
	if (Math.abs(answer - c) === 1) return 'place:off-by-one';
	return 'place:unknown';
}

export function diagnosePlace(p: PlaceProblem, answer: number): PlaceMistake {
	const c = answerOf(p);
	if (answer === c) return 'place:unknown';
	const k = placesOf(p);
	if (k > 2) return diagnoseBig(p, answer, c, k);
	const n = targetOf(p);
	if (n !== null) {
		if ((p.type === 'word' || p.type === 'name') && teenTy(n) === answer) return 'place:teen-ty';
		if (n % 10 === 0 && answer === n / 10) return 'place:missing-zero';
		if (p.type === 'compose' && p.parts[0] > 9 && answer === p.parts[1] * 10 + (p.parts[0] % 10)) return 'place:unregrouped';
		if (n >= 10 && reversed(n) !== n && answer === reversed(n)) return 'place:reversed';
		const parts = p.type === 'compose' ? p.parts : [n % 10, Math.floor(n / 10)];
		if (p.type !== 'word' && p.type !== 'name' && parts[1] > 0 && answer === parts.reduce((s, x) => s + x, 0)) return 'place:tens-as-units';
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

/** A k-digit number led by lo to hi with k different digits, none 0 and none of the lower ones above `max`. */
function kDigit(r: () => number, k: number, lo: number, hi: number, max = 9): number {
	const top = 10 ** (k - 1);
	for (;;) {
		const n = between(r, lo * top + (top - 1) / 9, hi * top + top - 1);
		const s = String(n);
		if (new Set(s).size === k && !s.includes('0') && [...s.slice(1)].every((c) => Number(c) <= max)) return n;
	}
}

/** A number from lo·100 to hi·100 + 99 with three different digits, none 0. */
const threeDigit = (r: () => number, lo: number, hi: number) => kDigit(r, 3, lo, hi);

/** A hundreds count with lo to hi hundreds; `loose` draws every ten as a loose rod to group into hundreds. */
export function generateCount3(seed: number, show: Exclude<Show, 'digits'>, lo: number, hi: number): Extract<PlaceProblem, { type: 'count' }> {
	return { type: 'count', n: threeDigit(rng(seed), lo, hi), show };
}

/** How many hundreds (place 2), or which digit is in the tens or units, of a three-digit number. */
export function generatePlace3(seed: number, show: Show, place?: number): Extract<PlaceProblem, { type: 'place' }> {
	const r = rng(seed);
	return { type: 'place', n: threeDigit(r, 1, 9), place: place ?? between(r, 0, 2), show };
}

/** Hundreds, tens and units to put together; `zero` empties that place (3 centenas, 0 decenas y 5 unidades). */
export function generateCompose3(seed: number, zero?: 0 | 1): Extract<PlaceProblem, { type: 'compose' }> {
	const r = rng(seed);
	const parts = [0, 1, 2].map((i) => digitAt(threeDigit(r, 1, 9), i));
	if (zero !== undefined) parts[zero] = 0;
	return { type: 'compose', parts };
}

/** A three-digit number to read from its word: any, one with a 0 (305, 340), or 101–199 (ciento…). */
export function generateWord3(seed: number, kind: 'any' | 'zero' | 'ciento' = 'any'): Extract<PlaceProblem, { type: 'word' }> {
	const r = rng(seed);
	if (kind === 'ciento') return { type: 'word', n: threeDigit(r, 1, 1) };
	if (kind === 'zero') {
		const n = threeDigit(r, 1, 9);
		return { type: 'word', n: r() < 0.5 ? n - (n % 100) + (n % 10) : n - (n % 10) };
	}
	return { type: 'word', n: threeDigit(r, 1, 9) };
}

export function generateName3(seed: number): Extract<PlaceProblem, { type: 'name' }> {
	const r = rng(seed);
	const x = r();
	if (x < 0.35) return { type: 'name', n: threeDigit(r, 1, 1) };
	if (x < 0.6) return { type: 'name', n: generateWord3(seed + 1, 'zero').n };
	return { type: 'name', n: threeDigit(r, 2, 9) };
}

/**
 * Word choices for a hundreds or thousands name problem, in number order: n, the cien/ciento slip, n with a zero
 * dropped, and digit swaps. Only n's option has n's word; the slip's value is CIEN_SLIP(n).
 */
export function nameChoices(n: number): { label: string; value: number }[] {
	if (n < 100) return nameOptions(n).map((v) => ({ label: numberWord(v), value: v }));
	const top = 10 ** (digitsOf(n) - 1);
	const opts: { label: string; value: number }[] = [{ label: numberWord(n), value: n }];
	const slip = cienSlip(n);
	if (slip) opts.push({ label: slip, value: CIEN_SLIP(n) });
	for (const v of [...droppedZeros(n), ...swaps(n), n + top, n - top])
		if (opts.length < 3 && v > 0 && v < top * 10 && !opts.some((o) => o.value === v)) opts.push({ label: numberWord(v), value: v });
	return opts.sort((a, b) => Math.abs(a.value) - Math.abs(b.value) || a.value - b.value);
}

/**
 * Split a three-digit number with one part missing: `hundreds` 472 = 4 centenas y _ unidades,
 * `tens` 472 = _ decenas y 2 unidades, `sum` 472 = 400 + 70 + 2 with one addend missing.
 */
export function generateSplit3(seed: number, form: 'hundreds' | 'tens' | 'sum'): Extract<PlaceProblem, { type: 'split' }> {
	const r = rng(seed);
	const n = threeDigit(r, 1, 9);
	const [u, t, h] = [0, 1, 2].map((i) => digitAt(n, i));
	if (form === 'hundreds') return { type: 'split', n, parts: [null, 0, h], form: 'places' };
	if (form === 'tens') return { type: 'split', n, parts: [u, null], form: 'places' };
	const parts: (number | null)[] = [u, t * 10, h * 100];
	parts[between(r, 0, 2)] = null;
	return { type: 'split', n, parts, form: 'sum' };
}

/** Blocks pictures stay below this, so a phone can show every cube: at most 3 thousands. */
export const MAX_BLOCKS = 4000;
/** At most this many loose flats to group into thousands. */
export const MAX_LOOSE_FLATS = 13;

/**
 * A thousands count with lo to hi thousands (at most 3) and the other digits to 5, so the picture stays countable;
 * `loose` keeps the flats to group to MAX_LOOSE_FLATS.
 */
export function generateCount4(seed: number, show: Exclude<Show, 'digits'>, lo: number, hi: number): Extract<PlaceProblem, { type: 'count' }> {
	const r = rng(seed);
	const top = Math.min(hi, MAX_BLOCKS / 1000 - 1);
	for (;;) {
		const n = kDigit(r, 4, Math.min(lo, top), top, 5);
		if (show === 'blocks' || Math.floor(n / 100) <= MAX_LOOSE_FLATS) return { type: 'count', n, show };
	}
}

/** How many thousands (place 3), or which digit is in another place, of a four-digit number. */
export function generatePlace4(seed: number, show: Show, place?: number): Extract<PlaceProblem, { type: 'place' }> {
	const r = rng(seed);
	return { type: 'place', n: show === 'blocks' ? kDigit(r, 4, 1, 3, 5) : kDigit(r, 4, 1, 9), place: place ?? between(r, 0, 3), show };
}

/**
 * Thousands, hundreds, tens and units to put together; `zero` empties that place (3 unidades de millar, 0 centenas…).
 * At most 3 thousands, as guided Steps draw them as blocks.
 */
export function generateCompose4(seed: number, zero?: 0 | 1 | 2): Extract<PlaceProblem, { type: 'compose' }> {
	const n = kDigit(rng(seed), 4, 1, MAX_BLOCKS / 1000 - 1);
	const parts = [0, 1, 2, 3].map((i) => digitAt(n, i));
	if (zero !== undefined) parts[zero] = 0;
	return { type: 'compose', parts };
}

/** Which lower places a «zero» word empties: 3040, 7005, 2300, 6082, 5601, 4700. */
const ZEROS = [[0, 2], [1, 2], [0, 1], [2], [1], [0]];

/** A four-digit number to read from its word: any, one with zeros (3040, 7005), round (6000) or 1001–1999 (mil…). */
export function generateWord4(seed: number, kind: 'any' | 'zero' | 'round' | 'mil' = 'any'): Extract<PlaceProblem, { type: 'word' }> {
	const r = rng(seed);
	if (kind === 'mil') return { type: 'word', n: kDigit(r, 4, 1, 1) };
	if (kind === 'round') return { type: 'word', n: between(r, 1, 9) * 1000 };
	const n = kDigit(r, 4, 1, 9);
	if (kind === 'any') return { type: 'word', n };
	return { type: 'word', n: ZEROS[between(r, 0, ZEROS.length - 1)].reduce((x, q) => x - digitAt(n, q) * 10 ** q, n) };
}

export function generateName4(seed: number): Extract<PlaceProblem, { type: 'name' }> {
	const r = rng(seed);
	const x = r();
	if (x < 0.35) return { type: 'name', n: kDigit(r, 4, 1, 1) };
	if (x < 0.65) return { type: 'name', n: generateWord4(seed + 1, 'zero').n };
	return { type: 'name', n: kDigit(r, 4, 2, 9) };
}

/**
 * Split a four-digit number with one part missing: `thousands` 3507 = 3 unidades de millar y _ unidades,
 * `hundreds` 4725 = _ centenas, 2 decenas y 5 unidades, `sum` 3507 = 3000 + 500 + 7 with one addend missing.
 * Thousands and sums often have a zero, as in 3507.
 */
export function generateSplit4(seed: number, form: 'thousands' | 'hundreds' | 'sum'): Extract<PlaceProblem, { type: 'split' }> {
	const r = rng(seed);
	let n = kDigit(r, 4, 1, 9);
	if (form !== 'hundreds' && r() < 0.5) n -= digitAt(n, 1) * 10;
	const [u, t, h, m] = [0, 1, 2, 3].map((i) => digitAt(n, i));
	if (form === 'thousands') return { type: 'split', n, parts: [null, 0, 0, m], form: 'places' };
	if (form === 'hundreds') return { type: 'split', n, parts: [u, t, null], form: 'places' };
	const parts: (number | null)[] = [u, t * 10, h * 100, m * 1000];
	const filled = [0, 1, 2, 3].filter((i) => parts[i]);
	parts[filled[between(r, 0, filled.length - 1)]] = null;
	return { type: 'split', n, parts, form: 'sum' };
}

/** "4 decenas y 7 unidades", "1 decena", "3 decenas". */
export function placesText(parts: number[]): string {
	const out = parts
		.map((x, i) => ({ x, i }))
		.filter(({ x }) => x > 0)
		.reverse()
		.map(({ x, i }) => placeCount(x, i));
	return out.length > 1 ? `${out.slice(0, -1).join(', ')} y ${out.at(-1)}` : (out[0] ?? '0 unidades');
}

/** "a, b y c". */
export const listY = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}` : xs[0]);

/** Every place of a number, zeros included: "3 centenas, 0 decenas y 5 unidades". */
export const placesFull = (n: number, k = Math.max(3, digitsOf(n))) => listY(placesDown(k).map((q) => placeCount(digitAt(n, q), q)));

/**
 * The block that draws each place, with its gender baked in: the piece (singular, plural, with article;
 * `top` when it is the biggest piece shown, «placa grande» sets the flat apart from a rod) and the block
 * that ten of the place below make («una centena», «un millar»).
 */
export const BLOCKS = [
	{ piece: 'cubo', pieces: 'cubos', the: 'los cubos', top: 'cubo', made: 'una unidad', madeMany: 'unidades' },
	{ piece: 'barra', pieces: 'barras', the: 'las barras', top: 'barra', made: 'una decena', madeMany: 'decenas' },
	{ piece: 'placa', pieces: 'placas', the: 'las placas', top: 'placa grande', made: 'una centena', madeMany: 'centenas' },
	{ piece: 'cubo grande', pieces: 'cubos grandes', the: 'los cubos grandes', top: 'cubo grande', made: 'un millar', madeMany: 'millares' }
];
