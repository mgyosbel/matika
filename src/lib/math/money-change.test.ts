import { describe, expect, it } from 'vitest';
import {
	changeOf,
	countUp,
	diagnoseMoney,
	fewestPieces,
	fitsColumn,
	generateMoney,
	isCorrectMoney,
	PIECES,
	pickOptions,
	rightAnswer,
	total,
	type MoneyProblem,
	type MoneySpec
} from './money';
import { rng } from './random';

/** Biggest first, as many of each as fit: only right for a canonical set of pieces. */
function greedy(amount: number, pieces: readonly number[]): number[] {
	const out: number[] = [];
	for (const v of [...pieces].sort((a, b) => b - a))
		while (amount >= v) {
			out.push(v);
			amount -= v;
		}
	return out;
}

describe('changeOf', () => {
	it('is the amount paid minus the price, in céntimos', () => {
		expect(changeOf(340, 500)).toBe(160);
		expect(changeOf(2300, 5000)).toBe(2700);
		expect(changeOf(85, 100)).toBe(15);
	});
});

describe('fewestPieces', () => {
	it('finds the fewest coins and notes by search, biggest first', () => {
		expect(fewestPieces(340)).toEqual([200, 100, 20, 20]);
		expect(fewestPieces(160)).toEqual([100, 50, 10]);
		expect(fewestPieces(4985)).toEqual([2000, 2000, 500, 200, 200, 50, 20, 10, 5]);
		expect(fewestPieces(0)).toEqual([]);
	});

	it('beats greedy when the pieces are not canonical', () => {
		expect(greedy(6, [1, 3, 4])).toHaveLength(3);
		expect(fewestPieces(6, [1, 3, 4])).toEqual([3, 3]);
	});

	it('agrees with greedy for every amount up to 50 € with euro coins and notes', () => {
		for (let c = 1; c <= 5000; c++) expect(fewestPieces(c)!.length, `${c}`).toBe(greedy(c, PIECES).length);
	});

	it('uses only the pieces given, and returns null when they cannot make the amount', () => {
		expect(fewestPieces(30, [20, 50])).toBeNull();
		expect(fewestPieces(60, [20, 50])).toEqual([20, 20, 20]);
	});
});

describe('countUp', () => {
	it('counts up from the price to round amounts, then to what was paid', () => {
		expect(countUp(340, 500)).toEqual([
			{ coin: 10, to: 350 },
			{ coin: 50, to: 400 },
			{ coin: 100, to: 500 }
		]);
		expect(countUp(345, 1000).map((s) => s.to)).toEqual([350, 400, 500, 1000]);
		expect(countUp(1250, 2000).map((s) => s.coin)).toEqual([50, 200, 500]);
		expect(countUp(85, 100).map((s) => s.coin)).toEqual([5, 10]);
	});

	it('lands exactly on what was paid, with coins and notes that add up to the change', () => {
		for (let price = 5; price < 5000; price += 5)
			for (const paid of [100, 200, 500, 1000, 2000, 5000].filter((p) => p > price)) {
				const steps = countUp(price, paid);
				expect(steps.at(-1)!.to).toBe(paid);
				expect(total(steps.map((s) => s.coin))).toBe(paid - price);
				let at = price;
				for (const s of steps) {
					expect(PIECES).toContain(s.coin);
					expect(s.to).toBe(at + s.coin);
					at = s.to;
				}
			}
	});

	it('is empty when the price is paid exactly', () => {
		expect(countUp(500, 500)).toEqual([]);
	});
});

describe('fitsColumn', () => {
	it('allows Regroupings but never borrowing from a zero (that is S7b)', () => {
		expect(fitsColumn(50, 23)).toBe(true);
		expect(fitsColumn(875, 340)).toBe(true);
		expect(fitsColumn(850, 375)).toBe(true);
		expect(fitsColumn(1000, 345)).toBe(false);
		expect(fitsColumn(405, 160)).toBe(true);
		expect(fitsColumn(405, 168)).toBe(false);
		expect(fitsColumn(432, 178)).toBe(true);
		expect(fitsColumn(300, 400)).toBe(false);
	});
});

describe('pickOptions', () => {
	it('copes with a single distinct wrong value', () => {
		const o = pickOptions(rng(1), 50, [20, 20, 50, -5]);
		expect([...o].sort((a, b) => a - b)).toEqual([20, 50]);
	});

	it('never offers the right value twice nor a wrong value that is right', () => {
		for (let s = 0; s < 50; s++) {
			const o = pickOptions(rng(s), 100, [100, 90, 110, 90, 200, 0]);
			expect(o).toHaveLength(3);
			expect(new Set(o).size).toBe(3);
			expect(o.filter((v) => v === 100)).toHaveLength(1);
			expect(o).not.toContain(0);
		}
	});
});

describe('handful', () => {
	it('throws instead of going over the limit', () => {
		expect(() => generateMoney(1, { type: 'count', pieces: [200], count: [5, 5], max: 100 })).toThrow();
	});
});

const TRAY = [5, 10, 20, 50, 100, 200, 500, 1000] as const;

describe('paying', () => {
	const p: MoneyProblem = { type: 'pay', price: 340, tray: TRAY };
	const fewest: MoneyProblem = { ...p, fewest: true };

	it('accepts any exact payment', () => {
		for (const coins of [
			[200, 100, 20, 20],
			[100, 100, 100, 20, 20],
			[50, 50, 50, 50, 50, 50, 20, 10, 10]
		])
			expect(isCorrectMoney(p, coins)).toBe(true);
	});

	it('asks for the fewest pieces only when told to', () => {
		expect(isCorrectMoney(fewest, [200, 100, 20, 20])).toBe(true);
		expect(isCorrectMoney(fewest, [20, 200, 20, 100])).toBe(true);
		expect(isCorrectMoney(fewest, [100, 100, 100, 20, 20])).toBe(false);
		expect(diagnoseMoney(fewest, [100, 100, 100, 20, 20])).toBe('money:not-fewest');
	});

	it('tells paying less, forgetting the céntimos and paying too much apart', () => {
		expect(diagnoseMoney(p, [200, 100])).toBe('money:forgot-cents');
		expect(diagnoseMoney(p, [200, 100, 20])).toBe('money:paid-less');
		expect(diagnoseMoney(p, [200, 200])).toBe('money:too-much');
		expect(diagnoseMoney(fewest, [200, 200])).toBe('money:too-much');
		expect(diagnoseMoney(p, [])).toBe('money:paid-less');
	});

	it('the right total is the price', () => {
		expect(rightAnswer(p)).toBe(340);
	});
});

describe('is there enough?', () => {
	const yes: MoneyProblem = { type: 'enough', price: 340, purse: [200, 100, 50] };
	const no: MoneyProblem = { type: 'enough', price: 340, purse: [200, 100, 20] };
	const exact: MoneyProblem = { type: 'enough', price: 340, purse: [200, 100, 20, 20] };

	it('answers 1 for yes and 0 for no; exactly the price is enough', () => {
		expect(rightAnswer(yes)).toBe(1);
		expect(rightAnswer(no)).toBe(0);
		expect(rightAnswer(exact)).toBe(1);
	});

	it('saying yes when the money is short is paying less than the price', () => {
		expect(diagnoseMoney(no, 1)).toBe('money:paid-less');
		expect(diagnoseMoney(yes, 0)).toBe('money:miscount');
	});
});

describe('counting up the change with coins', () => {
	const p: MoneyProblem = { type: 'count-up', price: 340, paid: 500, tray: TRAY };

	it('accepts any coins that make the change', () => {
		expect(isCorrectMoney(p, [10, 50, 100])).toBe(true);
		expect(isCorrectMoney(p, [100, 50, 10])).toBe(true);
		expect(isCorrectMoney(p, [50, 50, 50, 10])).toBe(true);
	});

	it('diagnoses with a fixed precedence: forgot céntimos, wrong amount, one coin short, too much, too little', () => {
		// 3,40 € is the price, not the change (it is also more than the change).
		expect(diagnoseMoney(p, [200, 100, 20, 20])).toBe('money:wrong-amount');
		// 5 € − 3 € = 2 €: the céntimos were dropped (also too much).
		expect(diagnoseMoney(p, [200])).toBe('money:forgot-cents');
		// 1 € 60 − 60 céntimos = 1 €: the céntimos were dropped, and 60 céntimos is not one coin.
		expect(diagnoseMoney(p, [100])).toBe('money:forgot-cents');
		// Stopped at 4,90 €: one 10-céntimo coin short.
		expect(diagnoseMoney(p, [50, 100])).toBe('money:one-short');
		expect(diagnoseMoney(p, [10, 50])).toBe('money:one-short');
		expect(diagnoseMoney(p, [100, 50, 20])).toBe('money:too-much');
		expect(diagnoseMoney(p, [10, 10])).toBe('money:too-little');
		expect(diagnoseMoney(p, [])).toBe('money:too-little');
	});

	it('forgetting the céntimos wins over one coin short when both fit', () => {
		const q: MoneyProblem = { type: 'count-up', price: 350, paid: 500, tray: TRAY };
		expect(diagnoseMoney(q, [100])).toBe('money:forgot-cents');
		expect(diagnoseMoney(q, [100, 20, 20])).toBe('money:one-short');
	});
});

describe('change as a subtraction', () => {
	const p: MoneyProblem = { type: 'change', price: 340, paid: 875, options: [535, 500, 340], method: 'column' };

	it('is right only for paid minus price', () => {
		expect(rightAnswer(p)).toBe(535);
		expect(isCorrectMoney(p, 535)).toBe(true);
		expect(isCorrectMoney(p, 500)).toBe(false);
	});

	it('diagnoses with a fixed precedence: forgot céntimos, wrong amount, then a slip', () => {
		expect(diagnoseMoney(p, 500)).toBe('money:forgot-cents');
		expect(diagnoseMoney(p, 340)).toBe('money:wrong-amount');
		expect(diagnoseMoney(p, 875)).toBe('money:wrong-amount');
		expect(diagnoseMoney(p, 1215)).toBe('money:wrong-amount');
		expect(diagnoseMoney(p, 545)).toBe('money:miscount');
		const note: MoneyProblem = { type: 'change', price: 340, paid: 1000, options: [660, 160, 700], method: 'story' };
		// Paid with 5 € instead of 10 €.
		expect(diagnoseMoney(note, 160)).toBe('money:wrong-amount');
		// 10 € − 3 € = 7 €.
		expect(diagnoseMoney(note, 700)).toBe('money:forgot-cents');
		// 6 €: just the céntimos dropped.
		expect(diagnoseMoney(note, 600)).toBe('money:forgot-cents');
	});
});

describe('generateMoney for M7', () => {
	const specs: MoneySpec[] = [
		{ type: 'enough', pieces: [10, 20, 50, 100, 200, 500], count: [2, 5], max: 2000 },
		{ type: 'pay', min: 105, max: 2000, step: 5, tray: TRAY },
		{ type: 'pay', min: 105, max: 2000, step: 5, tray: TRAY, fewest: true },
		{ type: 'count-up', min: 5, max: 1995, step: 5, tray: TRAY },
		{ type: 'change', method: 'column', cents: false },
		{ type: 'change', method: 'column', cents: true },
		{ type: 'change', method: 'story' }
	];

	it('keeps prices and payments within 50 €, céntimos in multiples of 5, and every answer reachable', () => {
		for (const spec of specs)
			for (let s = 0; s < 300; s++) {
				const p = generateMoney(s, spec);
				if (p.type === 'enough') {
					expect(p.price).toBeLessThanOrEqual(5000);
					expect(total(p.purse)).toBeLessThanOrEqual(5000);
					expect(p.price % 5).toBe(0);
				}
				if (p.type === 'pay') {
					expect(p.price % 5).toBe(0);
					expect(fewestPieces(p.price, p.tray)).not.toBeNull();
					if (p.fewest) expect(fewestPieces(p.price, p.tray)!.length).toBe(fewestPieces(p.price)!.length);
				}
				if (p.type === 'count-up' || p.type === 'change') {
					expect(p.paid).toBeLessThanOrEqual(5000);
					expect(p.paid).toBeGreaterThan(p.price);
					expect(p.price % 5).toBe(0);
				}
				if (p.type === 'count-up') for (const st of countUp(p.price, p.paid)) expect(p.tray).toContain(st.coin);
				if (p.type === 'change') {
					expect(p.options).toContain(changeOf(p.price, p.paid));
					expect(new Set(p.options).size).toBe(p.options.length);
					expect(p.options.length).toBeGreaterThanOrEqual(2);
					for (const o of p.options) expect(o).toBeGreaterThan(0);
					if (p.method === 'column') {
						expect(fitsColumn(p.paid, p.price)).toBe(true);
						expect(p.price % 100 === 0 && p.paid % 100 === 0).toBe('cents' in spec && !spec.cents);
						// With céntimos, the change has céntimos too, so forgetting them is a real mistake.
						if ('cents' in spec && spec.cents) expect(changeOf(p.price, p.paid) % 100).not.toBe(0);
					} else expect(p.story).toBeDefined();
				}
			}
	});

	it('mixes enough and not enough', () => {
		const answers = new Set(Array.from({ length: 40 }, (_, s) => rightAnswer(generateMoney(s, specs[0]))));
		expect(answers).toEqual(new Set([0, 1]));
	});
});
