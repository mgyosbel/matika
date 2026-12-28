import { describe, expect, it } from 'vitest';
import {
	answerOf,
	diagnoseMental,
	generateMental,
	jumpsOf,
	MENTAL_KINDS,
	MENTAL_MISTAKES,
	type MentalProblem
} from './mental';

const p = (q: MentalProblem) => q;

describe('answerOf', () => {
	it('works each strategy out', () => {
		expect(answerOf(p({ type: 'tens', a: 47, b: 30, op: '+' }))).toBe(77);
		expect(answerOf(p({ type: 'tens', a: 76, b: 40, op: '-' }))).toBe(36);
		expect(answerOf(p({ type: 'bridge', a: 38, b: 5, op: '+' }))).toBe(43);
		expect(answerOf(p({ type: 'bridge', a: 43, b: 5, op: '-' }))).toBe(38);
		expect(answerOf(p({ type: 'compensate', a: 47, b: 9, op: '+' }))).toBe(56);
		expect(answerOf(p({ type: 'compensate', a: 53, b: 19, op: '-' }))).toBe(34);
		expect(answerOf(p({ type: 'double', n: 30 }))).toBe(60);
		expect(answerOf(p({ type: 'half', n: 14 }))).toBe(7);
		expect(answerOf(p({ type: 'split', a: 34, b: 25, op: '+' }))).toBe(59);
		expect(answerOf(p({ type: 'split', a: 58, b: 23, op: '-' }))).toBe(35);
		expect(answerOf(p({ type: 'difference', a: 52, b: 48 }))).toBe(4);
	});
});

describe('jumpsOf', () => {
	it('shows each strategy as jumps that chain and land on the answer', () => {
		expect(jumpsOf({ type: 'tens', a: 47, b: 30, op: '+' })).toEqual([
			{ from: 47, to: 57 },
			{ from: 57, to: 67 },
			{ from: 67, to: 77 }
		]);
		expect(jumpsOf({ type: 'bridge', a: 38, b: 5, op: '+' })).toEqual([
			{ from: 38, to: 40 },
			{ from: 40, to: 43 }
		]);
		expect(jumpsOf({ type: 'bridge', a: 43, b: 5, op: '-' })).toEqual([
			{ from: 43, to: 40 },
			{ from: 40, to: 38 }
		]);
		// Compensation: +10 then back 1, never forward 1.
		expect(jumpsOf({ type: 'compensate', a: 47, b: 9, op: '+' })).toEqual([
			{ from: 47, to: 57 },
			{ from: 57, to: 56 }
		]);
		expect(jumpsOf({ type: 'compensate', a: 53, b: 9, op: '-' })).toEqual([
			{ from: 53, to: 43 },
			{ from: 43, to: 44 }
		]);
		expect(jumpsOf({ type: 'split', a: 34, b: 25, op: '+' })).toEqual([
			{ from: 34, to: 54 },
			{ from: 54, to: 59 }
		]);
		expect(jumpsOf({ type: 'difference', a: 52, b: 48 })).toEqual([
			{ from: 48, to: 50 },
			{ from: 50, to: 52 }
		]);
		expect(jumpsOf({ type: 'half', n: 60 })).toEqual([
			{ from: 0, to: 30 },
			{ from: 30, to: 60 }
		]);
	});

	it('adds up for every generated problem', () => {
		for (const kind of MENTAL_KINDS)
			for (let s = 0; s < 200; s++) {
				const q = generateMental(s, kind);
				const js = jumpsOf(q);
				for (let i = 1; i < js.length; i++) expect(js[i].from).toBe(js[i - 1].to);
				const total = js.reduce((t, j) => t + j.to - j.from, 0);
				switch (q.type) {
					case 'difference':
						expect(js[0].from).toBe(q.b);
						expect(js.at(-1)!.to).toBe(q.a);
						expect(total).toBe(answerOf(q));
						break;
					case 'double':
					case 'half':
						expect(js[0].to - js[0].from).toBe(js[1].to - js[1].from);
						expect(js[0].from).toBe(0);
						break;
					default:
						expect(js[0].from).toBe(q.a);
						expect(js.at(-1)!.to).toBe(answerOf(q));
						expect(total).toBe(q.op === '+' ? q.b : -q.b);
				}
			}
	});
});

describe('generateMental', () => {
	it('keeps every problem and answer within 1–100, and fits its strategy', () => {
		for (const kind of MENTAL_KINDS)
			for (let s = 0; s < 300; s++) {
				const q = generateMental(s, kind);
				expect(q.type).toBe(kind.split(/[+-]|:/)[0]);
				const ans = answerOf(q);
				expect(ans).toBeGreaterThanOrEqual(1);
				expect(ans).toBeLessThanOrEqual(100);
				if (q.type === 'tens') expect(q.b % 10).toBe(0);
				if (q.type === 'bridge') {
					expect(q.b).toBeLessThan(10);
					expect(Math.floor(q.a / 10)).not.toBe(Math.floor(ans / 10));
					expect(ans % 10).not.toBe(0);
				}
				if (q.type === 'compensate') expect(q.b % 10).toBe(9);
				if (q.type === 'split') {
					expect(q.b).toBeGreaterThan(10);
					expect(q.op === '+' ? (q.a % 10) + (q.b % 10) : q.a % 10).toBeLessThan(10);
					if (q.op === '-') expect(q.a % 10).toBeGreaterThanOrEqual(q.b % 10);
				}
				if (q.type === 'difference') {
					expect(Math.floor(q.a / 10)).toBe(Math.floor(q.b / 10) + 1);
					expect(q.a % 10).not.toBe(0);
					expect(q.b % 10).not.toBe(0);
				}
			}
	});

	it('is deterministic for a seed', () => {
		expect(generateMental(5, 'bridge+')).toEqual(generateMental(5, 'bridge+'));
	});
});

describe('diagnoseMental', () => {
	const comp: MentalProblem = { type: 'compensate', a: 47, b: 9, op: '+' };
	const compSub: MentalProblem = { type: 'compensate', a: 53, b: 9, op: '-' };

	it('catches compensating the wrong way (47 + 9 → 57 + 1)', () => {
		expect(diagnoseMental(comp, 58)).toBe('mental:compensate-wrong-way');
		expect(diagnoseMental(compSub, 42)).toBe('mental:compensate-wrong-way');
		expect(diagnoseMental({ type: 'compensate', a: 45, b: 29, op: '+' }, 76)).toBe('mental:compensate-wrong-way');
	});

	it('catches forgetting to give the 1 back', () => {
		expect(diagnoseMental(comp, 57)).toBe('mental:forgot-compensate');
		expect(diagnoseMental(compSub, 43)).toBe('mental:forgot-compensate');
	});

	it('catches a bridging or counting-on error by one', () => {
		expect(diagnoseMental({ type: 'bridge', a: 38, b: 5, op: '+' }, 42)).toBe('mental:off-by-one');
		expect(diagnoseMental({ type: 'bridge', a: 38, b: 5, op: '+' }, 44)).toBe('mental:off-by-one');
		expect(diagnoseMental({ type: 'bridge', a: 43, b: 5, op: '-' }, 37)).toBe('mental:off-by-one');
		expect(diagnoseMental({ type: 'difference', a: 52, b: 48 }, 5)).toBe('mental:off-by-one');
	});

	it('catches losing a ten', () => {
		expect(diagnoseMental({ type: 'bridge', a: 38, b: 5, op: '+' }, 33)).toBe('mental:lost-ten');
		expect(diagnoseMental({ type: 'tens', a: 47, b: 30, op: '+' }, 67)).toBe('mental:lost-ten');
		expect(diagnoseMental({ type: 'tens', a: 76, b: 40, op: '-' }, 46)).toBe('mental:lost-ten');
		expect(diagnoseMental({ type: 'bridge', a: 43, b: 5, op: '-' }, 48)).toBe('mental:lost-ten');
		expect(diagnoseMental({ type: 'split', a: 34, b: 25, op: '+' }, 49)).toBe('mental:lost-ten');
		expect(diagnoseMental(comp, 46)).toBe('mental:lost-ten');
	});

	it('catches tens added as units, and doubles mixed with halves', () => {
		expect(diagnoseMental({ type: 'tens', a: 47, b: 30, op: '+' }, 50)).toBe('mental:tens-as-units');
		expect(diagnoseMental({ type: 'tens', a: 76, b: 40, op: '-' }, 72)).toBe('mental:tens-as-units');
		expect(diagnoseMental({ type: 'double', n: 30 }, 15)).toBe('mental:double-half-mixup');
		expect(diagnoseMental({ type: 'half', n: 60 }, 120)).toBe('mental:double-half-mixup');
	});

	it('never reports a mistake id it does not declare', () => {
		for (const kind of MENTAL_KINDS)
			for (let s = 0; s < 40; s++) {
				const q = generateMental(s, kind);
				for (let d = -12; d <= 12; d++) if (d) expect(MENTAL_MISTAKES).toContain(diagnoseMental(q, answerOf(q) + d));
			}
	});
});
