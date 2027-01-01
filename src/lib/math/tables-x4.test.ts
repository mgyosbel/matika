import { describe, expect, it } from 'vitest';
import {
	answerOf,
	diagnoseTables,
	generateMissing,
	generatePattern,
	generateProduct,
	generateStrategy,
	generateTurn,
	inTable,
	isCorrectTables,
	splitOf,
	startOf,
	TABLES_MISTAKES,
	TABLES_X3_MISTAKES,
	TABLES_X4_MISTAKES,
	valueOf,
	X4_TABLES,
	type Table,
	type TablesProblem
} from './tables';

const prod = (n: number, t: Table): TablesProblem => ({ type: 'product', n, t, ask: 'times', item: 'galleta' });
const digitSum = (k: number) =>
	String(k)
		.split('')
		.reduce((s, d) => s + Number(d), 0);

describe('tables of 7, 8 and 9 (X4)', () => {
	it('appends prefixed ids after the X2 and X3 ones', () => {
		expect(TABLES_X4_MISTAKES).toEqual(['tables:minus-one']);
		for (const m of TABLES_X4_MISTAKES) expect([...TABLES_MISTAKES, ...TABLES_X3_MISTAKES]).not.toContain(m);
	});

	it('accepts the product whatever the order', () => {
		expect(isCorrectTables(prod(3, 8), 24)).toBe(true);
		expect(isCorrectTables({ type: 'product', n: 3, t: 8, ask: 'known', item: 'huevo' }, 24)).toBe(true);
		expect(isCorrectTables({ type: 'product', n: 7, t: 9, ask: 'turned', item: 'huevo' }, 63)).toBe(true);
		expect(isCorrectTables({ type: 'strategy', n: 7, t: 9, how: 'ten' }, 63)).toBe(true);
	});

	describe('diagnosis, in the order added > minus-one > double-once > row-off > other-table > other', () => {
		it('finds each mistake', () => {
			expect(diagnoseTables(prod(7, 9), 16)).toBe('tables:added');
			// ×10 − 1 instead of − one group: 7 × 9 → 69.
			expect(diagnoseTables(prod(7, 9), 69)).toBe('tables:minus-one');
			expect(diagnoseTables({ type: 'strategy', n: 7, t: 9, how: 'ten' }, 69)).toBe('tables:minus-one');
			// Doubled one time too few: 7 × 8 → 28 (7 × 4).
			expect(diagnoseTables(prod(7, 8), 28)).toBe('tables:double-once');
			expect(diagnoseTables(prod(7, 8), 48)).toBe('tables:row-off');
			expect(diagnoseTables(prod(7, 9), 70)).toBe('tables:row-off');
			// A neighbouring table: 7 × 8 → 49 (7 × 7) is also a group less; 6 × 8 → 54 (6 × 9).
			expect(diagnoseTables(prod(6, 8), 54)).toBe('tables:row-off');
			expect(diagnoseTables(prod(4, 7), 36)).toBe('tables:other-table');
			// ×7 as ×5 only, the ×2 part forgotten: 7 × 7 → 35.
			expect(diagnoseTables(prod(7, 7), 35)).toBe('tables:other-table');
			expect(diagnoseTables(prod(7, 7), 50)).toBe('tables:other');
		});
		it('resolves overlaps on purpose', () => {
			// 10 × 9 → 99 is 100 − 1 and a group more: minus-one wins.
			expect(diagnoseTables(prod(10, 9), 99)).toBe('tables:minus-one');
			// 2 × 8 → 8 is 2 × 4, a group less and 1 × 8: double-once wins.
			expect(diagnoseTables(prod(2, 8), 8)).toBe('tables:double-once');
			// 4 × 8 → 16 is 4 × 4 and 4 × 2: double-once wins over other-table.
			expect(diagnoseTables(prod(4, 8), 16)).toBe('tables:double-once');
		});
		it('calls minus-one only for ×9, and double-once among X4 only for ×8', () => {
			for (let n = 1; n <= 10; n++)
				for (let a = 0; a <= 100; a++) {
					for (const t of [7, 8] as const) if (a !== n * t) expect(diagnoseTables(prod(n, t), a)).not.toBe('tables:minus-one');
					for (const t of [7, 9] as const) if (a !== n * t) expect(diagnoseTables(prod(n, t), a)).not.toBe('tables:double-once');
				}
		});
	});

	it('keeps X3 diagnosis: a ×4 answer of 39 is not minus-one', () => {
		expect(diagnoseTables(prod(4, 4), 39)).toBe('tables:other');
	});

	it('works out each strategy honestly', () => {
		for (let n = 1; n <= 10; n++) {
			const eight: TablesProblem = { type: 'strategy', n, t: 8, how: 'double' };
			const nine: TablesProblem = { type: 'strategy', n, t: 9, how: 'ten' };
			const seven: TablesProblem = { type: 'strategy', n, t: 7, how: 'five' };
			if (eight.type !== 'strategy' || nine.type !== 'strategy' || seven.type !== 'strategy') throw new Error();
			// ×8: three doublings; the picture splits 4 + 4, the last double.
			expect(2 * 2 * 2 * n).toBe(answerOf(eight));
			expect(splitOf(eight)).toBe(4);
			expect(2 * startOf(eight)).toBe(answerOf(eight));
			// ×9: n × 10 less one group of n.
			expect(splitOf(nine)).toBe(9);
			expect(startOf(nine) - n).toBe(answerOf(nine));
			// ×7: ×5 and ×2.
			expect(splitOf(seven)).toBe(5);
			expect(startOf(seven) + 2 * n).toBe(answerOf(seven));
		}
		expect(() => generateStrategy(1, 8, 'five')).toThrow();
		expect(() => generateStrategy(1, 4, 'ten')).toThrow();
	});

	it('knows the ×9 pattern: from 1 × 9 to 10 × 9 the digits add up to 9, and no other number up to 90 does', () => {
		for (let k = 1; k <= 90; k++) expect(inTable(9, k)).toBe(digitSum(k) === 9);
		for (let s = 0; s < 200; s++) {
			const p = generatePattern(s, 9);
			if (p.type !== 'pattern') throw new Error();
			expect(p.options.filter((o) => inTable(9, o))).toHaveLength(1);
			for (const o of p.options) expect(o).toBeLessThanOrEqual(90);
		}
	});

	it('asks known facts turned: n from 2 to 6', () => {
		for (let s = 0; s < 200; s++) {
			const p = generateProduct(s, 'known', undefined, X4_TABLES);
			if (p.type !== 'product') throw new Error();
			expect(p.n).toBeGreaterThanOrEqual(2);
			expect(p.n).toBeLessThanOrEqual(6);
		}
	});

	it('generates products, missing factors, turns and strategies of 7, 8 and 9 up to 90', () => {
		for (let s = 0; s < 300; s++) {
			const ps = [
				generateProduct(s, 'times', undefined, X4_TABLES),
				generateMissing(s, undefined, X4_TABLES),
				generateTurn(s, undefined, X4_TABLES),
				generateStrategy(s, 8, 'double'),
				generateStrategy(s, 9, 'ten'),
				generateStrategy(s, 7, 'five')
			];
			for (const p of ps) {
				if (p.type === 'pattern') throw new Error();
				expect(X4_TABLES).toContain(p.t);
				expect(p.n * p.t).toBeLessThanOrEqual(90);
				if (p.type === 'turn') expect(p.options.filter((o) => valueOf(o) === p.n * p.t)).toHaveLength(1);
			}
		}
	});
});
