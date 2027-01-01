import { describe, expect, it } from 'vitest';
import { formatNumber } from './format';
import {
	answerOf,
	CIEN_SLIP,
	diagnosePlace,
	digitAt,
	generateCompose4,
	generateCount4,
	generateName4,
	generatePlace4,
	generateSplit4,
	generateWord4,
	MAX_BLOCKS,
	MAX_LOOSE_FLATS,
	nameChoices,
	numberWord,
	placesOf,
	valueOf,
	type PlaceProblem
} from './place-value';

// Built independently of numberWord, from the RAE spellings (Ortografía, numerales cardinales).
const UNITS = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
const TEENS = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve'];
const TWENTIES = ['veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const HUNDREDS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
const THOUSANDS = ['', 'mil', 'dos mil', 'tres mil', 'cuatro mil', 'cinco mil', 'seis mil', 'siete mil', 'ocho mil', 'nueve mil'];

function rae(n: number): string {
	if (n === 0) return 'cero';
	const m = Math.floor(n / 1000);
	const low = n % 1000;
	const [h, r] = [Math.floor(low / 100), low % 100];
	const t = Math.floor(r / 10);
	const u = r % 10;
	const hundreds = low === 100 ? 'cien' : HUNDREDS[h];
	const rest = r === 0 ? '' : r < 10 ? UNITS[r] : r < 20 ? TEENS[r - 10] : r < 30 ? TWENTIES[r - 20] : u ? `${TENS[t]} y ${UNITS[u]}` : TENS[t];
	return [THOUSANDS[m], hundreds, rest].filter(Boolean).join(' ');
}

const d = (p: PlaceProblem, a: number) => diagnosePlace(p, a);

describe('numberWord to 9999', () => {
	it('spells every number from 0 to 9999 as the RAE does', () => {
		for (let n = 0; n <= 9999; n++) expect(numberWord(n), String(n)).toBe(rae(n));
	});

	it('gives every number its own word and never says «un mil»', () => {
		const words = Array.from({ length: 10000 }, (_, n) => numberWord(n));
		expect(new Set(words).size).toBe(10000);
		for (const w of words) expect(w).not.toMatch(/\b(un|uno) mil\b/);
	});

	it('spells the thousands and numbers with zeros', () => {
		expect(numberWord(1000)).toBe('mil');
		expect(numberWord(1001)).toBe('mil uno');
		expect(numberWord(1100)).toBe('mil cien');
		expect(numberWord(1105)).toBe('mil ciento cinco');
		expect(numberWord(2000)).toBe('dos mil');
		expect(numberWord(3040)).toBe('tres mil cuarenta');
		expect(numberWord(3507)).toBe('tres mil quinientos siete');
		expect(numberWord(5021)).toBe('cinco mil veintiuno');
		expect(numberWord(7005)).toBe('siete mil cinco');
		expect(numberWord(9000)).toBe('nueve mil');
		expect(numberWord(9999)).toBe('nueve mil novecientos noventa y nueve');
	});
});

describe('formatNumber', () => {
	it('writes four digits with no separator and groups five or more with a narrow no-break space', () => {
		expect(formatNumber(7)).toBe('7');
		expect(formatNumber(5024)).toBe('5024');
		expect(formatNumber(9999)).toBe('9999');
		expect(formatNumber(10000)).toBe('10\u202f000');
		expect(formatNumber(12345)).toBe('12\u202f345');
		expect(formatNumber(1234567)).toBe('1\u202f234\u202f567');
	});
});

describe('placesOf', () => {
	it('counts four places for thousands', () => {
		expect(placesOf({ type: 'word', n: 1000 })).toBe(4);
		expect(placesOf({ type: 'word', n: 999 })).toBe(3);
		expect(placesOf({ type: 'compose', parts: [5, 0, 0, 3] })).toBe(4);
		expect(placesOf({ type: 'split', n: 3507, parts: [null, 0, 0, 3], form: 'places' })).toBe(4);
	});
});

describe('thousands diagnosis', () => {
	it('spots a dropped zero, swapped digits, digits added up and «un mil»', () => {
		expect(d({ type: 'word', n: 3040 }, 304)).toBe('place:missing-zero');
		expect(d({ type: 'word', n: 7005 }, 75)).toBe('place:missing-zero');
		expect(d({ type: 'word', n: 4725 }, 4275)).toBe('place:swapped');
		expect(d({ type: 'count', n: 2314, show: 'blocks' }, 10)).toBe('place:tens-as-units');
		expect(d({ type: 'name', n: 1205 }, CIEN_SLIP(1205))).toBe('place:un-mil');
		expect(d({ type: 'name', n: 105 }, CIEN_SLIP(105))).toBe('place:cien');
	});

	it('spots the wrong place and a value instead of a count', () => {
		const p: PlaceProblem = { type: 'place', n: 4725, place: 3, show: 'digits' };
		expect(d(p, 4)).toBe('place:unknown');
		expect(d(p, 4000)).toBe('place:value-not-count');
		expect(d(p, 7)).toBe('place:wrong-place');
		expect(d({ type: 'place', n: 4725, place: 1, show: 'digits' }, 4)).toBe('place:wrong-place');
	});

	it('spots a single digit where a total is asked', () => {
		expect(d({ type: 'split', n: 3507, parts: [null, 0, 0, 3], form: 'places' }, 7)).toBe('place:digit-not-total');
		expect(answerOf({ type: 'split', n: 3507, parts: [null, 0, 0, 3], form: 'places' })).toBe(507);
	});

	it('never calls the right answer a mistake', () => {
		for (const s of [1, 2, 3, 4, 5]) {
			const ps: PlaceProblem[] = [
				generateCount4(s, 'blocks', 1, 3),
				generatePlace4(s, 'digits'),
				generateCompose4(s, 1),
				generateWord4(s, 'zero'),
				generateName4(s),
				generateSplit4(s, 'sum')
			];
			for (const p of ps) expect(d(p, answerOf(p))).toBe('place:unknown');
		}
	});
});

describe('thousands generators', () => {
	const seeds = Array.from({ length: 80 }, (_, i) => i * 7 + 1);
	const four = (n: number) => n >= 1000 && n <= 9999;
	const distinct = (n: number) => new Set(String(n)).size === 4 && !String(n).includes('0');

	it('caps the thousands at 3 when blocks are shown, and the loose flats at 13', () => {
		for (const s of seeds) {
			expect(generateCount4(s, 'blocks', 1, 9).n).toBeLessThan(MAX_BLOCKS);
			expect(generateCount4(s, 'blocks', 5, 9).n).toBeLessThan(MAX_BLOCKS);
			expect(generatePlace4(s, 'blocks').n).toBeLessThan(MAX_BLOCKS);
			expect(answerOf(generateCompose4(s))).toBeLessThan(MAX_BLOCKS);
			expect(Math.floor(generateCount4(s, 'loose', 1, 1).n / 100)).toBeLessThanOrEqual(MAX_LOOSE_FLATS);
		}
		expect(MAX_BLOCKS).toBe(4000);
		expect(MAX_LOOSE_FLATS).toBe(13);
	});

	it('counts use four distinct non-zero digits, kept small for blocks', () => {
		for (const s of seeds) {
			const c = generateCount4(s, 'blocks', 1, 3);
			expect(distinct(c.n)).toBe(true);
			expect(digitAt(c.n, 3)).toBeGreaterThanOrEqual(1);
			expect(digitAt(c.n, 3)).toBeLessThanOrEqual(3);
			for (const q of [0, 1, 2]) expect(digitAt(c.n, q)).toBeLessThanOrEqual(5);
			const l = generateCount4(s, 'loose', 1, 1);
			expect(four(l.n) && l.show === 'loose').toBe(true);
		}
	});

	it('places ask about any of the four places, or the one asked', () => {
		const places = new Set(seeds.map((s) => generatePlace4(s, 'digits').place));
		expect([...places].sort()).toEqual([0, 1, 2, 3]);
		for (const s of seeds) expect(generatePlace4(s, 'digits', 3).place).toBe(3);
	});

	it('composes four places, with a zero when asked', () => {
		expect(new Set(seeds.map((s) => digitAt(answerOf(generateCompose4(s)), 3)))).toEqual(new Set([1, 2, 3]));
		for (const s of seeds) {
			expect(generateCompose4(s).parts).toHaveLength(4);
			expect(generateCompose4(s).parts.every((x) => x > 0)).toBe(true);
			for (const z of [0, 1, 2] as const) expect(generateCompose4(s, z).parts[z]).toBe(0);
			expect(four(answerOf(generateCompose4(s, 2)))).toBe(true);
		}
	});

	it('words cover zeros, round thousands and mil…', () => {
		for (const s of seeds) {
			expect(four(generateWord4(s).n)).toBe(true);
			expect(String(generateWord4(s, 'zero').n)).toContain('0');
			expect(generateWord4(s, 'round').n % 1000).toBe(0);
			const m = generateWord4(s, 'mil').n;
			expect(m > 1000 && m < 2000).toBe(true);
		}
		const zeros = seeds.map((s) => generateWord4(s, 'zero').n);
		expect(zeros.some((n) => digitAt(n, 1) === 0 && digitAt(n, 2) === 0)).toBe(true);
		expect(zeros.some((n) => digitAt(n, 0) === 0 && digitAt(n, 2) === 0)).toBe(true);
	});

	it('splits keep the value', () => {
		for (const s of seeds)
			for (const form of ['thousands', 'hundreds', 'sum'] as const) {
				const p = generateSplit4(s, form);
				const a = answerOf(p);
				const parts = p.parts.map((x) => x ?? a);
				expect(p.form === 'places' ? valueOf(parts) : parts.reduce((x, y) => x + y, 0)).toBe(p.n);
				expect(four(p.n)).toBe(true);
				expect(a).toBeGreaterThan(0);
			}
	});

	it('name choices hold the right word once, and no other option means the same number', () => {
		for (const s of [...seeds, 0]) {
			const { n } = generateName4(s);
			expect(four(n)).toBe(true);
			const opts = nameChoices(n);
			expect(opts.filter((o) => o.value === n)).toHaveLength(1);
			expect(opts.find((o) => o.value === n)!.label).toBe(numberWord(n));
			expect(new Set(opts.map((o) => o.value)).size).toBe(opts.length);
			expect(new Set(opts.map((o) => o.label)).size).toBe(opts.length);
			expect(opts.length).toBeGreaterThanOrEqual(3);
			for (const o of opts) if (o.value >= 0 && o.value !== n) expect(o.label).toBe(numberWord(o.value));
		}
		expect(nameChoices(1205).map((o) => o.label)).toContain('un mil doscientos cinco');
		expect(nameChoices(3040).map((o) => o.value)).toContain(304);
	});

	it('keeps every thousands problem at four places', () => {
		const ps: PlaceProblem[] = seeds.flatMap((s) => [generateCount4(s, 'blocks', 1, 9), generateWord4(s), generateName4(s), generateSplit4(s, 'sum')]);
		for (const p of ps) expect(placesOf(p)).toBe(4);
	});
});
