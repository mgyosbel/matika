import { describe, expect, it } from 'vitest';
import {
	answerOf,
	CIEN_SLIP,
	diagnosePlace,
	digitAt,
	generateCompose3,
	generateCount3,
	generateName3,
	generatePlace3,
	generateSplit3,
	generateWord3,
	isHundreds,
	nameChoices,
	numberWord,
	valueOf,
	type PlaceProblem
} from './place-value';

// Built independently of numberWord, from the RAE spellings (Ortografía, numerales cardinales).
const UNITS = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
const TEENS = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve'];
const TWENTIES = ['veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const HUNDREDS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

function rae(n: number): string {
	if (n === 0) return 'cero';
	if (n === 100) return 'cien';
	const [h, r] = [Math.floor(n / 100), n % 100];
	const t = Math.floor(r / 10);
	const u = r % 10;
	const rest = r === 0 ? '' : r < 10 ? UNITS[r] : r < 20 ? TEENS[r - 10] : r < 30 ? TWENTIES[r - 20] : u ? `${TENS[t]} y ${UNITS[u]}` : TENS[t];
	return [HUNDREDS[h], rest].filter(Boolean).join(' ');
}

describe('numberWord to 999', () => {
	it('spells every number from 0 to 999 as the RAE does', () => {
		for (let n = 0; n <= 999; n++) expect(numberWord(n), String(n)).toBe(rae(n));
	});

	it('says cien only for 100 and ciento for 101–199', () => {
		expect(numberWord(100)).toBe('cien');
		expect(numberWord(101)).toBe('ciento uno');
		expect(numberWord(120)).toBe('ciento veinte');
		expect(numberWord(199)).toBe('ciento noventa y nueve');
		for (let n = 101; n <= 999; n++) expect(numberWord(n)).not.toMatch(/^cien(?!to)/);
	});

	it('uses the irregular hundreds', () => {
		expect(numberWord(500)).toBe('quinientos');
		expect(numberWord(700)).toBe('setecientos');
		expect(numberWord(900)).toBe('novecientos');
		expect(numberWord(305)).toBe('trescientos cinco');
		expect(numberWord(340)).toBe('trescientos cuarenta');
		expect(numberWord(472)).toBe('cuatrocientos setenta y dos');
		expect(numberWord(621)).toBe('seiscientos veintiuno');
		expect(numberWord(916)).toBe('novecientos dieciséis');
	});

	it('has a distinct word for every number to 999', () => {
		expect(new Set(Array.from({ length: 1000 }, (_, n) => numberWord(n))).size).toBe(1000);
	});
});

describe('isHundreds', () => {
	it('tells N4 problems from N2 ones', () => {
		expect(isHundreds({ type: 'word', n: 99 })).toBe(false);
		expect(isHundreds({ type: 'word', n: 100 })).toBe(true);
		expect(isHundreds({ type: 'compose', parts: [7, 4] })).toBe(false);
		expect(isHundreds({ type: 'compose', parts: [5, 0, 3] })).toBe(true);
		expect(isHundreds({ type: 'split', n: 472, parts: [2, null], form: 'places' })).toBe(true);
	});
});

describe('answers with hundreds', () => {
	it('answers each problem type', () => {
		expect(answerOf({ type: 'place', n: 472, place: 2, show: 'digits' })).toBe(4);
		expect(answerOf({ type: 'compose', parts: [5, 0, 3] })).toBe(305);
		expect(answerOf({ type: 'split', n: 472, parts: [null, 0, 4], form: 'places' })).toBe(72);
		expect(answerOf({ type: 'split', n: 472, parts: [2, null], form: 'places' })).toBe(47);
		expect(answerOf({ type: 'split', n: 472, parts: [2, null, 400], form: 'sum' })).toBe(70);
		expect(answerOf({ type: 'split', n: 472, parts: [null, 70, 400], form: 'sum' })).toBe(2);
	});
});

describe('diagnosePlace with hundreds', () => {
	const d = diagnosePlace;

	it('spots a dropped zero', () => {
		expect(d({ type: 'word', n: 305 }, 35)).toBe('place:missing-zero');
		expect(d({ type: 'word', n: 340 }, 34)).toBe('place:missing-zero');
		expect(d({ type: 'compose', parts: [5, 0, 3] }, 35)).toBe('place:missing-zero');
		expect(d({ type: 'word', n: 300 }, 30)).toBe('place:missing-zero');
		expect(d({ type: 'word', n: 300 }, 3)).toBe('place:missing-zero');
	});

	it('spots digits in the wrong places', () => {
		expect(d({ type: 'word', n: 472 }, 274)).toBe('place:swapped');
		expect(d({ type: 'compose', parts: [2, 7, 4] }, 427)).toBe('place:swapped');
		expect(d({ type: 'count', n: 352, show: 'blocks' }, 253)).toBe('place:swapped');
		expect(d({ type: 'place', n: 472, place: 2, show: 'digits' }, 2)).toBe('place:wrong-place');
		expect(d({ type: 'place', n: 472, place: 1, show: 'digits' }, 4)).toBe('place:wrong-place');
	});

	it('spots cien and ciento mixed up', () => {
		expect(d({ type: 'name', n: 105 }, CIEN_SLIP(105))).toBe('place:cien');
		expect(d({ type: 'name', n: 100 }, CIEN_SLIP(100))).toBe('place:cien');
	});

	it('spots a value given when a count of hundreds was asked', () => {
		expect(d({ type: 'place', n: 472, place: 2, show: 'digits' }, 400)).toBe('place:value-not-count');
		expect(d({ type: 'place', n: 472, place: 2, show: 'digits' }, 472)).toBe('place:value-not-count');
	});

	it('spots only the digit given when all the tens or units were asked', () => {
		expect(d({ type: 'split', n: 472, parts: [2, null], form: 'places' }, 7)).toBe('place:digit-not-total');
		expect(d({ type: 'split', n: 472, parts: [null, 0, 4], form: 'places' }, 2)).toBe('place:digit-not-total');
	});

	it('spots hundreds and tens counted as units', () => {
		expect(d({ type: 'count', n: 352, show: 'blocks' }, 10)).toBe('place:tens-as-units');
	});

	it('falls back to off-by-one and unknown', () => {
		expect(d({ type: 'word', n: 472 }, 473)).toBe('place:off-by-one');
		expect(d({ type: 'word', n: 472 }, 900)).toBe('place:unknown');
	});

	it('never diagnoses the correct answer as a mistake', () => {
		expect(d({ type: 'word', n: 305 }, 305)).toBe('place:unknown');
	});
});

describe('hundreds generators', () => {
	const seeds = Array.from({ length: 60 }, (_, i) => i * 7 + 1);
	const three = (n: number) => n >= 100 && n <= 999;
	const distinct = (n: number) => new Set(String(n)).size === 3 && !String(n).includes('0');

	it('counts and places use three distinct non-zero digits', () => {
		for (const s of seeds) {
			const c = generateCount3(s, 'blocks', 2, 4);
			expect(distinct(c.n)).toBe(true);
			expect(digitAt(c.n, 2)).toBeGreaterThanOrEqual(2);
			expect(digitAt(c.n, 2)).toBeLessThanOrEqual(4);
			const l = generateCount3(s, 'loose', 1, 2);
			expect(three(l.n) && l.show === 'loose').toBe(true);
			const p = generatePlace3(s, 'digits', 2);
			expect(distinct(p.n) && p.place === 2).toBe(true);
		}
	});

	it('composes three places, with a zero when asked', () => {
		for (const s of seeds) {
			expect(generateCompose3(s).parts.every((x) => x > 0)).toBe(true);
			expect(generateCompose3(s, 1).parts[1]).toBe(0);
			expect(generateCompose3(s, 0).parts[0]).toBe(0);
			expect(three(answerOf(generateCompose3(s, 1)))).toBe(true);
		}
	});

	it('words cover zeros and ciento', () => {
		for (const s of seeds) {
			expect(three(generateWord3(s).n)).toBe(true);
			expect(String(generateWord3(s, 'zero').n)).toContain('0');
			const c = generateWord3(s, 'ciento').n;
			expect(c > 100 && c < 200).toBe(true);
		}
	});

	it('splits keep the value', () => {
		for (const s of seeds)
			for (const form of ['hundreds', 'tens', 'sum'] as const) {
				const p = generateSplit3(s, form);
				const a = answerOf(p);
				const parts = p.parts.map((x) => x ?? a);
				expect(p.form === 'places' ? valueOf(parts) : parts.reduce((x, y) => x + y, 0)).toBe(p.n);
				expect(distinct(p.n)).toBe(true);
			}
	});

	it('name choices hold the right word once, and no other option means the same number', () => {
		for (const s of [...seeds, 0]) {
			const { n } = generateName3(s);
			const opts = nameChoices(n);
			expect(opts.filter((o) => o.value === n)).toHaveLength(1);
			expect(opts.find((o) => o.value === n)!.label).toBe(numberWord(n));
			expect(new Set(opts.map((o) => o.value)).size).toBe(opts.length);
			expect(new Set(opts.map((o) => o.label)).size).toBe(opts.length);
			expect(opts.length).toBeGreaterThanOrEqual(3);
			for (const o of opts) if (o.value !== n) expect(o.label).not.toBe(numberWord(n));
		}
		for (const n of [100, 105, 120, 305, 340, 472]) {
			const opts = nameChoices(n);
			expect(opts.filter((o) => o.value === n)).toHaveLength(1);
			for (const o of opts) if (o.value >= 0 && o.value !== n) expect(o.label).toBe(numberWord(o.value));
		}
		expect(nameChoices(105).map((o) => o.label)).toContain('cien cinco');
		expect(nameChoices(100).map((o) => o.label)).toContain('ciento');
		expect(nameChoices(305).map((o) => o.value)).toContain(35);
	});

	it('names cover ciento numbers and zeros', () => {
		const ns = seeds.map((s) => generateName3(s).n);
		expect(ns.some((n) => n > 100 && n < 200)).toBe(true);
		expect(ns.some((n) => String(n).includes('0'))).toBe(true);
	});

	it('keeps N2 numbers out of hundreds problems', () => {
		const ps: PlaceProblem[] = seeds.flatMap((s) => [generateCount3(s, 'blocks', 1, 9), generateWord3(s), generateName3(s), generateSplit3(s, 'sum')]);
		for (const p of ps) expect(isHundreds(p)).toBe(true);
	});
});
