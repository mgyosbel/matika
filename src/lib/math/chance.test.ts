import { describe, expect, it } from 'vitest';
import {
	answerOf,
	ballsText,
	CHANCE_MISTAKES,
	classifyBag,
	COLOURS,
	diagnoseChance,
	EVENTS,
	generateBag,
	generateCompare,
	generateDesign,
	generateEvent,
	IMPOSIBLE,
	POSIBLE,
	SEGURO,
	total,
	type Balls
} from './chance';

const bag = (roja: number, azul: number, verde: number): Balls => ({ roja, azul, verde });

describe('classifyBag', () => {
	it('is seguro only when every ball has the colour, imposible only when none does', () => {
		expect(classifyBag(bag(4, 0, 0), 'roja')).toBe(SEGURO);
		expect(classifyBag(bag(4, 1, 0), 'roja')).toBe(POSIBLE);
		expect(classifyBag(bag(1, 5, 0), 'roja')).toBe(POSIBLE);
		expect(classifyBag(bag(0, 3, 2), 'roja')).toBe(IMPOSIBLE);
	});
});

describe('ballsText', () => {
	it('agrees in number and gender', () => {
		expect(ballsText('roja', 1)).toBe('1 bola roja');
		expect(ballsText('roja', 3)).toBe('3 bolas rojas');
		expect(ballsText('azul', 2)).toBe('2 bolas azules');
		expect(ballsText('verde', 1)).toBe('1 bola verde');
	});
});

describe('generators', () => {
	it('make bags whose class is the one asked, at most 8 balls', () => {
		for (let s = 0; s < 200; s++)
			for (const kind of ['seguro', 'posible', 'imposible', 'raro'] as const) {
				const p = generateBag(s, kind);
				expect(total(p.balls)).toBeGreaterThanOrEqual(3);
				expect(total(p.balls)).toBeLessThanOrEqual(8);
				const want = kind === 'seguro' ? SEGURO : kind === 'imposible' ? IMPOSIBLE : POSIBLE;
				expect(answerOf(p)).toBe(want);
				if (kind === 'raro') expect(p.balls[p.target]).toBe(1);
			}
	});

	it('compares two colours whose counts differ by at least 2', () => {
		for (let s = 0; s < 200; s++)
			for (const ask of ['more', 'less'] as const) {
				const p = generateCompare(s, ask);
				const [a, b] = p.pair.map((c) => p.balls[c]);
				expect(Math.abs(a - b)).toBeGreaterThanOrEqual(2);
				expect(a + b).toBeLessThanOrEqual(8);
				expect(Math.min(a, b)).toBeGreaterThanOrEqual(1);
				const other = COLOURS.filter((c) => !p.pair.includes(c));
				for (const c of other) expect(p.balls[c]).toBe(0);
				const ans = COLOURS[answerOf(p)];
				const want = ask === 'more' ? (a > b ? p.pair[0] : p.pair[1]) : a < b ? p.pair[0] : p.pair[1];
				expect(ans).toBe(want);
			}
	});

	it('picks events from the reviewed list, of the class asked', () => {
		for (let s = 0; s < 50; s++)
			for (const cls of [SEGURO, POSIBLE, IMPOSIBLE]) {
				const p = generateEvent(s, cls);
				expect(EVENTS[p.event].cls).toBe(cls);
				expect(answerOf(p)).toBe(cls);
			}
	});

	it('designs: no target balls for imposible, all for seguro', () => {
		expect(answerOf(generateDesign(1, 'imposible'))).toBe(0);
		const p = generateDesign(2, 'seguro');
		expect(answerOf(p)).toBe(p.size);
	});
});

describe('diagnoseChance', () => {
	it('names the issue mistakes', () => {
		expect(diagnoseChance(generateBag(1, 'posible'), SEGURO)).toBe('chance:posible-as-seguro');
		expect(diagnoseChance(generateBag(1, 'raro'), IMPOSIBLE)).toBe('chance:unlikely-as-imposible');
		const c = generateCompare(3, 'more');
		expect(diagnoseChance(c, COLOURS.indexOf(c.pair.find((x) => COLOURS.indexOf(x) !== answerOf(c))!))).toBe('chance:ignored-counts');
		expect(diagnoseChance(generateDesign(1, 'imposible'), 2)).toBe('chance:design-not-imposible');
		expect(diagnoseChance(generateDesign(1, 'seguro'), 1)).toBe('chance:design-not-seguro');
		expect(diagnoseChance(generateBag(1, 'imposible'), POSIBLE)).toBe('chance:imposible-as-posible');
		expect(diagnoseChance(generateBag(1, 'seguro'), POSIBLE)).toBe('chance:seguro-as-posible');
		expect(diagnoseChance(generateBag(1, 'seguro'), IMPOSIBLE)).toBe('chance:misread');
		for (let s = 0; s < 30; s++) {
			const p = generateBag(s, 'seguro');
			expect(CHANCE_MISTAKES).toContain(diagnoseChance(p, POSIBLE));
		}
	});
});
