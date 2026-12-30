import { describe, expect, it } from 'vitest';
import {
	answerOf,
	agreementSlip,
	BIG_MISTAKES,
	BIG_PLACE_CODES,
	BIG_PLACE_NAME,
	BIG_PLACE_NAMES,
	bigDigitAt,
	bigDigitsOf,
	bigNumberWord,
	bigPlaceCount,
	bigTriads,
	diagnoseBig,
	formatBig,
	formatTyped,
	generateCompare,
	generateCompose,
	generateName,
	generateOrder,
	generatePlace,
	generateSplit,
	generateWord,
	isCorrectBig,
	nameOptions,
	periodsText,
	sortedOrder,
	type BigNumberProblem
} from './big-numbers';

describe('bigNumberWord (RAE cardinal spellings up to 999 999 999)', () => {
	it('spells key thousands, millions, zeros, and apocopations', () => {
		const cases: [number, string][] = [
			[0, 'cero'],
			[1, 'uno'],
			[21, 'veintiuno'],
			[100, 'cien'],
			[101, 'ciento uno'],
			[1000, 'mil'],
			[1001, 'mil uno'],
			[10000, 'diez mil'],
			[21000, 'veintiún mil'],
			[31000, 'treinta y un mil'],
			[100000, 'cien mil'],
			[101000, 'ciento un mil'],
			[121000, 'ciento veintiún mil'],
			[200000, 'doscientos mil'],
			[500000, 'quinientos mil'],
			[700000, 'setecientos mil'],
			[900000, 'novecientos mil'],
			[999999, 'novecientos noventa y nueve mil novecientos noventa y nueve'],
			[1000000, 'un millón'],
			[1000001, 'un millón uno'],
			[1001000, 'un millón mil'],
			[1021031, 'un millón veintiún mil treinta y uno'],
			[1100000, 'un millón cien mil'],
			[1234567, 'un millón doscientos treinta y cuatro mil quinientos sesenta y siete'],
			[2000000, 'dos millones'],
			[2000021, 'dos millones veintiuno'],
			[2001000, 'dos millones mil'],
			[21000000, 'veintiún millones'],
			[31000000, 'treinta y un millones'],
			[40050006, 'cuarenta millones cincuenta mil seis'],
			[100000000, 'cien millones'],
			[101000000, 'ciento un millones'],
			[125000000, 'ciento veinticinco millones'],
			[125040008, 'ciento veinticinco millones cuarenta mil ocho'],
			[200000000, 'doscientos millones'],
			[221000000, 'doscientos veintiún millones'],
			[500000000, 'quinientos millones'],
			[999999999, 'novecientos noventa y nueve millones novecientos noventa y nueve mil novecientos noventa y nueve']
		];
		for (const [n, expected] of cases) {
			expect(bigNumberWord(n), String(n)).toBe(expected);
		}
	});

	it('never produces illegal Spanish agreements across tricky values', () => {
		const samples = [
			1000, 1001, 1021, 11000, 21000, 31000, 41000, 91000, 100000, 101000, 121000, 200000, 221000, 301000, 1000000, 1001000, 1021000, 1100000, 1200000, 2000000,
			21000000, 31000000, 100000000, 101000000, 121000000, 200000000, 221000000, 501001001, 901901901
		];
		for (const n of samples) {
			const w = bigNumberWord(n);
			expect(w, `${n}: ${w}`).not.toMatch(
				/(^|millón |millones )(un|uno) mil\b|^un millones\b|\b(uno millón|dos millón|veintiuno (mil|millones)|y uno (mil|millones)|ciento (mil|millones)|doscientas|trescientas)\b/
			);
			expect(w, `${n}: ${w}`).not.toMatch(/\s{2,}/);
			expect(w, `${n}: ${w}`).toBe(w.trim());
		}
	});
});

describe('narrow no-break space formatting', () => {
	it('leaves 1–4 digits ungrouped and inserts U+202F from 5 digits on', () => {
		expect(formatBig(0)).toBe('0');
		expect(formatBig(999)).toBe('999');
		expect(formatBig(5024)).toBe('5024');
		expect(formatBig(9999)).toBe('9999');
		expect(formatBig(10000)).toBe('10\u202f000');
		expect(formatBig(100000)).toBe('100\u202f000');
		expect(formatBig(1000000)).toBe('1\u202f000\u202f000');
		expect(formatBig(125040008)).toBe('125\u202f040\u202f008');
		expect(formatBig(999999999)).toBe('999\u202f999\u202f999');
	});

	it('formats typed raw digit strings live without mangling leading zeros', () => {
		expect(formatTyped('')).toBe('');
		expect(formatTyped('5')).toBe('5');
		expect(formatTyped('5024')).toBe('5024');
		expect(formatTyped('10000')).toBe('10\u202f000');
		expect(formatTyped('1000000')).toBe('1\u202f000\u202f000');
		expect(formatTyped('999999999')).toBe('999\u202f999\u202f999');
	});
});

describe('places and triads', () => {
	it('defines the 9 place codes and feminine Spanish names', () => {
		expect(BIG_PLACE_CODES).toEqual(['U', 'D', 'C', 'UM', 'DM', 'CM', 'UMM', 'DMM', 'CMM']);
		expect(BIG_PLACE_NAME[6]).toBe('unidad de millón');
		expect(BIG_PLACE_NAMES[6]).toBe('unidades de millón');
		expect(BIG_PLACE_NAME[7]).toBe('decena de millón');
		expect(BIG_PLACE_NAMES[8]).toBe('centenas de millón');
		expect(bigPlaceCount(1, 6)).toBe('1 unidad de millón');
		expect(bigPlaceCount(3, 6)).toBe('3 unidades de millón');
		expect(bigPlaceCount(1, 8)).toBe('1 centena de millón');
		expect(bigPlaceCount(0, 4)).toBe('0 decenas de millar');
	});

	it('extracts digits, lengths, and triads', () => {
		expect(bigDigitAt(125040008, 8)).toBe(1);
		expect(bigDigitAt(125040008, 6)).toBe(5);
		expect(bigDigitAt(125040008, 4)).toBe(4);
		expect(bigDigitAt(125040008, 0)).toBe(8);
		expect(bigDigitsOf(1000000)).toBe(7);
		expect(bigDigitsOf(999999999)).toBe(9);
		expect(bigTriads(125040008)).toEqual({ millions: 125, thousands: 40, units: 8 });
		expect(bigTriads(1000000)).toEqual({ millions: 1, thousands: 0, units: 0 });
	});
});

describe('answerOf and isCorrectBig', () => {
	it('computes answers and grades every problem type', () => {
		const cases: [BigNumberProblem, string][] = [
			[{ type: 'place', n: 3450000, place: 6, ask: 'digit' }, '3'],
			[{ type: 'place', n: 3450000, place: 6, ask: 'value' }, '3000000'],
			[{ type: 'place', n: 3450000, place: 5, ask: 'value' }, '400000'],
			[{ type: 'word', n: 1000000 }, '1000000'],
			[{ type: 'name', n: 2050040 }, '2050040'],
			[{ type: 'compose', millions: 4, thousands: 35, units: 8 }, '4035008'],
			[{ type: 'split', n: 3500040, missingPlace: 5 }, '500000'],
			[{ type: 'compare', a: 980000, b: 1020000 }, '<'],
			[{ type: 'compare', a: 2304000, b: 2034000 }, '>'],
			[{ type: 'compare', a: 5000000, b: 5000000 }, '='],
			[{ type: 'order', nums: [1200000, 980000, 1020000], dir: 'asc' }, '980000,1020000,1200000'],
			[{ type: 'order', nums: [1200000, 980000, 1020000], dir: 'desc' }, '1200000,1020000,980000']
		];
		for (const [p, expected] of cases) {
			expect(answerOf(p)).toBe(expected);
			expect(isCorrectBig(p, expected)).toBe(true);
		}
		expect(isCorrectBig({ type: 'word', n: 1000000 }, '100000')).toBe(false);
		expect(isCorrectBig({ type: 'place', n: 3450000, place: 6, ask: 'digit' }, '03')).toBe(false);
		expect(isCorrectBig({ type: 'word', n: 1000000 }, '01000000')).toBe(false);
	});
});

describe('nameOptions', () => {
	it('produces 3 unique options with the exact right word once', () => {
		const samples = [100000, 1000000, 1000001, 2000000, 21000000, 100000000, 125040008, 3050040, 40005000, 90200300];
		for (const n of samples) {
			const opts = nameOptions(n);
			expect(opts).toHaveLength(3);
			expect(opts.filter((o) => o.value === String(n))).toHaveLength(1);
			expect(opts.find((o) => o.value === String(n))!.label).toBe(bigNumberWord(n));
			expect(new Set(opts.map((o) => o.value)).size).toBe(3);
			expect(new Set(opts.map((o) => o.label)).size).toBe(3);
		}
	});

	it('includes cien mil as a distractor for 1 000 000 and agreement slips for millions', () => {
		expect(nameOptions(1000000).map((o) => o.value)).toContain('100000');
		expect(nameOptions(1000000).map((o) => o.label)).toContain('cien mil');
		expect(nameOptions(2000000).map((o) => o.value)).toContain('slip:agreement');
		expect(nameOptions(21000000).map((o) => o.value)).toContain('slip:agreement');
		expect(nameOptions(100000000).map((o) => o.value)).toContain('slip:agreement');
	});

	it('prioritizes specific apocopation and gender slips before generic plural/singular', () => {
		expect(agreementSlip(100000000)).toBe('ciento millones');
		expect(agreementSlip(100000)).toBe('ciento mil');
		expect(agreementSlip(21000000)).toBe('veintiuno millones');
		expect(agreementSlip(31000000)).toBe('treinta y uno millones');
		expect(agreementSlip(200000)).toBe('doscientas mil');
		expect(agreementSlip(2000000)).toBe('dos millón');
		expect(agreementSlip(1000000)).toBe('un millones');
		expect(agreementSlip(2001000)).toBe('dos millones un mil');
	});

	it('formats periodsText without «1 mil»', () => {
		expect(periodsText(4, 1, 8)).toBe('4 millones, mil y 8');
		expect(periodsText(1, 1, 0)).toBe('1 millón y mil');
		expect(periodsText(0, 1, 5)).toBe('mil y 5');
		expect(periodsText(1, 0, 5)).toBe('1 millón y 5');
		expect(periodsText(4, 35, 8)).toBe('4 millones, 35 mil y 8');
	});
});

describe('diagnoseBig', () => {
	it('prefixes every mistake id with big-numbers:', () => {
		for (const m of BIG_MISTAKES) expect(m.startsWith('big-numbers:')).toBe(true);
	});

	it('diagnoses targeted big-number mistakes accurately', () => {
		expect(diagnoseBig({ type: 'word', n: 1000000 }, '100000')).toBe('big-numbers:million-as-hundred-thousand');
		expect(diagnoseBig({ type: 'name', n: 1000000 }, '100000')).toBe('big-numbers:million-as-hundred-thousand');
		expect(diagnoseBig({ type: 'word', n: 2050040 }, '250040')).toBe('big-numbers:missing-zero');
		expect(diagnoseBig({ type: 'compose', millions: 4, thousands: 35, units: 8 }, '4358')).toBe('big-numbers:missing-zero');
		expect(diagnoseBig({ type: 'word', n: 2000000 }, '20000000')).toBe('big-numbers:extra-zero');
		expect(diagnoseBig({ type: 'place', n: 3456789, place: 6, ask: 'digit' }, '3000000')).toBe('big-numbers:value-not-count');
		expect(diagnoseBig({ type: 'place', n: 3456789, place: 6, ask: 'digit' }, '6')).toBe('big-numbers:wrong-place');
		expect(diagnoseBig({ type: 'place', n: 3456789, place: 6, ask: 'value' }, '3')).toBe('big-numbers:wrong-place');
		expect(diagnoseBig({ type: 'word', n: 2300005 }, '2005300')).toBe('big-numbers:swapped-groups');
		expect(diagnoseBig({ type: 'name', n: 2000000 }, 'slip:agreement')).toBe('big-numbers:agreement');
		expect(diagnoseBig({ type: 'compare', a: 980000, b: 1020000 }, '>')).toBe('big-numbers:wrong-comparison');
		expect(diagnoseBig({ type: 'compare', a: 980000, b: 1020000 }, '=')).toBe('big-numbers:wrong-comparison');
		expect(diagnoseBig({ type: 'order', nums: [1200000, 980000, 1020000], dir: 'asc' }, '1200000,1020000,980000')).toBe('big-numbers:wrong-order');
		expect(diagnoseBig({ type: 'word', n: 1000005 }, '1000004')).toBe('big-numbers:off-by-one');
		expect(diagnoseBig({ type: 'word', n: 1000000 }, '777777')).toBe('big-numbers:unknown');
	});
});

describe('generators', () => {
	const seeds = Array.from({ length: 60 }, (_, i) => i * 13 + 3);

	it('generates valid place problems with distinct digits when asking value', () => {
		for (const s of seeds) {
			const p = generatePlace(s, 'digit');
			expect(p.n).toBeGreaterThanOrEqual(1000000);
			expect(p.n).toBeLessThanOrEqual(999999999);
			expect(p.place).toBeLessThan(bigDigitsOf(p.n));
			const v = generatePlace(s, 'value');
			expect(bigDigitAt(v.n, v.place)).toBeGreaterThan(0);
		}
	});

	it('generates word, name, compose, and split problems within bounds', () => {
		for (const s of seeds) {
			const w = generateWord(s, s % 2 === 0 ? 'zero' : 'agreement');
			expect(w.n).toBeGreaterThanOrEqual(10000);
			expect(w.n).toBeLessThanOrEqual(999999999);
			const nm = generateName(s);
			expect(nameOptions(nm.n)).toHaveLength(3);
			const c = generateCompose(s, s % 2 === 0);
			const ans = Number(answerOf(c));
			expect(ans).toBeGreaterThanOrEqual(1000000);
			expect(ans).toBeLessThanOrEqual(999999999);
			const sp = generateSplit(s);
			expect(bigDigitAt(sp.n, sp.missingPlace)).toBeGreaterThan(0);
		}
	});

	it('generates compare and order problems with distinct order options', () => {
		for (const s of seeds) {
			const cmp = generateCompare(s);
			expect(cmp.a).toBeGreaterThanOrEqual(100000);
			expect(cmp.b).toBeGreaterThanOrEqual(100000);
			const ord = generateOrder(s, s % 2 === 0 ? 'asc' : 'desc');
			expect(ord.nums).toHaveLength(3);
			expect(new Set(ord.nums).size).toBe(3);
			expect(sortedOrder(ord.nums, ord.dir)).not.toEqual(ord.nums);
		}
		const ops = new Set(seeds.map((s) => answerOf(generateCompare(s))));
		expect(ops).toEqual(new Set(['<', '>', '=']));
	});
});
