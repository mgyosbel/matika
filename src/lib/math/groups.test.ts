import { describe, expect, it } from 'vitest';
import {
	answerOf,
	countText,
	diagnoseGroups,
	EQUAL,
	expressionOptions,
	exprText,
	generateEqual,
	generateExpression,
	generateTotal,
	groupsOf,
	GROUPS_MISTAKES,
	ITEMS,
	MAX_PRODUCT,
	NOT_EQUAL,
	type GroupsProblem
} from './groups';

const total = (groups: number, size: number, ask: 'count' | 'times' = 'times'): GroupsProblem => ({
	type: 'total',
	groups,
	size,
	item: 'galleta',
	ask
});

describe('countText', () => {
	it('agrees in number and gender', () => {
		expect(countText(1, 'galleta')).toBe('1 galleta');
		expect(countText(3, 'galleta')).toBe('3 galletas');
		expect(countText(4, 'lapiz')).toBe('4 lápices');
		expect(groupsOf(1, 3, 'galleta')).toBe('1 plato con 3 galletas');
		expect(groupsOf(4, 1, 'huevo')).toBe('4 cajas con 1 huevo en cada una');
		expect(groupsOf(4, 3, 'galleta')).toBe('4 platos con 3 galletas en cada uno');
	});
});

describe('answers', () => {
	it('asks the product for a total, so 4 × 3 and 3 × 4 are both 12', () => {
		expect(answerOf(total(4, 3))).toBe(12);
		expect(answerOf(total(3, 4))).toBe(12);
	});

	it('says groups are equal only when every group is the same size', () => {
		expect(answerOf({ type: 'equal', sizes: [3, 3, 3], item: 'galleta' })).toBe(EQUAL);
		expect(answerOf({ type: 'equal', sizes: [3, 5, 3], item: 'galleta' })).toBe(NOT_EQUAL);
	});

	it('reads × as groups of: 4 × 3 is 4 grupos de 3', () => {
		expect(exprText({ op: '×', a: 4, b: 3 })).toBe('4 × 3');
	});
});

describe('diagnoseGroups', () => {
	it('spots adding the group count and size, counting groups, a group too many and a miscount', () => {
		const p = total(4, 3);
		expect(diagnoseGroups(p, 7)).toBe('groups:added');
		expect(diagnoseGroups(p, 4)).toBe('groups:counted-groups');
		expect(diagnoseGroups(p, 15)).toBe('groups:group-off');
		expect(diagnoseGroups(p, 9)).toBe('groups:group-off');
		expect(diagnoseGroups(p, 11)).toBe('groups:miscount');
		expect(diagnoseGroups(p, 3)).toBe('groups:counted-one-group');
		expect(diagnoseGroups(p, 30)).toBe('groups:other');
		for (const m of [
			'groups:added',
			'groups:counted-groups',
			'groups:counted-one-group',
			'groups:group-off',
			'groups:size-off',
			'groups:miscount',
			'groups:other'
		])
			expect(GROUPS_MISTAKES).toContain(m);
	});

	it('settles answers that fit two patterns by a fixed order: added, counted groups, one group, group off, miscount', () => {
		expect(diagnoseGroups(total(3, 3), 6)).toBe('groups:added');
		expect(diagnoseGroups(total(4, 2), 6)).toBe('groups:added');
		expect(diagnoseGroups(total(3, 3), 3)).toBe('groups:counted-groups');
		expect(diagnoseGroups(total(5, 2), 8)).toBe('groups:group-off');
		expect(diagnoseGroups(total(5, 2), 12)).toBe('groups:group-off');
	});

	it('tells equal from unequal mistakes apart', () => {
		expect(diagnoseGroups({ type: 'equal', sizes: [2, 5, 2], item: 'huevo' }, EQUAL)).toBe('groups:unequal-as-equal');
		expect(diagnoseGroups({ type: 'equal', sizes: [4, 4], item: 'huevo' }, NOT_EQUAL)).toBe('groups:equal-as-unequal');
	});

	it('spots picking the sum among expressions', () => {
		const p = generateExpression(5);
		if (p.type !== 'expression') throw new Error();
		const plus = p.options.findIndex((o) => o.op === '+');
		expect(diagnoseGroups(p, plus)).toBe('groups:added');
		const q: GroupsProblem = {
			type: 'expression',
			groups: 3,
			size: 4,
			item: 'galleta',
			options: [
				{ op: '×', a: 3, b: 4 },
				{ op: '×', a: 4, b: 4 },
				{ op: '×', a: 3, b: 5 }
			]
		};
		expect(diagnoseGroups(q, 1)).toBe('groups:group-off');
		expect(diagnoseGroups(q, 2)).toBe('groups:size-off');
	});
});

describe('generators', () => {
	it('keep at most 5 groups of at most 10, products at most 50, never a single group', () => {
		for (let s = 0; s < 300; s++)
			for (const p of [generateTotal(s, 'times'), generateTotal(s, 'array'), generateExpression(s)]) {
				if (p.type === 'equal') continue;
				expect(p.groups).toBeGreaterThanOrEqual(2);
				expect(p.groups).toBeLessThanOrEqual(5);
				expect(p.size).toBeGreaterThanOrEqual(2);
				expect(p.size).toBeLessThanOrEqual(10);
				expect(p.groups * p.size).toBeLessThanOrEqual(MAX_PRODUCT);
			}
	});

	it('only offers clearly unequal groups: one group differs from the others by 2 or more', () => {
		for (let s = 0; s < 300; s++)
			for (const eq of [true, false]) {
				const p = generateEqual(s, eq);
				if (p.type !== 'equal') throw new Error();
				const min = Math.min(...p.sizes);
				const max = Math.max(...p.sizes);
				if (eq) expect(max).toBe(min);
				else {
					expect(max - min).toBeGreaterThanOrEqual(2);
					const odd = p.sizes.filter((n) => p.sizes.filter((m) => m === n).length === 1);
					expect(odd).toHaveLength(1);
				}
				expect(max).toBeLessThanOrEqual(8);
				expect(min).toBeGreaterThanOrEqual(1);
			}
	});

	it('never offers a wrong expression with the right value, nor the turned product', () => {
		for (let s = 0; s < 300; s++) {
			const p = generateExpression(s);
			if (p.type !== 'expression') throw new Error();
			const value = (o: { op: string; a: number; b: number }) => (o.op === '×' ? o.a * o.b : o.a + o.b);
			const right = p.options.filter((o) => value(o) === p.groups * p.size);
			expect(right).toEqual([{ op: '×', a: p.groups, b: p.size }]);
			expect(p.options[answerOf(p)]).toEqual({ op: '×', a: p.groups, b: p.size });
			expect(new Set(p.options.map(exprText)).size).toBe(p.options.length);
			expect(expressionOptions(p.groups, p.size, s)).toEqual(p.options);
		}
	});

	it('names an item every problem can draw', () => {
		for (let s = 0; s < 50; s++) expect(ITEMS[generateTotal(s, 'array').item].container.one).toBe('fila');
	});
});
