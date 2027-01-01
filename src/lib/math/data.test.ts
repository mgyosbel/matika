import { describe, expect, it } from 'vitest';
import {
	answerOf,
	countOf,
	diagnoseData,
	generateCompare,
	generateDifference,
	generateHowMany,
	generateSortCount,
	generateTallyRead,
	generateTotal,
	isCorrectData,
	tallyGroups,
	SURVEYS,
	type DataProblem,
	type DataTable
} from './data';

const table: DataTable = {
	survey: 'fruta',
	rows: [
		{ category: 0, count: 9 },
		{ category: 1, count: 4 },
		{ category: 2, count: 6 }
	]
};

describe('tallyGroups', () => {
	it('splits a count into full groups of 5 and loose marks', () => {
		expect(tallyGroups(0)).toEqual({ fives: 0, loose: 0 });
		expect(tallyGroups(4)).toEqual({ fives: 0, loose: 4 });
		expect(tallyGroups(5)).toEqual({ fives: 1, loose: 0 });
		expect(tallyGroups(13)).toEqual({ fives: 2, loose: 3 });
	});
});

describe('answerOf', () => {
	it('answers each question from the table', () => {
		expect(answerOf({ type: 'how-many', table, row: 1 })).toBe(4);
		expect(answerOf({ type: 'most', table })).toBe(0);
		expect(answerOf({ type: 'least', table })).toBe(1);
		expect(answerOf({ type: 'difference', table, a: 0, b: 1 })).toBe(5);
		expect(answerOf({ type: 'total', table })).toBe(19);
		expect(answerOf({ type: 'tally-read', count: 12 })).toBe(12);
		expect(answerOf({ type: 'sort-count', survey: 'fruta', items: [0, 1, 0, 2, 0], target: 0 })).toBe(3);
		expect(countOf([0, 1, 0], 1)).toBe(1);
		expect(isCorrectData({ type: 'total', table }, 19)).toBe(true);
	});
});

describe('diagnoseData', () => {
	const d = (p: DataProblem, a: number) => diagnoseData(p, a);

	it('spots a group of 5 counted as 4 or 6', () => {
		expect(d({ type: 'tally-read', count: 13 }, 11)).toBe('data:miscount-five');
		expect(d({ type: 'tally-read', count: 13 }, 15)).toBe('data:miscount-five');
		expect(d({ type: 'how-many', table, row: 0 }, 8)).toBe('data:miscount-five');
	});

	it('spots counting one too many or too few', () => {
		expect(d({ type: 'tally-read', count: 3 }, 4)).toBe('data:off-by-one');
		expect(d({ type: 'sort-count', survey: 'fruta', items: [0, 0, 1], target: 0 }, 1)).toBe('data:wrong-row');
		expect(d({ type: 'sort-count', survey: 'fruta', items: [0, 0, 0, 1, 2, 2, 2, 2, 2], target: 0 }, 4)).toBe('data:off-by-one');
	});

	it('spots reading the wrong row', () => {
		expect(d({ type: 'how-many', table, row: 0 }, 6)).toBe('data:wrong-row');
	});

	it('spots most and least swapped', () => {
		expect(d({ type: 'most', table }, 1)).toBe('data:more-less-swapped');
		expect(d({ type: 'least', table }, 0)).toBe('data:more-less-swapped');
		expect(d({ type: 'most', table }, 2)).toBe('data:unknown');
	});

	it('spots total and difference confused', () => {
		expect(d({ type: 'difference', table, a: 0, b: 1 }, 13)).toBe('data:total-not-difference');
		expect(d({ type: 'difference', table, a: 0, b: 1 }, 9)).toBe('data:one-row');
		expect(d({ type: 'total', table }, 15)).toBe('data:missed-row');
		expect(d({ type: 'total', table }, 2)).toBe('data:difference-not-total');
	});
});

describe('generators', () => {
	const seeds = Array.from({ length: 200 }, (_, i) => i);

	it('make tables with distinct counts, so most, least and every row are unambiguous', () => {
		for (const s of seeds) {
			const p = generateHowMany(s, 'fruta', 4);
			const counts = p.table.rows.map((r) => r.count);
			expect(new Set(counts).size).toBe(counts.length);
			expect(new Set(p.table.rows.map((r) => r.category)).size).toBe(counts.length);
			for (const c of counts) expect(c >= 1 && c <= 15).toBe(true);
			expect(p.table.rows.length).toBeLessThanOrEqual(SURVEYS.fruta.categories.length);
		}
	});

	it('keeps differences and totals small', () => {
		for (const s of seeds) {
			const diff = generateDifference(s, 'granja');
			expect(answerOf(diff)).toBeGreaterThan(0);
			expect(answerOf(diff)).toBeLessThanOrEqual(10);
			expect(answerOf(generateTotal(s, 'tiempo', 3))).toBeLessThanOrEqual(30);
		}
	});

	it('never lets a diagnosed mistake be the correct answer', () => {
		for (const s of seeds) {
			const ps: DataProblem[] = [
				generateTallyRead(s, 20),
				generateSortCount(s, 'fruta', 3),
				generateHowMany(s, 'granja', 3),
				generateCompare(s, 'fruta', 'most'),
				generateCompare(s, 'tiempo', 'least'),
				generateDifference(s, 'fruta'),
				generateTotal(s, 'granja', 3)
			];
			for (const p of ps) expect(isCorrectData(p, answerOf(p))).toBe(true);
		}
	});

	it('mixes the items of a sorting picture and keeps every category present', () => {
		for (const s of seeds) {
			const p = generateSortCount(s, 'granja', 3);
			expect(p.items.length).toBeLessThanOrEqual(15);
			expect(new Set(p.items).size).toBe(3);
			expect(countOf(p.items, p.target)).toBeGreaterThanOrEqual(2);
		}
	});

	it('reads tallies up to the given count', () => {
		for (const s of seeds) {
			const n = generateTallyRead(s, 20).count;
			expect(n >= 3 && n <= 20).toBe(true);
		}
	});
});
