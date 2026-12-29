import { describe, expect, it } from 'vitest';
import {
	buildDuplicateList,
	checkPairList,
	COMBINATION_MISTAKES,
	countCombinations,
	diagnoseCombinations,
	enumerateByRow,
	enumeratePairs,
	generateCombinations,
	isCorrectCombinations,
	itemsOf,
	MAX_TOTAL,
	SCENARIOS,
	type CombinationsProblem
} from './combinations';

describe('enumeration', () => {
	it('enumerates all ordered pairs for 2 camisetas and 3 pantalones', () => {
		const [first, second] = [itemsOf('ropa', 'first', 2), itemsOf('ropa', 'second', 3)];
		const pairs = enumeratePairs(first, second);
		expect(pairs).toHaveLength(6);
		expect(new Set(pairs.map(([a, b]) => `${a}|${b}`)).size).toBe(6);
		expect(countCombinations(first, second)).toBe(6);
	});

	it('treats bottom and top ice-cream scoops as distinct ordered roles (repetition allowed)', () => {
		const [bottom, top] = [itemsOf('helado', 'first', 2), itemsOf('helado', 'second', 2)];
		const pairs = enumeratePairs(bottom, top);
		expect(pairs).toEqual([
			['fresa', 'fresa'],
			['fresa', 'chocolate'],
			['chocolate', 'fresa'],
			['chocolate', 'chocolate']
		]);
		expect(countCombinations(bottom, top)).toBe(4);
	});

	it('groups enumerated pairs by row matching X1 equal groups', () => {
		const [first, second] = [itemsOf('menu', 'first', 3), itemsOf('menu', 'second', 2)];
		const rows = enumerateByRow(first, second);
		expect(rows).toHaveLength(3);
		for (const row of rows) expect(row).toHaveLength(2);
		expect(rows.flat()).toEqual(enumeratePairs(first, second));
	});

	it('keeps every generated total within MAX_TOTAL (24)', () => {
		for (const id of Object.keys(SCENARIOS) as (keyof typeof SCENARIOS)[]) {
			const s = SCENARIOS[id];
			const total = countCombinations(s.first, s.second);
			expect(total).toBeLessThanOrEqual(MAX_TOTAL);
		}
	});
});

describe('checkPairList', () => {
	const first = itemsOf('ropa', 'first', 2);
	const second = itemsOf('ropa', 'second', 3);
	const all = enumeratePairs(first, second);

	it('marks a complete unique list as complete', () => {
		const res = checkPairList(all, first, second);
		expect(res.isComplete).toBe(true);
		expect(res.missing).toEqual([]);
		expect(res.duplicates).toEqual([]);
	});

	it('detects missing pairs', () => {
		const res = checkPairList(all.slice(0, 5), first, second);
		expect(res.isComplete).toBe(false);
		expect(res.missing).toHaveLength(1);
		expect(res.duplicates).toEqual([]);
	});

	it('detects duplicate pairs', () => {
		const res = checkPairList([...all, all[0]], first, second);
		expect(res.isComplete).toBe(false);
		expect(res.missing).toEqual([]);
		expect(res.duplicates).toEqual([all[0]]);
	});

	it('treats flipped ice-cream scoops as distinct, not duplicates', () => {
		const b = itemsOf('helado', 'first', 2);
		const t = itemsOf('helado', 'second', 2);
		const res = checkPairList(
			[
				['fresa', 'chocolate'],
				['chocolate', 'fresa']
			],
			b,
			t
		);
		expect(res.duplicates).toEqual([]);
		expect(res.missing).toHaveLength(2);
	});
});

describe('buildDuplicateList', () => {
	it('produces all distinct pairs plus exactly one duplicate pair', () => {
		const first = itemsOf('ropa', 'first', 2);
		const second = itemsOf('ropa', 'second', 3);
		const shown = buildDuplicateList(first, second, 1, 7);
		expect(shown.list).toHaveLength(7);
		const check = checkPairList(shown.list, first, second);
		expect(check.missing).toEqual([]);
		expect(check.duplicates).toHaveLength(1);
		expect(check.duplicates[0]).toEqual(shown.duplicate);
	});
});

describe('diagnoseCombinations', () => {
	const treeProblem: CombinationsProblem = { type: 'tree', scenario: 'ropa', a: 2, b: 3 };
	const tableProblem: CombinationsProblem = { type: 'table', scenario: 'menu', a: 3, b: 4 };
	const multiplyProblem: CombinationsProblem = { type: 'multiply', scenario: 'ropa', a: 2, b: 3 };
	const listProblem: CombinationsProblem = {
		type: 'count-list',
		scenario: 'ropa',
		a: 2,
		b: 3,
		dupIndex: 0,
		seed: 3
	};
	const buildProblem: CombinationsProblem = { type: 'build', scenario: 'ropa', a: 2, b: 3 };

	it('diagnoses adding instead of multiplying (2 + 3 = 5, 3 + 4 = 7)', () => {
		expect(diagnoseCombinations(multiplyProblem, 5)).toBe('combinations:added-instead');
		expect(diagnoseCombinations(tableProblem, 7)).toBe('combinations:added-instead');
	});

	it('diagnoses counting only one branch of the tree', () => {
		expect(diagnoseCombinations(treeProblem, 3)).toBe('combinations:one-branch');
		expect(diagnoseCombinations(treeProblem, 2)).toBe('combinations:one-branch');
	});

	it('diagnoses missed pair on an incomplete list or one short', () => {
		expect(diagnoseCombinations(buildProblem, 4, { built: [['roja', 'corto']], pickA: null })).toBe('combinations:missed-pair');
		expect(diagnoseCombinations(tableProblem, 11)).toBe('combinations:missed-pair');
	});

	it('diagnoses duplicate pair in count-list and build', () => {
		expect(diagnoseCombinations(listProblem, 7)).toBe('combinations:duplicate-pair');
		const all = enumeratePairs(itemsOf('ropa', 'first', 2), itemsOf('ropa', 'second', 3));
		expect(diagnoseCombinations(buildProblem, 7, { built: [...all, all[0]], pickA: null })).toBe('combinations:duplicate-pair');
	});

	it('uses wrong-count for far-off wrong answers so hints stay truthful', () => {
		expect(diagnoseCombinations(multiplyProblem, 20)).toBe('combinations:wrong-count');
	});

	it('only emits registered mistake ids', () => {
		const valid = new Set<string>(COMBINATION_MISTAKES);
		for (let ans = 0; ans <= 30; ans++) {
			for (const p of [treeProblem, tableProblem, multiplyProblem, listProblem]) {
				if (!isCorrectCombinations(p, ans)) expect(valid.has(diagnoseCombinations(p, ans))).toBe(true);
			}
		}
	});
});

describe('generateCombinations', () => {
	it('generates valid problems with totals ≤ 24 deterministically', () => {
		const p1 = generateCombinations(42, 'table');
		const p2 = generateCombinations(42, 'table');
		expect(p1).toEqual(p2);
		expect(countCombinations(itemsOf(p1.scenario, 'first', p1.a), itemsOf(p1.scenario, 'second', p1.b))).toBeLessThanOrEqual(MAX_TOTAL);
	});
});
