import { describe, expect, it } from 'vitest';
import {
	answerOf,
	diagnoseTables,
	generateMissing,
	generateProduct,
	generateStrategy,
	generateTurn,
	isCorrectTables,
	splitOf,
	TABLES_MISTAKES,
	TABLES_X3_MISTAKES,
	valueOf,
	X3_TABLES,
	type Table,
	type TablesProblem
} from './tables';

const prod = (n: number, t: Table): TablesProblem => ({ type: 'product', n, t, ask: 'times', item: 'galleta' });

describe('tables of 3, 4 and 6 (X3)', () => {
	it('appends prefixed ids after the X2 ones', () => {
		expect(TABLES_X3_MISTAKES).toEqual(['tables:double-once']);
		for (const m of TABLES_X3_MISTAKES) expect(TABLES_MISTAKES).not.toContain(m);
	});

	it('accepts the product whatever the order', () => {
		expect(isCorrectTables(prod(7, 3), 21)).toBe(true);
		expect(isCorrectTables({ type: 'product', n: 7, t: 3, ask: 'turned', item: 'huevo' }, 21)).toBe(true);
		expect(isCorrectTables({ type: 'strategy', n: 7, t: 6, how: 'five' }, 42)).toBe(true);
	});

	describe('diagnosis, in the order added > double-once > row-off > other-table > other', () => {
		it('finds each mistake', () => {
			expect(diagnoseTables(prod(7, 4), 11)).toBe('tables:added');
			// Doubled once only: 7 × 4 → 14, 7 × 6 → 21 (n × 3, the double missing).
			expect(diagnoseTables(prod(7, 4), 14)).toBe('tables:double-once');
			expect(diagnoseTables(prod(7, 6), 21)).toBe('tables:double-once');
			// A group off, or ×5 without the extra group: 7 × 6 → 35.
			expect(diagnoseTables(prod(7, 6), 35)).toBe('tables:row-off');
			expect(diagnoseTables(prod(7, 6), 48)).toBe('tables:row-off');
			expect(diagnoseTables(prod(7, 3), 18)).toBe('tables:row-off');
			// Another table: 7 × 3 → 42 (7 × 6), 7 × 4 → 42 (7 × 6).
			expect(diagnoseTables(prod(7, 3), 42)).toBe('tables:other-table');
			expect(diagnoseTables(prod(7, 4), 42)).toBe('tables:other-table');
			expect(diagnoseTables(prod(7, 4), 30)).toBe('tables:other');
		});
		it('resolves overlaps on purpose', () => {
			// 3 × 6 → 9 is 3 + 6 and 3 × 3: added wins.
			expect(diagnoseTables(prod(3, 6), 9)).toBe('tables:added');
			// 2 × 4 → 4 is 2 × 2 and a group less: double-once wins.
			expect(diagnoseTables(prod(2, 4), 4)).toBe('tables:double-once');
			// 2 × 6 → 6 is 2 × 3 and a group less: double-once wins.
			expect(diagnoseTables(prod(2, 6), 6)).toBe('tables:double-once');
			// 4 × 3 → 16 is a group more (5 × 3 no, 4 × 4 yes) and 4 × 4: row-off wins over other-table.
			expect(diagnoseTables(prod(4, 3), 16)).toBe('tables:row-off');
		});
		it('never calls double-once in the table of 3', () => {
			for (let n = 1; n <= 10; n++) for (let a = 0; a <= 70; a++) if (a !== 3 * n) expect(diagnoseTables(prod(n, 3), a)).not.toBe('tables:double-once');
		});
	});

	it('splits a strategy picture honestly: 2 + 2, 3 + 3 or 5 + 1', () => {
		expect(splitOf({ type: 'strategy', n: 7, t: 4, how: 'double' })).toBe(2);
		expect(splitOf({ type: 'strategy', n: 7, t: 6, how: 'double' })).toBe(3);
		expect(splitOf({ type: 'strategy', n: 7, t: 6, how: 'five' })).toBe(5);
		for (let n = 1; n <= 10; n++) {
			expect(2 * (2 * n)).toBe(n * 4);
			expect(2 * (3 * n)).toBe(n * 6);
			expect(5 * n + n).toBe(n * 6);
		}
	});

	it('generates strategies for ×4 (double) and ×6 (double or five), from 2 to 8 groups', () => {
		for (let s = 0; s < 200; s++) {
			const p = generateStrategy(s, 4, 'double');
			if (p.type !== 'strategy') throw new Error();
			expect(p.t).toBe(4);
			expect(p.n).toBeGreaterThanOrEqual(2);
			expect(p.n).toBeLessThanOrEqual(8);
			expect(answerOf(p)).toBe(p.n * 4);
		}
		expect(() => generateStrategy(1, 4, 'five')).toThrow();
	});

	it('generates products, missing factors and turns of 3, 4 and 6 up to 60', () => {
		for (let s = 0; s < 300; s++) {
			for (const p of [generateProduct(s, 'times', undefined, X3_TABLES), generateMissing(s, undefined, X3_TABLES), generateTurn(s, undefined, X3_TABLES)]) {
				if (p.type === 'pattern' || p.type === 'strategy') throw new Error();
				expect(X3_TABLES).toContain(p.t);
				expect(p.n * p.t).toBeLessThanOrEqual(60);
				if (p.type === 'turn') expect(p.options.filter((o) => valueOf(o) === p.n * p.t)).toHaveLength(1);
			}
		}
	});
});
