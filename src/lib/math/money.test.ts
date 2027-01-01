import { describe, expect, it } from 'vitest';
import {
	COINS,
	diagnoseMoney,
	formatMoney,
	generateMoney,
	isCorrectMoney,
	makeExample,
	moneyWords,
	NOTES,
	pickOptions,
	pieceName,
	total,
	type MoneyProblem
} from './money';

const NBSP = '\u00a0';

describe('formatMoney', () => {
	it('writes euros with a decimal comma and a no-break space before €', () => {
		expect(formatMoney(250)).toBe(`2,50${NBSP}€`);
		expect(formatMoney(205)).toBe(`2,05${NBSP}€`);
		expect(formatMoney(100)).toBe(`1${NBSP}€`);
		expect(formatMoney(2000)).toBe(`20${NBSP}€`);
		expect(formatMoney(1999)).toBe(`19,99${NBSP}€`);
	});

	it('writes amounts under a euro in céntimos, singular or plural', () => {
		expect(formatMoney(50)).toBe(`50${NBSP}céntimos`);
		expect(formatMoney(1)).toBe(`1${NBSP}céntimo`);
	});

	it('never uses a decimal point or a dollar sign', () => {
		for (let c = 1; c <= 2000; c += 7) expect(formatMoney(c)).not.toMatch(/[.$]/);
	});
});

describe('moneyWords', () => {
	it('says euros and céntimos, singular or plural', () => {
		expect(moneyWords(100)).toBe('1 euro');
		expect(moneyWords(200)).toBe('2 euros');
		expect(moneyWords(1)).toBe('1 céntimo');
		expect(moneyWords(50)).toBe('50 céntimos');
		expect(moneyWords(101)).toBe('1 euro con 1 céntimo');
		expect(moneyWords(250)).toBe('2 euros con 50 céntimos');
	});
});

describe('pieces', () => {
	it('names coins and notes', () => {
		expect(COINS).toEqual([1, 2, 5, 10, 20, 50, 100, 200]);
		expect(NOTES).toEqual([500, 1000, 2000, 5000]);
		expect(pieceName(1)).toBe('moneda de 1 céntimo');
		expect(pieceName(100)).toBe('moneda de 1 euro');
		expect(pieceName(200)).toBe('moneda de 2 euros');
		expect(pieceName(500)).toBe('billete de 5 euros');
	});

	it('adds their values, not their number', () => {
		expect(total([200, 50, 50, 1])).toBe(301);
	});
});

describe('count', () => {
	const p: MoneyProblem = { type: 'count', pieces: [50, 20, 20, 10], options: [] };

	it('is right only for the total value', () => {
		expect(isCorrectMoney(p, 100)).toBe(true);
		expect(isCorrectMoney(p, 4)).toBe(false);
	});

	it('diagnoses counting coins, mixing céntimos and euros, and skipping a coin', () => {
		expect(diagnoseMoney(p, 4)).toBe('money:counted-pieces');
		expect(diagnoseMoney(p, 10000)).toBe('money:units');
		expect(diagnoseMoney(p, 80)).toBe('money:skipped');
		expect(diagnoseMoney(p, 90)).toBe('money:skipped');
		expect(diagnoseMoney(p, 70)).toBe('money:miscount');
	});

	it('reads 50 céntimos as 50 euros as mixing units', () => {
		expect(diagnoseMoney({ type: 'count', pieces: [100, 50], options: [] }, 5100)).toBe('money:units');
	});

	it('offers the right total once, with likely wrong ones', () => {
		for (let seed = 0; seed < 300; seed++) {
			const q = generateMoney(seed, { type: 'count', pieces: [...COINS, ...NOTES.slice(0, 2)], count: [3, 6], max: 2000 });
			if (q.type !== 'count') throw new Error();
			const t = total(q.pieces);
			expect(t).toBeLessThanOrEqual(2000);
			expect(q.pieces.length).toBeGreaterThanOrEqual(3);
			expect(q.options.filter((o) => o === t)).toHaveLength(1);
			expect(new Set(q.options).size).toBe(q.options.length);
			expect(q.options.length).toBe(3);
			for (const o of q.options) expect(o).toBeGreaterThan(0);
		}
	});

	it('can make exactly 1 euro out of céntimos', () => {
		for (let seed = 0; seed < 50; seed++) {
			const q = generateMoney(seed, { type: 'count', pieces: [10, 20, 50], count: [2, 6], max: 100, exact: 100 });
			if (q.type !== 'count') throw new Error();
			expect(total(q.pieces)).toBe(100);
		}
	});

	it('throws when no handful can fit within the limit', () => {
		expect(() => generateMoney(1, { type: 'count', pieces: [500], count: [3, 3], max: 100 })).toThrow(/No handful/);
		expect(() => generateMoney(1, { type: 'count', pieces: [20], count: [2, 2], max: 100, exact: 50 })).toThrow(/No handful/);
	});
});

describe('pickOptions', () => {
	it('returns two distinct options when only one distinct wrong value exists', () => {
		const out = pickOptions(() => 0.5, 100, [50, 50, 100, 0, -10]);
		expect(out).toHaveLength(2);
		expect(new Set(out)).toEqual(new Set([50, 100]));
	});

	it('returns only the right value when no valid wrong values exist', () => {
		expect(pickOptions(() => 0.5, 100, [100, 0, -5])).toEqual([100]);
	});
});

describe('name', () => {
	it('confuses 50 céntimos with 50 euros as mixing units', () => {
		const p: MoneyProblem = { type: 'name', value: 50, options: [] };
		expect(diagnoseMoney(p, 5000)).toBe('money:units');
		expect(diagnoseMoney(p, 20)).toBe('money:value');
	});

	it('offers distinct values, the right one once', () => {
		for (let seed = 0; seed < 100; seed++) {
			const q = generateMoney(seed, { type: 'name', values: [...COINS, ...NOTES] });
			if (q.type !== 'name') throw new Error();
			expect(q.options.filter((o) => o === q.value)).toHaveLength(1);
			expect(new Set(q.options).size).toBe(3);
		}
	});
});

describe('make', () => {
	const p: MoneyProblem = { type: 'make', target: 150, tray: COINS };

	it('accepts any combination with the right total', () => {
		expect(isCorrectMoney(p, total([100, 50]))).toBe(true);
		expect(isCorrectMoney(p, total([50, 50, 50]))).toBe(true);
		expect(isCorrectMoney(p, total([100, 20, 20, 10]))).toBe(true);
		expect(isCorrectMoney(p, 160)).toBe(false);
	});

	it('says too much or too little', () => {
		expect(diagnoseMoney(p, 200)).toBe('money:too-much');
		expect(diagnoseMoney(p, 100)).toBe('money:too-little');
		expect(diagnoseMoney(p, 15000)).toBe('money:units');
	});

	it('finds an example with the fewest coins', () => {
		expect(makeExample(185, COINS)).toEqual([100, 50, 20, 10, 5]);
		expect(makeExample(4, COINS)).toEqual([2, 2]);
	});

	it('generates targets in range', () => {
		for (let seed = 0; seed < 100; seed++) {
			const q = generateMoney(seed, { type: 'make', min: 20, max: 500, step: 5, tray: COINS });
			if (q.type !== 'make') throw new Error();
			expect(q.target).toBeGreaterThanOrEqual(20);
			expect(q.target).toBeLessThanOrEqual(500);
			expect(q.target % 5).toBe(0);
			expect(total(makeExample(q.target, q.tray))).toBe(q.target);
		}
	});
});

describe('compare', () => {
	it('is right for the purse with more money; choosing more coins is counting coins', () => {
		const p: MoneyProblem = { type: 'compare', purses: [[200], [50, 20, 10]] };
		expect(isCorrectMoney(p, 200)).toBe(true);
		expect(diagnoseMoney(p, 80)).toBe('money:counted-pieces');
	});

	it('mixing units when céntimos taken for euros would win', () => {
		const p: MoneyProblem = { type: 'compare', purses: [[200], [50]] };
		expect(diagnoseMoney(p, 50)).toBe('money:units');
	});

	it('generates two purses of different value, the richer one often with fewer pieces', () => {
		let fewer = 0;
		for (let seed = 0; seed < 100; seed++) {
			const q = generateMoney(seed, { type: 'compare', pieces: COINS, count: [1, 4], max: 500 });
			if (q.type !== 'compare') throw new Error();
			const [a, b] = q.purses.map(total);
			expect(a).not.toBe(b);
			const rich = a > b ? 0 : 1;
			if (q.purses[rich].length < q.purses[1 - rich].length) fewer++;
			for (const purse of q.purses) expect(purse.length).toBeLessThanOrEqual(4);
		}
		expect(fewer).toBeGreaterThan(50);
	});
});
