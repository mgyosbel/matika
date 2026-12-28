import { describe, expect, it } from 'vitest';
import { hasPicture, placeValue } from '$lib/activities/place-value/activity';
import { answerOf, isHundreds, type PlaceProblem } from '$lib/math/place-value';
import { BUILT } from './built';
import { checkInN4, CHECK_IN_SIZE, unitN4 } from './n4';

describe('unitN4', () => {
	const unit = unitN4(42);
	const steps = unit.lessons.flatMap((l) => l.steps);
	const practice = steps.flatMap((s) => (s.kind === 'practice' ? [s] : []));
	const has = (f: (p: PlaceProblem) => boolean) => practice.some((s) => f(s.problem));

	it('has 3–5 Lessons of 8–15 Steps', () => {
		expect(unit.lessons.length).toBeGreaterThanOrEqual(3);
		expect(unit.lessons.length).toBeLessThanOrEqual(5);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore on', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			expect(ranks).toContain(1);
			expect(ranks).toContain(2);
		}
	});

	it('works with numbers to 999 only', () => {
		for (const s of practice) {
			expect(isHundreds(s.problem)).toBe(true);
			expect(answerOf(s.problem)).toBeGreaterThanOrEqual(0);
			expect(answerOf(s.problem)).toBeLessThanOrEqual(999);
		}
	});

	it('covers making hundreds, reading blocks, words, zeros and decomposing', () => {
		expect(steps.some((s) => s.kind === 'explore' && s.widget?.type === 'bundle')).toBe(true);
		expect(has((p) => p.type === 'count' && p.show === 'loose')).toBe(true);
		expect(has((p) => p.type === 'place' && p.place === 2)).toBe(true);
		expect(has((p) => p.type === 'word' && String(p.n).includes('0'))).toBe(true);
		expect(has((p) => p.type === 'compose' && p.parts[1] === 0)).toBe(true);
		expect(has((p) => p.type === 'name' && p.n > 100 && p.n < 200)).toBe(true);
		expect(has((p) => p.type === 'split' && p.form === 'sum')).toBe(true);
		expect(has((p) => p.type === 'split' && p.form === 'places' && p.parts.length === 3)).toBe(true);
		expect(has((p) => p.type === 'split' && p.form === 'places' && p.parts.length === 2)).toBe(true);
	});

	it('never names a colour alone, and only points at blocks the Step shows', () => {
		for (const s of steps) expect(s.text).not.toMatch(/roj|verde|azul/);
		for (const s of practice)
			if (!hasPicture(s.problem, s.support)) expect(s.text, s.text).not.toMatch(/placa|barra|cubo|dibujo/);
	});

	it('keeps singular and plural right', () => {
		for (const s of steps) expect(s.text).not.toMatch(/\b1 (centenas|decenas|unidades)\b/);
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.n4.unit(1).id).toBe('n4');
		expect(BUILT.n4.checkIn).toBeTypeOf('function');
	});
});

describe('checkInN4', () => {
	it('mixes problem types without repeats, all with hundreds', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInN4(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(placeValue.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(5);
			for (const p of ps) expect(isHundreds(p)).toBe(true);
		}
	});
});
