import { describe, expect, it } from 'vitest';
import {
	answerOf,
	columnSteps,
	diagnoseLongMul,
	estimateOf,
	faultyProducts,
	generateLongMulColumn,
	generateLongMulEstimate,
	generateLongMulSplit,
	generateLongMulStory,
	generateLongMulTens,
	LONG_MUL_MISTAKES,
	PRECEDENCE,
	productSheet,
	sheetProduct,
	type LongMulProblem
} from './long-multiplication';
import { pressKey, sheetOf } from './column-sheet';

const col = (b: number, a: number): LongMulProblem => ({ type: 'column', a, b });

describe('columnSteps', () => {
	it('multiplies units first, writes one digit and carries the rest, added after multiplying', () => {
		expect(columnSteps(27, 3)).toEqual([
			{ place: 0, digit: 7, fact: 21, carryIn: 0, value: 21, write: 1, carryOut: 2 },
			{ place: 1, digit: 2, fact: 6, carryIn: 2, value: 8, write: 8, carryOut: 0 }
		]);
		expect(columnSteps(236, 4).map((s) => [s.fact, s.carryIn, s.write, s.carryOut])).toEqual([
			[24, 0, 4, 2],
			[12, 2, 4, 1],
			[8, 1, 9, 0]
		]);
	});

	it('writes the last carry as the leading digit, always a single digit', () => {
		const s = columnSteps(98, 9);
		expect(s.at(-1)).toMatchObject({ value: 88, write: 8, carryOut: 8 });
		for (let a = 10; a <= 999; a++) for (let b = 2; b <= 9; b++) for (const st of columnSteps(a, b)) expect(st.carryOut).toBeLessThanOrEqual(8);
	});
});

describe('faulty algorithms', () => {
	it('simulates each mistake over the digits of 3 × 27', () => {
		const f = faultyProducts(col(3, 27));
		expect(f['long-multiplication:forgot-carry']).toEqual([61]);
		expect(f['long-multiplication:carry-before-multiply']).toEqual([121]);
		expect(f['long-multiplication:carry-written']).toEqual([621]);
		expect(f['long-multiplication:units-only']).toEqual(expect.arrayContaining([41, 21]));
		expect(f['long-multiplication:table-fact-units']).toEqual(expect.arrayContaining([78, 84]));
		expect(f['long-multiplication:table-fact-tens']).toEqual(expect.arrayContaining([51, 111]));
	});

	it('simulates three-digit factors: 4 × 236', () => {
		const f = faultyProducts(col(4, 236));
		expect(f['long-multiplication:forgot-carry']).toEqual([824]);
		// (3 + 2) × 4 = 20 → 0, carry 2; (2 + 2) × 4 = 16.
		expect(f['long-multiplication:carry-before-multiply']).toEqual([1604]);
		expect(f['long-multiplication:carry-written']).toEqual([81224]);
		expect(f['long-multiplication:units-only']).toContain(254);
		expect(f['long-multiplication:table-fact-hundreds']).toContain(944 + 400);
	});

	it('finds lost zeros on whole tens and hundreds', () => {
		expect(faultyProducts({ type: 'tens', a: 40, b: 3 })['long-multiplication:lost-zeros']).toEqual([12]);
		expect(faultyProducts({ type: 'tens', a: 200, b: 3 })['long-multiplication:lost-zeros']).toEqual([60, 6]);
	});
});

describe('diagnoseLongMul', () => {
	it('names each mistake', () => {
		const p = col(3, 27);
		expect(diagnoseLongMul(p, 61)).toBe('long-multiplication:forgot-carry');
		expect(diagnoseLongMul(p, 121)).toBe('long-multiplication:carry-before-multiply');
		expect(diagnoseLongMul(p, 621)).toBe('long-multiplication:carry-written');
		expect(diagnoseLongMul(p, 41)).toBe('long-multiplication:units-only');
		expect(diagnoseLongMul(p, 84)).toBe('long-multiplication:table-fact-units');
		expect(diagnoseLongMul(p, 111)).toBe('long-multiplication:table-fact-tens');
		expect(diagnoseLongMul(p, 30)).toBe('long-multiplication:wrong-op');
		expect(diagnoseLongMul(p, 5)).toBe('long-multiplication:unknown');
	});

	it('picks the first of PRECEDENCE when an answer fits two faulty algorithms', () => {
		// 2 × 18: carrying before multiplying gives (1 + 1) × 2 = 4 tens → 46, and so does 1 × 3 for 1 × 2.
		const p = col(2, 18);
		const f = faultyProducts(p);
		expect(f['long-multiplication:carry-before-multiply']).toContain(46);
		expect(f['long-multiplication:table-fact-tens']).toContain(46);
		expect(diagnoseLongMul(p, 46)).toBe('long-multiplication:carry-before-multiply');
	});

	it('always returns the first fitting id in PRECEDENCE', () => {
		expect(new Set(PRECEDENCE)).toEqual(new Set(LONG_MUL_MISTAKES.filter((m) => m !== 'long-multiplication:unknown')));
		for (let a = 12; a <= 999; a += 7)
			for (let b = 2; b <= 9; b++) {
				if (a * b > 9999) continue;
				const p = col(b, a);
				const f = faultyProducts(p);
				for (const m of PRECEDENCE)
					for (const w of f[m]) {
						if (w === a * b) continue;
						const first = PRECEDENCE.find((x) => f[x].includes(w));
						expect(diagnoseLongMul(p, w)).toBe(first);
					}
			}
	});

	it('never diagnoses an answer equal to the product as a faulty one, as no faulty list includes it', () => {
		for (let a = 12; a <= 999; a += 13)
			for (let b = 2; b <= 9; b++) for (const xs of Object.values(faultyProducts(col(b, a)))) expect(xs).not.toContain(a * b);
	});
});

describe('generators', () => {
	it('keep products at most 9999 with a one-digit factor from 2 to 9', () => {
		for (let s = 0; s < 300; s++) {
			const ps = [
				generateLongMulTens(s, 1),
				generateLongMulTens(s, 2),
				generateLongMulSplit(s),
				generateLongMulColumn(s, 2),
				generateLongMulColumn(s, 3),
				generateLongMulEstimate(s),
				generateLongMulStory(s, 2),
				generateLongMulStory(s, 3)
			];
			for (const p of ps) {
				expect(p.b).toBeGreaterThanOrEqual(2);
				expect(p.b).toBeLessThanOrEqual(9);
				expect(p.a * p.b).toBeLessThanOrEqual(9999);
				expect(answerOf(p)).toBeLessThanOrEqual(9999);
			}
		}
	});

	it('makes columns with at least one carry, and two- or three-digit factors as asked', () => {
		for (let s = 0; s < 300; s++) {
			const two = generateLongMulColumn(s, 2);
			const three = generateLongMulColumn(s, 3);
			expect(String(two.a)).toHaveLength(2);
			expect(String(three.a)).toHaveLength(3);
			expect((two.a % 10) * two.b).toBeGreaterThanOrEqual(10);
			expect(columnSteps(three.a, three.b).some((x) => x.carryOut > 0)).toBe(true);
		}
	});

	it('makes whole tens or hundreds, and splits with units', () => {
		for (let s = 0; s < 100; s++) {
			expect(generateLongMulTens(s, 1).a % 10).toBe(0);
			expect(generateLongMulTens(s, 2).a % 100).toBe(0);
			const sp = generateLongMulSplit(s);
			expect(sp.a % 10).not.toBe(0);
		}
	});

	it('estimates by rounding to the nearest hundred, never on an exact hundred', () => {
		expect(estimateOf(212)).toBe(200);
		expect(estimateOf(187)).toBe(200);
		expect(answerOf({ type: 'estimate', a: 212, b: 3 })).toBe(600);
		for (let s = 0; s < 200; s++) {
			const p = generateLongMulEstimate(s);
			expect(p.a % 100).not.toBe(0);
			expect(Math.abs(p.a - estimateOf(p.a))).toBeLessThan(50);
		}
	});
});

describe('the column sheet', () => {
	it('visits units, then each carry that is not 0 and the next product digit, up to the leading cell', () => {
		// 3 × 27: a has 2 digits, so 3 product cells (places 0–2) and a carry cell above the tens.
		const s = productSheet(27, 3);
		expect(s.width).toBe(3);
		expect(s.order).toEqual([0, s.width + 1, 1, 2]);
		const t = productSheet(212, 3);
		expect(t.order).toEqual([0, 1, 2, 3]);
	});

	it('reads the product row only, ignoring carries', () => {
		const s = productSheet(27, 3);
		let sh = { typed: Array(s.cells).fill(''), cursor: s.order[0] };
		for (const k of ['1', '2', '8']) sh = pressKey(sh, k, s.order);
		expect(sheetProduct(sh.typed, s.width)).toBe(81);
		expect(sheetProduct(Array(s.cells).fill(''), s.width)).toBeNull();
		expect(sheetOf).toBeDefined();
	});
});
