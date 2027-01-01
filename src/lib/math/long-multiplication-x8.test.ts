import { describe, expect, it } from 'vitest';
import {
	answerOf,
	diagnoseLongMul,
	faultyProducts,
	generateLongMulLong,
	generateLongMulLongEstimate,
	generateLongMulLongStory,
	generateLongMulPartials,
	LONG_MUL_MISTAKES,
	longSheet,
	longSheetProduct,
	partialProducts,
	PRECEDENCE,
	roundTens,
	type LongMulProblem
} from './long-multiplication';
import { pressKey } from './column-sheet';

const long = (b: number, a: number): LongMulProblem => ({ type: 'long', a, b });

describe('partialProducts', () => {
	it('splits b × a into the units row and the tens row, the second shifted one place', () => {
		expect(partialProducts(34, 26)).toEqual({ units: 6, tens: 2, first: 204, second: 68, shifted: 680, total: 884 });
		expect(partialProducts(57, 48)).toMatchObject({ first: 456, second: 228, shifted: 2280, total: 2736 });
	});
});

describe('X8 answers', () => {
	it('multiplies exactly, and estimates b to the ten and a to the hundred', () => {
		expect(answerOf({ type: 'partials', a: 34, b: 26 })).toBe(884);
		expect(answerOf(long(48, 57))).toBe(2736);
		expect(answerOf({ type: 'long-story', a: 34, b: 26, story: 0 })).toBe(884);
		expect(roundTens(26)).toBe(30);
		expect(answerOf({ type: 'long-estimate', a: 312, b: 26 })).toBe(9000);
	});
});

describe('X8 faulty algorithms', () => {
	const f = faultyProducts(long(48, 57));
	it('simulates the second row not shifted, multiplied by the units again, or with the first row carries', () => {
		expect(f['long-multiplication:not-shifted']).toEqual([684]);
		expect(f['long-multiplication:units-twice']).toEqual([5016]);
		expect(f['long-multiplication:carries-reused']).toEqual([3236]);
	});
	it('simulates adding the partial products without carrying', () => {
		expect(f['long-multiplication:partials-added-wrong']).toEqual([2636]);
	});
	it("runs X7's per-row mistakes over each row", () => {
		expect(f['long-multiplication:forgot-carry']).toEqual(expect.arrayContaining([2686, 2536]));
		expect(f['long-multiplication:wrong-op']).toEqual([105]);
	});
	it('never lists the right product, and gives X8 mistakes nothing for one-digit problems', () => {
		for (let a = 12; a < 400; a += 7)
			for (const b of [12, 26, 48, 73, 99]) for (const xs of Object.values(faultyProducts(long(b, a)))) expect(xs).not.toContain(a * b);
		const one = faultyProducts({ type: 'column', a: 27, b: 3 });
		for (const m of ['not-shifted', 'units-twice', 'carries-reused', 'partials-added-wrong'])
			expect(one[`long-multiplication:${m}` as keyof typeof one]).toEqual([]);
	});
	it('drops the zeros of an estimate', () => {
		expect(faultyProducts({ type: 'long-estimate', a: 312, b: 26 })['long-multiplication:lost-zeros']).toEqual([900, 90]);
	});
});

describe('X8 diagnosis', () => {
	it('appends the X8 ids after X7 ids and checks them first', () => {
		expect(LONG_MUL_MISTAKES.slice(10)).toEqual([
			'long-multiplication:not-shifted',
			'long-multiplication:units-twice',
			'long-multiplication:carries-reused',
			'long-multiplication:partials-added-wrong'
		]);
		expect(PRECEDENCE.slice(0, 4)).toEqual(LONG_MUL_MISTAKES.slice(10));
		expect(PRECEDENCE).not.toContain('long-multiplication:unknown');
	});
	it('names each simulated answer', () => {
		const p = long(48, 57);
		expect(diagnoseLongMul(p, 684)).toBe('long-multiplication:not-shifted');
		expect(diagnoseLongMul(p, 5016)).toBe('long-multiplication:units-twice');
		expect(diagnoseLongMul(p, 3236)).toBe('long-multiplication:carries-reused');
		expect(diagnoseLongMul(p, 2636)).toBe('long-multiplication:partials-added-wrong');
		expect(diagnoseLongMul(p, 2686)).toBe('long-multiplication:forgot-carry');
		expect(diagnoseLongMul(p, 2737)).toBe('long-multiplication:unknown');
	});
	it('takes the first id in PRECEDENCE when two faulty algorithms agree', () => {
		let found = 0;
		for (let a = 12; a < 999; a++)
			for (const b of [13, 24, 37, 48, 56, 69, 75, 87, 92]) {
				const p = long(b, a);
				const f = faultyProducts(p);
				for (const [i, m] of PRECEDENCE.entries())
					for (const x of f[m])
						if (PRECEDENCE.slice(i + 1).some((later) => f[later].includes(x))) {
							expect(diagnoseLongMul(p, x)).toBe(PRECEDENCE.find((e) => f[e].includes(x)));
							found++;
						}
			}
		expect(found).toBeGreaterThan(0);
	});
});

describe('longSheet', () => {
	it('types the first row, the second from the tens (its units left blank), then the sum; carries before the column they go to', () => {
		const s = longSheet(57, 48);
		const W = s.width;
		expect(W).toBe(4);
		const D = (r: number, p: number) => r * W + p;
		const C = (r: number, p: number) => 3 * W + r * W + p;
		expect(s.order).toEqual([D(0, 0), C(0, 1), D(0, 1), D(0, 2), D(1, 1), C(1, 2), D(1, 2), D(1, 3), D(2, 0), D(2, 1), C(2, 2), D(2, 2), D(2, 3)]);
		expect(s.order.map((i) => s.correct[i]).join('')).toEqual('6554' + '8222' + '63172');
	});
	it('reads the product from the sum row only, null until its units are typed', () => {
		const s = longSheet(57, 48);
		let sheet = { typed: Array(s.cells).fill(''), cursor: s.order[0] };
		for (const i of s.order.slice(0, 8)) sheet = pressKey(sheet, s.correct[i], s.order);
		expect(longSheetProduct(sheet.typed, s.width)).toBeNull();
		for (const i of s.order.slice(8)) sheet = pressKey(sheet, s.correct[i], s.order);
		expect(longSheetProduct(sheet.typed, s.width)).toBe(2736);
	});
	it('fits every product in the sheet', () => {
		for (let a = 12; a < 999; a += 13) for (const b of [12, 48, 99]) expect(String(a * b).length).toBeLessThanOrEqual(longSheet(a, b).width);
	});
});

describe('X8 generators', () => {
	it('make two-digit b with units 2–9, products at most 98 901, a never ending in 0', () => {
		for (let s = 0; s < 300; s++)
			for (const p of [
				generateLongMulPartials(s),
				generateLongMulLong(s, 2),
				generateLongMulLong(s, 3),
				generateLongMulLongStory(s, 3),
				generateLongMulLongEstimate(s)
			]) {
				expect(p.b).toBeGreaterThanOrEqual(12);
				expect(p.b).toBeLessThanOrEqual(99);
				expect(p.b % 10).toBeGreaterThanOrEqual(2);
				expect(p.a % 10).not.toBe(0);
				expect(p.a * p.b).toBeLessThanOrEqual(98901);
			}
		for (let s = 0; s < 100; s++) {
			expect(String(generateLongMulLong(s, 3).a)).toHaveLength(3);
			expect(String(generateLongMulLong(s, 2).a)).toHaveLength(2);
		}
	});
	it('estimates with no ties and nothing rounding up to 100 or 1000', () => {
		for (let s = 0; s < 300; s++) {
			const { a, b } = generateLongMulLongEstimate(s);
			expect(b % 10).not.toBe(5);
			expect(b).toBeLessThan(95);
			expect(a % 100).not.toBe(50);
			expect(a).toBeLessThan(950);
			expect(a).toBeGreaterThan(100);
		}
	});
	it('makes the units of the first row always carry', () => {
		for (let s = 0; s < 100; s++)
			for (const { a, b } of [generateLongMulLong(s, 2), generateLongMulLong(s, 3), generateLongMulPartials(s)])
				expect((a % 10) * (b % 10)).toBeGreaterThanOrEqual(10);
	});
});
