import { describe, expect, it } from 'vitest';
import {
	answerOf,
	diagnoseTables,
	generateMissing,
	generatePattern,
	generateProduct,
	generateTurn,
	inTable,
	isCorrectTables,
	TABLES,
	TABLES_MISTAKES,
	valueOf,
	type Table,
	type TablesProblem
} from './tables';

const prod = (n: number, t: Table): Extract<TablesProblem, { type: 'product' }> => ({ type: 'product', n, t, ask: 'times' as const, item: 'galleta' as const });

describe('tables maths', () => {
	it('has prefixed, distinct mistake ids', () => {
		expect(new Set(TABLES_MISTAKES).size).toBe(TABLES_MISTAKES.length);
		for (const m of TABLES_MISTAKES) expect(m.startsWith('tables:')).toBe(true);
	});

	it('knows the patterns: ×10 ends in 0, ×5 in 0 or 5, ×2 is even', () => {
		for (let k = 0; k <= 100; k++) {
			expect(inTable(10, k)).toBe(k % 10 === 0 && k <= 100);
			expect(inTable(5, k)).toBe([0, 5].includes(k % 10) && k <= 50);
			expect(inTable(2, k)).toBe(k % 2 === 0 && k <= 20);
		}
	});

	it('answers a product as n × t, and accepts it whatever the order', () => {
		expect(answerOf(prod(6, 5))).toBe(30);
		expect(isCorrectTables(prod(6, 5), 30)).toBe(true);
		expect(isCorrectTables({ ...prod(5, 5), ask: 'turned' }, 25)).toBe(true);
		expect(isCorrectTables({ ...prod(6, 5), ask: 'turned' }, 30)).toBe(true);
		expect(isCorrectTables(prod(6, 5), 25)).toBe(false);
	});

	describe('diagnosis of a product, in the order added > row-off > other-table > other', () => {
		it('finds each mistake', () => {
			// A group off either way round: 6 × 5 is 6 grupos de 5, or 5 grupos de 6 turned.
			expect(diagnoseTables(prod(6, 5), 24)).toBe('tables:row-off');
			expect(diagnoseTables(prod(6, 5), 36)).toBe('tables:row-off');
			expect(diagnoseTables(prod(3, 5), 8)).toBe('tables:added');
			expect(diagnoseTables(prod(6, 5), 25)).toBe('tables:row-off');
			expect(diagnoseTables(prod(6, 5), 35)).toBe('tables:row-off');
			expect(diagnoseTables(prod(6, 5), 12)).toBe('tables:other-table');
			expect(diagnoseTables(prod(6, 5), 60)).toBe('tables:other-table');
			expect(diagnoseTables(prod(6, 5), 31)).toBe('tables:other');
		});
		it('resolves overlaps on purpose', () => {
			// 4 × 2 → 6 is both 4 + 2 and 3 × 2: added wins.
			expect(diagnoseTables(prod(4, 2), 6)).toBe('tables:added');
			// 1 × 5 → 10 is both 2 × 5 and 1 × 10: row-off wins.
			expect(diagnoseTables(prod(1, 5), 10)).toBe('tables:row-off');
			// 2 × 10 → 10 is both 1 × 10 and 2 × 5: row-off wins.
			expect(diagnoseTables(prod(2, 10), 10)).toBe('tables:row-off');
			// 1 × 5 → 6 is both 1 + 5 and 6 × 1: added wins.
			expect(diagnoseTables(prod(1, 5), 6)).toBe('tables:added');
			// 5 × 10 → 15 is 5 + 10 and 5 × ... nothing else: added.
			expect(diagnoseTables(prod(5, 10), 15)).toBe('tables:added');
		});
	});

	describe('missing factor', () => {
		const p: TablesProblem = { type: 'missing', n: 6, t: 5 };
		it('answers the number of groups', () => {
			expect(answerOf(p)).toBe(6);
			expect(isCorrectTables(p, 6)).toBe(true);
		});
		it('diagnoses copied > missing-off > other', () => {
			expect(diagnoseTables(p, 30)).toBe('tables:missing-copied');
			expect(diagnoseTables(p, 7)).toBe('tables:missing-off');
			expect(diagnoseTables(p, 3)).toBe('tables:other');
			// _ × 5 = 30 → 5 copies the 5 and is also 6 − 1: copied wins.
			expect(diagnoseTables(p, 5)).toBe('tables:missing-copied');
			// _ × 2 = 2 → 2 copies the table and the product.
			expect(diagnoseTables({ type: 'missing', n: 1, t: 2 }, 2)).toBe('tables:missing-copied');
		});
		it('only misses the groups, so the answer is unique', () => {
			for (let s = 0; s < 200; s++) {
				const m = generateMissing(s);
				if (m.type !== 'missing') throw new Error();
				expect(TABLES).toContain(m.t);
				expect(m.n).toBeGreaterThanOrEqual(2);
				expect(m.n).toBeLessThanOrEqual(10);
				expect(m.n).not.toBe(m.t);
			}
		});
	});

	it('generates products of the 2, 5 and 10 from ×1 to ×10, never ×0', () => {
		const seen = new Set<number>();
		for (let s = 0; s < 300; s++) {
			const p = generateProduct(s, 'times');
			if (p.type !== 'product') throw new Error();
			expect(TABLES).toContain(p.t);
			expect(p.n).toBeGreaterThanOrEqual(1);
			expect(p.n).toBeLessThanOrEqual(10);
			expect(p.n * p.t).toBeLessThanOrEqual(100);
			seen.add(p.t);
		}
		expect(seen).toEqual(new Set(TABLES));
	});

	it('offers exactly one number of the table in a pattern question', () => {
		for (let s = 0; s < 300; s++) {
			const p = generatePattern(s);
			if (p.type !== 'pattern') throw new Error();
			expect(p.options.filter((o) => inTable(p.t, o))).toHaveLength(1);
			expect(new Set(p.options).size).toBe(p.options.length);
			p.options.forEach((o, i) => expect(isCorrectTables(p, i)).toBe(inTable(p.t, o)));
			for (let i = 0; i < p.options.length; i++) if (!isCorrectTables(p, i)) expect(diagnoseTables(p, i)).toBe('tables:not-in-table');
		}
	});

	it('offers exactly one turned product, and no wrong option gives the same total', () => {
		for (let s = 0; s < 300; s++) {
			const p = generateTurn(s);
			if (p.type !== 'turn') throw new Error();
			const product = p.n * p.t;
			const right = p.options.filter((o) => valueOf(o) === product);
			expect(right).toHaveLength(1);
			expect(right[0]).toEqual({ op: '×', a: p.t, b: p.n });
			p.options.forEach((o, i) => expect(isCorrectTables(p, i)).toBe(valueOf(o) === product));
			for (let i = 0; i < p.options.length; i++)
				if (!isCorrectTables(p, i)) expect(['tables:added', 'tables:row-off']).toContain(diagnoseTables(p, i));
		}
	});
});
