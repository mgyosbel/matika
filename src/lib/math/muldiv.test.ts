import { describe, expect, it } from 'vitest';
import {
	answerOfMulDiv,
	diagnoseMulDiv,
	diagnoseOp,
	diagnoseTwo,
	generateMulDiv,
	generateTwo,
	MULDIV_TYPES,
	mulDivModel,
	mulDivParts,
	rowSum,
	TWO_TYPES,
	twoAnswer,
	twoMid,
	twoModels,
	unknowns,
	type MulDivStory
} from './muldiv';

const stories = () => MULDIV_TYPES.flatMap((t) => Array.from({ length: 200 }, (_, i) => generateMulDiv(i, t)));
const twos = () => TWO_TYPES.flatMap((t) => Array.from({ length: 200 }, (_, i) => generateTwo(i, t)));

describe('one-step stories', () => {
	it('compute the answer from the story, exact and within the tables', () => {
		expect(answerOfMulDiv({ type: 'groups', ctx: 0, a: 5, b: 6 })).toBe(30);
		expect(answerOfMulDiv({ type: 'share', ctx: 0, a: 12, b: 3 })).toBe(4);
		expect(answerOfMulDiv({ type: 'group', ctx: 0, a: 12, b: 3 })).toBe(4);
		expect(answerOfMulDiv({ type: 'times', ctx: 0, a: 4, b: 3 })).toBe(12);
		expect(answerOfMulDiv({ type: 'half', ctx: 0, a: 14, b: 2 })).toBe(7);
		for (const s of stories()) {
			const ans = answerOfMulDiv(s);
			expect(Number.isInteger(ans)).toBe(true);
			expect(ans).toBeGreaterThanOrEqual(2);
			expect(ans).toBeLessThanOrEqual(99);
			expect([s.a, s.b]).not.toContain(ans);
			if (s.type === 'times') expect(s.a + s.b).not.toBe(ans);
		}
	});

	it('say «el doble», «el triple» or «4 veces», never «veces más», and «la mitad»', () => {
		const t = (b: number, ctx = 0) => mulDivParts({ type: 'times', ctx, a: 4, b }).statement;
		expect(t(2)).toBe('Luis tiene 4 cromos. Ana tiene el doble de cromos que Luis.');
		expect(t(3)).toBe('Luis tiene 4 cromos. Ana tiene el triple de cromos que Luis.');
		expect(t(4)).toBe('Luis tiene 4 cromos. Ana tiene 4 veces los cromos de Luis.');
		expect(t(5, 1)).toBe('El lunes, Iker lee 4 páginas. El martes lee 5 veces las páginas del lunes.');
		expect(mulDivParts({ type: 'half', ctx: 0, a: 14, b: 2 }).statement).toContain('la mitad de pegatinas que Ana');
		for (const s of stories()) expect(mulDivParts(s).statement).not.toMatch(/veces más/);
	});

	it('build bar models whose parts come from the story and whose ? is the answer', () => {
		for (const s of stories()) {
			const m = mulDivModel(s);
			expect(unknowns(m)).toEqual([answerOfMulDiv(s)]);
			const [top, bottom] = m.rows;
			if (s.type === 'times') {
				expect(top.segs.map((x) => x.value)).toEqual(Array(s.b).fill(s.a));
				expect(top.total?.value).toBe(s.a * s.b);
				expect(rowSum(bottom)).toBe(s.a);
			} else if (s.type === 'half') {
				expect(top.total).toEqual({ value: s.a, show: 'value' });
				expect(rowSum(top)).toBe(s.a);
				expect(rowSum(bottom)).toBe(s.a / 2);
			} else {
				expect(rowSum(top)).toBe(rowSum(bottom));
			}
		}
		expect(mulDivModel({ type: 'groups', ctx: 0, a: 5, b: 6 }).rows[1].segs).toHaveLength(5);
		expect(mulDivModel({ type: 'share', ctx: 0, a: 12, b: 3 }).rows[1].segs).toEqual(Array(3).fill({ value: 4, show: 'q' }));
		expect(mulDivModel({ type: 'group', ctx: 0, a: 12, b: 3 }).count).toEqual({ of: 3, seg: { value: 4, show: 'q' } });
	});

	it('diagnoses wrong answers in a fixed precedence', () => {
		const s: MulDivStory = { type: 'share', ctx: 0, a: 12, b: 3 };
		expect(diagnoseMulDiv(s, 36)).toBe('muldiv:swapped-op');
		expect(diagnoseMulDiv(s, 15)).toBe('muldiv:added');
		expect(diagnoseMulDiv(s, 9)).toBe('muldiv:subtracted');
		expect(diagnoseMulDiv(s, 3)).toBe('muldiv:divisor');
		expect(diagnoseMulDiv(s, 12)).toBe('muldiv:answered-number');
		expect(diagnoseMulDiv(s, 5)).toBe('muldiv:table-fact');
		expect(diagnoseMulDiv(s, 50)).toBe('muldiv:unknown');
		const t: MulDivStory = { type: 'times', ctx: 0, a: 4, b: 3 };
		expect(diagnoseMulDiv(t, 7)).toBe('muldiv:veces-plus');
		expect(diagnoseMulDiv(t, 16)).toBe('muldiv:table-fact');
		// Precedence where two readings collide: the divisor before a − b; 4 : 2 = 2 is also a story number.
		expect(diagnoseMulDiv({ type: 'share', ctx: 0, a: 6, b: 3 }, 3)).toBe('muldiv:divisor');
		// «Reparte 8 canicas entre 4 amigos»: 4 is the divisor and also 8 − 4.
		expect(diagnoseMulDiv({ type: 'share', ctx: 0, a: 8, b: 4 }, 4)).toBe('muldiv:divisor');
		expect(diagnoseMulDiv({ type: 'groups', ctx: 0, a: 4, b: 2 }, 2)).toBe('muldiv:swapped-op');
		// «el doble» read as + 2 before the sum of the numbers.
		expect(diagnoseMulDiv({ type: 'times', ctx: 0, a: 5, b: 2 }, 7)).toBe('muldiv:veces-plus');
		expect(diagnoseMulDiv({ type: 'half', ctx: 0, a: 14, b: 2 }, 28)).toBe('muldiv:swapped-op');
		expect(diagnoseMulDiv({ type: 'half', ctx: 0, a: 14, b: 2 }, 12)).toBe('muldiv:subtracted');
	});

	it('diagnoses a wrong operation', () => {
		expect(diagnoseOp({ type: 'times', ctx: 0, a: 4, b: 3 }, '+')).toBe('muldiv:veces-plus');
		expect(diagnoseOp({ type: 'groups', ctx: 0, a: 4, b: 3 }, '+')).toBe('muldiv:added');
		expect(diagnoseOp({ type: 'share', ctx: 0, a: 12, b: 3 }, '-')).toBe('muldiv:subtracted');
		expect(diagnoseOp({ type: 'share', ctx: 0, a: 12, b: 3 }, '×')).toBe('muldiv:swapped-op');
	});
});

describe('two-step stories', () => {
	it('check the result of step 1 and the answer, one step + or − and one × or :', () => {
		const s = { type: 'groups-join' as const, a: 3, b: 6, c: 5 };
		expect(twoMid(s)).toBe(18);
		expect(twoAnswer(s)).toBe(23);
		expect(twoAnswer({ type: 'join-share', a: 10, b: 8, c: 3 })).toBe(6);
		expect(twoAnswer({ type: 'separate-group', a: 30, b: 6, c: 4 })).toBe(6);
		expect(twoAnswer({ type: 'times-join', a: 4, b: 3, c: 0 })).toBe(16);
		for (const t of twos()) {
			const nums = [t.a, t.b, twoMid(t), twoAnswer(t), ...(t.type === 'times-join' ? [] : [t.c])];
			expect(new Set(nums).size).toBe(nums.length);
			for (const n of nums) expect(Number.isInteger(n) && n >= 2 && n <= 99).toBe(true);
		}
	});

	it('build two linked bar models: step 1 asks for the result that step 2 starts from', () => {
		for (const t of twos()) {
			const [m1, m2] = twoModels(t);
			expect(unknowns(m1)).toEqual([twoMid(t)]);
			expect(unknowns(m2)).toEqual([twoAnswer(t)]);
			const mid = m2.rows.flatMap((r) => r.segs).filter((x) => x.show === 'mid');
			expect(mid.length).toBeGreaterThanOrEqual(1);
			for (const x of mid) expect(x.value).toBe(twoMid(t));
			for (const m of [m1, m2]) if (!m.rows[0].total) expect(rowSum(m.rows[0])).toBe(rowSum(m.rows[1]));
		}
	});

	it('diagnoses step 1 wrong, then step 1 only, then a wrong operation, then a story number', () => {
		const s = { type: 'groups-join' as const, a: 3, b: 6, c: 5 };
		expect(diagnoseTwo(s, 23, 17)).toBe('muldiv:step-one-wrong');
		expect(diagnoseTwo(s, 18, 18)).toBe('muldiv:step-one-only');
		expect(diagnoseTwo(s, 13)).toBe('muldiv:wrong-op-step');
		expect(diagnoseTwo(s, 14)).toBe('muldiv:wrong-op-step');
		expect(diagnoseTwo(s, 5)).toBe('muldiv:answered-number');
		expect(diagnoseTwo(s, 40)).toBe('muldiv:unknown');
		const t = { type: 'times-join' as const, a: 4, b: 3, c: 0 };
		expect(diagnoseTwo(t, 12)).toBe('muldiv:step-one-only');
		expect(diagnoseTwo(t, 11)).toBe('muldiv:wrong-op-step');
	});
});
