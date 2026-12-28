import { describe, expect, it } from 'vitest';
import {
	answerOf,
	diagnosePlace,
	digitAt,
	generateCompose,
	generateCount,
	generateName,
	generatePlace,
	generateSplit,
	generateWord,
	nameOptions,
	numberWord,
	placeCount,
	reversed,
	valueOf,
	type PlaceProblem
} from './place-value';

describe('numberWord', () => {
	it('says the numbers to 99 the Spanish way', () => {
		const cases: [number, string][] = [
			[0, 'cero'],
			[1, 'uno'],
			[10, 'diez'],
			[11, 'once'],
			[15, 'quince'],
			[16, 'dieciséis'],
			[17, 'diecisiete'],
			[20, 'veinte'],
			[21, 'veintiuno'],
			[22, 'veintidós'],
			[23, 'veintitrés'],
			[26, 'veintiséis'],
			[29, 'veintinueve'],
			[30, 'treinta'],
			[32, 'treinta y dos'],
			[47, 'cuarenta y siete'],
			[56, 'cincuenta y seis'],
			[60, 'sesenta'],
			[70, 'setenta'],
			[88, 'ochenta y ocho'],
			[91, 'noventa y uno'],
			[99, 'noventa y nueve']
		];
		for (const [n, w] of cases) expect(numberWord(n)).toBe(w);
	});

	it('has a distinct word for every number to 99', () => {
		const words = Array.from({ length: 100 }, (_, n) => numberWord(n));
		expect(new Set(words).size).toBe(100);
	});
});

describe('place value', () => {
	it('reads digits and values by place', () => {
		expect(digitAt(47, 0)).toBe(7);
		expect(digitAt(47, 1)).toBe(4);
		expect(valueOf([7, 4])).toBe(47);
		expect(valueOf([17, 3])).toBe(47);
		expect(reversed(47)).toBe(74);
		expect(reversed(40)).toBe(4);
		expect(placeCount(1, 1)).toBe('1 decena');
		expect(placeCount(3, 1)).toBe('3 decenas');
		expect(placeCount(1, 0)).toBe('1 unidad');
	});

	it('answers each problem type', () => {
		expect(answerOf({ type: 'count', n: 34, show: 'blocks' })).toBe(34);
		expect(answerOf({ type: 'place', n: 47, place: 1, show: 'digits' })).toBe(4);
		expect(answerOf({ type: 'compose', parts: [17, 3] })).toBe(47);
		expect(answerOf({ type: 'word', n: 32 })).toBe(32);
		expect(answerOf({ type: 'name', n: 17 })).toBe(17);
		expect(answerOf({ type: 'split', n: 47, parts: [null, 3], form: 'places' })).toBe(17);
		expect(answerOf({ type: 'split', n: 47, parts: [null, 40], form: 'sum' })).toBe(7);
		expect(answerOf({ type: 'split', n: 47, parts: [7, null], form: 'sum' })).toBe(40);
	});
});

describe('diagnosePlace', () => {
	const d = (p: PlaceProblem, a: number) => diagnosePlace(p, a);

	it('spots reversed digits', () => {
		expect(d({ type: 'compose', parts: [7, 4] }, 74)).toBe('place:reversed');
		expect(d({ type: 'word', n: 47 }, 74)).toBe('place:reversed');
		expect(d({ type: 'count', n: 23, show: 'blocks' }, 32)).toBe('place:reversed');
	});

	it('spots tens counted as units', () => {
		expect(d({ type: 'count', n: 34, show: 'blocks' }, 7)).toBe('place:tens-as-units');
		expect(d({ type: 'compose', parts: [7, 4] }, 11)).toBe('place:tens-as-units');
	});

	it('spots a value given when a count of tens was asked', () => {
		expect(d({ type: 'place', n: 47, place: 1, show: 'digits' }, 40)).toBe('place:value-not-count');
		expect(d({ type: 'place', n: 47, place: 1, show: 'digits' }, 47)).toBe('place:value-not-count');
	});

	it('spots units over 9 left unregrouped', () => {
		expect(d({ type: 'compose', parts: [17, 3] }, 37)).toBe('place:unregrouped');
	});

	it('spots a dropped zero in round tens', () => {
		expect(d({ type: 'word', n: 30 }, 3)).toBe('place:missing-zero');
	});

	it('spots the other place', () => {
		expect(d({ type: 'place', n: 47, place: 1, show: 'digits' }, 7)).toBe('place:wrong-place');
		expect(d({ type: 'place', n: 47, place: 0, show: 'digits' }, 4)).toBe('place:wrong-place');
	});

	it('spots teen/ty confusion in words', () => {
		expect(d({ type: 'word', n: 17 }, 70)).toBe('place:teen-ty');
		expect(d({ type: 'word', n: 60 }, 16)).toBe('place:teen-ty');
		expect(d({ type: 'name', n: 13 }, 30)).toBe('place:teen-ty');
	});

	it('spots a split that forgets the broken ten', () => {
		expect(d({ type: 'split', n: 47, parts: [null, 3], form: 'places' }, 7)).toBe('place:split-ten');
	});

	it('falls back to off-by-one and unknown', () => {
		expect(d({ type: 'count', n: 34, show: 'loose' }, 33)).toBe('place:off-by-one');
		expect(d({ type: 'count', n: 34, show: 'loose' }, 90)).toBe('place:unknown');
	});
});

describe('generators', () => {
	const seeds = Array.from({ length: 50 }, (_, i) => i * 7 + 1);

	it('keeps numbers two-digit, with a real tens and units digit when asked', () => {
		for (const s of seeds) {
			const c = generateCount(s, 'blocks', 21, 99);
			expect(c.n).toBeGreaterThanOrEqual(21);
			expect(c.n).toBeLessThanOrEqual(99);
			expect(c.n % 10).not.toBe(0);
			const p = generatePlace(s);
			expect(p.n % 10).not.toBe(digitAt(p.n, 1));
			const k = generateCompose(s);
			expect(k.parts[1]).toBeGreaterThanOrEqual(1);
			expect(answerOf(k)).toBeLessThanOrEqual(99);
		}
	});

	it('makes a regrouped compose with more than 9 units', () => {
		for (const s of seeds) expect(generateCompose(s, true).parts[0]).toBeGreaterThan(9);
	});

	it('generates teen words when asked', () => {
		for (const s of seeds) {
			const w = generateWord(s, true).n;
			expect(w >= 11 && w <= 19).toBe(true);
		}
	});

	it('splits keep the value', () => {
		for (const s of seeds) {
			for (const form of ['places', 'sum'] as const) {
				const p = generateSplit(s, form);
				const a = answerOf(p);
				const parts = p.parts.map((x) => x ?? a);
				expect(form === 'places' ? valueOf(parts) : parts[0] + parts[1]).toBe(p.n);
			}
		}
	});

	it('names offer the number, its reversal and a teen/ty decoy, all different', () => {
		for (const s of seeds) {
			const p = generateName(s);
			const opts = nameOptions(p.n);
			expect(opts).toContain(p.n);
			expect(new Set(opts).size).toBe(opts.length);
			expect(opts.length).toBeGreaterThanOrEqual(3);
		}
	});
});
