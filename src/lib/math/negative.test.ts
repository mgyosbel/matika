import { describe, expect, it } from 'vitest';
import { encodeOrder, EQ, GT, LT } from './compare';
import {
	answerOf,
	changeVerb,
	compareOptions,
	describeValue,
	diagnoseNegative,
	formatValue,
	generateChange,
	generateCompare,
	generateOrder,
	generateRead,
	isCorrectNegative,
	NEGATIVE_MISTAKES,
	scaleBounds,
	signedInt,
	unitWord,
	type NegativeProblem
} from './negative';

describe('negative formatting', () => {
	it('uses real minus U+2212 for negatives, explicit plus when requested, and plain 0', () => {
		expect(signedInt(-3)).toBe('−3');
		expect(signedInt(-20)).toBe('−20');
		expect(signedInt(0)).toBe('0');
		expect(signedInt(5)).toBe('+5');
		expect(signedInt(5, false)).toBe('5');
	});

	it('adds no-break space before °C and m (ADR 0001)', () => {
		expect(formatValue(-3, 'temp')).toBe('−3\u00a0°C');
		expect(formatValue(5, 'temp')).toBe('+5\u00a0°C');
		expect(formatValue(0, 'temp')).toBe('0\u00a0°C');
		expect(formatValue(-20, 'sea')).toBe('−20\u00a0m');
		expect(formatValue(50, 'sea')).toBe('+50\u00a0m');
		expect(formatValue(0, 'sea')).toBe('0\u00a0m');
		expect(formatValue(-4, 'line')).toBe('−4');
		expect(formatValue(4, 'line')).toBe('+4');
		expect(formatValue(-2, 'floor')).toBe('−2');
	});

	it('handles Spanish singular and plural units', () => {
		expect(unitWord(1, 'temp')).toBe('1 grado');
		expect(unitWord(-1, 'temp')).toBe('1 grado');
		expect(unitWord(3, 'temp')).toBe('3 grados');
		expect(unitWord(0, 'temp')).toBe('0 grados');
		expect(unitWord(1, 'sea')).toBe('1 metro');
		expect(unitWord(-15, 'sea')).toBe('15 metros');
		expect(unitWord(1, 'line')).toBe('1 paso');
		expect(unitWord(4, 'line')).toBe('4 pasos');
		expect(unitWord(1, 'floor')).toBe('1 planta');
		expect(unitWord(-2, 'floor')).toBe('2 plantas');
	});

	it('describes values clearly for each context', () => {
		expect(describeValue(-1, 'temp')).toBe('1 grado bajo cero');
		expect(describeValue(-5, 'temp')).toBe('5 grados bajo cero');
		expect(describeValue(0, 'temp')).toBe('0\u00a0°C');
		expect(describeValue(1, 'temp')).toBe('1 grado sobre cero');
		expect(describeValue(4, 'temp')).toBe('4 grados sobre cero');

		expect(describeValue(-20, 'sea')).toBe('20 metros bajo el nivel del mar');
		expect(describeValue(0, 'sea')).toBe('el nivel del mar (0\u00a0m)');
		expect(describeValue(1, 'sea')).toBe('1 metro sobre el nivel del mar');

		expect(describeValue(-2, 'floor')).toBe('el sótano −2');
		expect(describeValue(0, 'floor')).toBe('la planta 0');
		expect(describeValue(3, 'floor')).toBe('la planta +3');

		expect(describeValue(-4, 'line')).toBe('−4');
		expect(describeValue(4, 'line')).toBe('+4');
	});

	it('picks the right Spanish verb for rising/falling changes', () => {
		expect(changeVerb(3, 'temp')).toBe('sube');
		expect(changeVerb(-3, 'temp')).toBe('baja');
		expect(changeVerb(10, 'sea')).toBe('sube');
		expect(changeVerb(-10, 'sea')).toBe('baja');
		expect(changeVerb(2, 'floor')).toBe('sube');
		expect(changeVerb(-2, 'floor')).toBe('baja');
		expect(changeVerb(4, 'line')).toBe('avanza');
		expect(changeVerb(-4, 'line')).toBe('retrocede');
	});
});

describe('answerOf and isCorrectNegative', () => {
	it('computes canonical answers for read, compare, order, and change', () => {
		const read: NegativeProblem = { type: 'read', context: 'temp', n: -3, min: -10, max: 10, step: 1 };
		expect(answerOf(read)).toBe(-3);
		expect(isCorrectNegative(read, -3)).toBe(true);
		expect(isCorrectNegative(read, 3)).toBe(false);

		const readZero: NegativeProblem = { type: 'read', context: 'sea', n: 0, min: -20, max: 20, step: 5 };
		expect(answerOf(readZero)).toBe(0);
		expect(isCorrectNegative(readZero, -0)).toBe(true);

		const cmpSign: NegativeProblem = { type: 'compare', context: 'temp', a: -8, b: -3, ask: 'sign' };
		expect(answerOf(cmpSign)).toBe(LT);
		const cmpSignGt: NegativeProblem = { type: 'compare', context: 'sea', a: 4, b: -10, ask: 'sign' };
		expect(answerOf(cmpSignGt)).toBe(GT);
		const cmpSignEq: NegativeProblem = { type: 'compare', context: 'line', a: -5, b: -5, ask: 'sign' };
		expect(answerOf(cmpSignEq)).toBe(EQ);

		const cmpLess: NegativeProblem = { type: 'compare', context: 'temp', a: -8, b: -3, ask: 'less' };
		expect(answerOf(cmpLess)).toBe(-8);
		const cmpMore: NegativeProblem = { type: 'compare', context: 'temp', a: -8, b: -3, ask: 'more' };
		expect(answerOf(cmpMore)).toBe(-3);

		const orderUp: NegativeProblem = { type: 'order', context: 'line', items: [2, -5, 0, -1], dir: 'up' };
		expect(answerOf(orderUp)).toBe(encodeOrder([1, 3, 2, 0]));
		const orderDown: NegativeProblem = { type: 'order', context: 'temp', items: [2, -5, 0, -1], dir: 'down' };
		expect(answerOf(orderDown)).toBe(encodeOrder([0, 2, 3, 1]));

		const changeUp: NegativeProblem = { type: 'change', context: 'temp', from: -3, delta: 5 };
		expect(answerOf(changeUp)).toBe(2);
		const changeDown: NegativeProblem = { type: 'change', context: 'temp', from: 2, delta: -5 };
		expect(answerOf(changeDown)).toBe(-3);
	});

	it('builds distinct compareOptions containing the exact correct answer once', () => {
		const signOpts = compareOptions({ type: 'compare', context: 'temp', a: -8, b: -3, ask: 'sign' }, true);
		expect(signOpts.map((o) => o.value)).toEqual([GT, LT, EQ]);
		expect(signOpts[1].label).toBe('< menor que');

		const lessOpts = compareOptions({ type: 'compare', context: 'temp', a: -8, b: -3, ask: 'less' }, false);
		expect(lessOpts).toEqual([
			{ label: '−8\u00a0°C', value: -8 },
			{ label: '−3\u00a0°C', value: -3 }
		]);

		const moreOpts = compareOptions({ type: 'compare', context: 'sea', a: -20, b: 10, ask: 'more' }, false);
		expect(moreOpts).toEqual([
			{ label: '−20\u00a0m', value: -20 },
			{ label: '+10\u00a0m', value: 10 }
		]);
	});
});

describe('diagnoseNegative', () => {
	it('prefixes every mistake id with negative:', () => {
		expect(NEGATIVE_MISTAKES.length).toBe(8);
		for (const m of NEGATIVE_MISTAKES) expect(m.startsWith('negative:')).toBe(true);
	});

	it('diagnoses read mistakes: wrong-sign and off-by-one', () => {
		const p: NegativeProblem = { type: 'read', context: 'temp', n: -3, min: -10, max: 10, step: 1 };
		expect(diagnoseNegative(p, 3)).toBe('negative:wrong-sign');
		expect(diagnoseNegative(p, -2)).toBe('negative:off-by-one');
		expect(diagnoseNegative(p, -4)).toBe('negative:off-by-one');
		expect(diagnoseNegative(p, 7)).toBe('negative:unknown');

		const sea: NegativeProblem = { type: 'read', context: 'sea', n: -20, min: -30, max: 20, step: 5 };
		expect(diagnoseNegative(sea, 20)).toBe('negative:wrong-sign');
		expect(diagnoseNegative(sea, -15)).toBe('negative:off-by-one');
		expect(diagnoseNegative(sea, -25)).toBe('negative:off-by-one');
	});

	it('diagnoses compare mistakes: bigger-magnitude, sign-reversed, wrong-direction', () => {
		// Key misconception: thinking −8 > −3 because 8 > 3
		const bothNegSign: NegativeProblem = { type: 'compare', context: 'temp', a: -8, b: -3, ask: 'sign' };
		expect(diagnoseNegative(bothNegSign, GT)).toBe('negative:bigger-magnitude');
		expect(diagnoseNegative(bothNegSign, EQ)).toBe('negative:unknown');

		// Negative with larger magnitude vs positive: thinking −8 > +3
		const negBigSign: NegativeProblem = { type: 'compare', context: 'sea', a: -8, b: 3, ask: 'sign' };
		expect(diagnoseNegative(negBigSign, GT)).toBe('negative:bigger-magnitude');

		// Both positive or negative smaller magnitude vs positive: plain sign-reversed
		const posSign: NegativeProblem = { type: 'compare', context: 'line', a: 2, b: 5, ask: 'sign' };
		expect(diagnoseNegative(posSign, GT)).toBe('negative:sign-reversed');
		const negSmallSign: NegativeProblem = { type: 'compare', context: 'line', a: -2, b: 5, ask: 'sign' };
		expect(diagnoseNegative(negSmallSign, GT)).toBe('negative:sign-reversed');

		// ask: 'less' / 'more'
		const bothNegLess: NegativeProblem = { type: 'compare', context: 'temp', a: -8, b: -3, ask: 'less' };
		expect(diagnoseNegative(bothNegLess, -3)).toBe('negative:bigger-magnitude');
		const bothNegMore: NegativeProblem = { type: 'compare', context: 'temp', a: -8, b: -3, ask: 'more' };
		expect(diagnoseNegative(bothNegMore, -8)).toBe('negative:bigger-magnitude');
		const negSmallMore: NegativeProblem = { type: 'compare', context: 'sea', a: -2, b: 10, ask: 'more' };
		expect(diagnoseNegative(negSmallMore, -2)).toBe('negative:wrong-direction');
		const negBigMore: NegativeProblem = { type: 'compare', context: 'sea', a: -20, b: 10, ask: 'more' };
		expect(diagnoseNegative(negBigMore, -20)).toBe('negative:bigger-magnitude');
	});

	it('diagnoses order mistakes: bigger-magnitude vs order-reversed', () => {
		const mixed: NegativeProblem = { type: 'order', context: 'line', items: [-8, -3, 2, 5], dir: 'up' };
		// Reversed order: 5, 2, -3, -8
		expect(diagnoseNegative(mixed, encodeOrder([3, 2, 1, 0]))).toBe('negative:order-reversed');
		// Ordered by magnitude (|x| ascending): 2, -3, 5, -8
		expect(diagnoseNegative(mixed, encodeOrder([2, 1, 3, 0]))).toBe('negative:bigger-magnitude');
		// Only negatives swapped by magnitude: -3, -8, 2, 5
		expect(diagnoseNegative(mixed, encodeOrder([1, 0, 2, 3]))).toBe('negative:bigger-magnitude');

		// All negative ordered by magnitude: -1, -3, -5, -8
		const allNeg: NegativeProblem = { type: 'order', context: 'temp', items: [-8, -5, -3, -1], dir: 'up' };
		expect(diagnoseNegative(allNeg, encodeOrder([3, 2, 1, 0]))).toBe('negative:bigger-magnitude');

		// Non-magnitude reverse: -2, 1, 4, 7 -> 7, 4, 1, -2
		const mostlyPos: NegativeProblem = { type: 'order', context: 'line', items: [-2, 1, 4, 7], dir: 'up' };
		expect(diagnoseNegative(mostlyPos, encodeOrder([3, 2, 1, 0]))).toBe('negative:order-reversed');
	});

	it('diagnoses change mistakes crossing 0', () => {
		const p: NegativeProblem = { type: 'change', context: 'temp', from: -3, delta: 5 };
		// Correct is +2
		expect(diagnoseNegative(p, 0)).toBe('negative:stopped-at-zero');
		expect(diagnoseNegative(p, -2)).toBe('negative:wrong-sign');
		expect(diagnoseNegative(p, -8)).toBe('negative:wrong-direction');
		expect(diagnoseNegative(p, 1)).toBe('negative:off-by-one');
		expect(diagnoseNegative(p, 3)).toBe('negative:off-by-one');
		expect(diagnoseNegative(p, 12)).toBe('negative:unknown');

		const down: NegativeProblem = { type: 'change', context: 'temp', from: 2, delta: -5 };
		// Correct is -3
		expect(diagnoseNegative(down, 0)).toBe('negative:stopped-at-zero');
		expect(diagnoseNegative(down, 3)).toBe('negative:wrong-sign');
		expect(diagnoseNegative(down, 7)).toBe('negative:wrong-direction');
		expect(diagnoseNegative(down, -2)).toBe('negative:off-by-one');
		expect(diagnoseNegative(down, -4)).toBe('negative:off-by-one');

		// Landing on 0: 0 is right, stopping-at-zero doesn't trigger wrongly
		const toZero: NegativeProblem = { type: 'change', context: 'floor', from: -3, delta: 3 };
		expect(diagnoseNegative(toZero, -6)).toBe('negative:wrong-direction');
		expect(diagnoseNegative(toZero, -1)).toBe('negative:off-by-one');
		expect(diagnoseNegative(toZero, 1)).toBe('negative:off-by-one');
	});
});

describe('scaleBounds and generators', () => {
	it('computes clean scaleBounds always including 0 and every requested value', () => {
		expect(scaleBounds([-3, 2], 'temp')).toEqual({ min: -5, max: 5, step: 1 });
		expect(scaleBounds([-20, 10], 'sea')).toEqual({ min: -25, max: 15, step: 5 });
		expect(scaleBounds([-2, 3], 'floor')).toEqual({ min: -3, max: 4, step: 1 });
		expect(scaleBounds([-7, 1], 'line')).toEqual({ min: -8, max: 2, step: 1 });
		expect(scaleBounds([0, 4], 'temp')).toEqual({ min: -5, max: 5, step: 1 });
	});

	it('generates valid read problems within bounds on exact ticks', () => {
		for (let seed = 1; seed <= 30; seed++) {
			for (const ctx of ['temp', 'sea', 'line', 'floor'] as const) {
				const p = generateRead(seed, ctx);
				expect(p.context).toBe(ctx);
				expect(p.n).toBeGreaterThanOrEqual(p.min);
				expect(p.n).toBeLessThanOrEqual(p.max);
				expect((p.n - p.min) % p.step).toBe(0);
			}
		}
	});

	it('generates valid compare problems (traps, both-negative, mixed)', () => {
		for (let seed = 1; seed <= 30; seed++) {
			const trap = generateCompare(seed, 'temp', 'both-neg', 'sign');
			expect(trap.a).toBeLessThan(0);
			expect(trap.b).toBeLessThan(0);
			expect(trap.a).not.toBe(trap.b);

			const less = generateCompare(seed, 'sea', 'mixed', 'less');
			expect(less.a).not.toBe(less.b);
			expect(less.a < 0 || less.b < 0).toBe(true);
		}
	});

	it('generates distinct order problems not already sorted', () => {
		for (let seed = 1; seed <= 30; seed++) {
			const p = generateOrder(seed, 'line', 'up');
			expect(p.items).toHaveLength(4);
			expect(new Set(p.items).size).toBe(4);
			expect(p.items.some((x) => x < 0)).toBe(true);
			const sortedUp = [...p.items].sort((a, b) => a - b);
			const sortedDown = [...sortedUp].reverse();
			expect(p.items).not.toEqual(sortedUp);
			expect(p.items).not.toEqual(sortedDown);
		}
	});

	it('generates change problems crossing zero when requested', () => {
		for (let seed = 1; seed <= 30; seed++) {
			const cross = generateChange(seed, 'temp', true);
			expect(cross.delta).not.toBe(0);
			const to = cross.from + cross.delta;
			expect(cross.from * to).toBeLessThan(0);

			const sea = generateChange(seed, 'sea', true);
			expect(sea.from * (sea.from + sea.delta)).toBeLessThan(0);
			expect(Math.abs(sea.from) % 5).toBe(0);
			expect(Math.abs(sea.delta) % 5).toBe(0);
		}
	});
});
