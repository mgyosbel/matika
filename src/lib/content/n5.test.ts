import { describe, expect, it } from 'vitest';
import { hasPicture, placeValue } from '$lib/activities/place-value/activity';
import { answerOf, MAX_BLOCKS, MAX_LOOSE_FLATS, placesOf, type PlaceProblem } from '$lib/math/place-value';
import { prerequisites } from '$lib/curriculum/catalogue';
import { BUILT } from './built';
import { checkInN5, CHECK_IN_SIZE, unitN5 } from './n5';

describe('unitN5', () => {
	const unit = unitN5(42);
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

	it('works with four-digit numbers to 9999 only', () => {
		for (const seed of [1, 42, 777, 12345])
			for (const l of unitN5(seed).lessons)
				for (const s of l.steps)
					if (s.kind === 'practice') {
						expect(placesOf(s.problem)).toBe(4);
						expect(answerOf(s.problem)).toBeGreaterThan(0);
						expect(answerOf(s.problem)).toBeLessThanOrEqual(9999);
					}
	});

	it('covers making thousands, reading blocks, words, zeros and decomposing', () => {
		expect(steps.some((s) => s.kind === 'explore' && s.widget?.type === 'bundle' && s.widget.n === 1000)).toBe(true);
		expect(has((p) => p.type === 'count' && p.show === 'loose')).toBe(true);
		expect(has((p) => p.type === 'count' && p.show === 'blocks')).toBe(true);
		expect(has((p) => p.type === 'place' && p.place === 3)).toBe(true);
		expect(has((p) => p.type === 'place' && p.place < 3)).toBe(true);
		expect(has((p) => p.type === 'word' && p.n === 3040)).toBe(true);
		expect(has((p) => p.type === 'word' && p.n % 1000 === 0)).toBe(true);
		expect(has((p) => p.type === 'compose' && p.parts.includes(0))).toBe(true);
		expect(has((p) => p.type === 'name' && p.n > 1000 && p.n < 2000)).toBe(true);
		expect(has((p) => p.type === 'name' && p.n === 7005)).toBe(true);
		expect(has((p) => p.type === 'split' && p.form === 'sum' && p.n === 3507)).toBe(true);
		expect(has((p) => p.type === 'split' && p.form === 'places' && p.parts.length === 4)).toBe(true);
		expect(has((p) => p.type === 'split' && p.form === 'places' && p.parts.length === 3)).toBe(true);
	});

	it('keeps every blocks picture countable: at most 3 thousands, and at most 13 loose flats', () => {
		for (const seed of [1, 42, 777, 12345, 99999]) {
			const all = unitN5(seed).lessons.flatMap((l) => l.steps);
			for (const s of all) {
				if (s.kind === 'explore' && s.widget) {
					expect(s.widget.n).toBeLessThan(MAX_BLOCKS);
					if (s.widget.type === 'bundle') expect(Math.floor(s.widget.n / 100)).toBeLessThanOrEqual(MAX_LOOSE_FLATS);
				}
				if (s.kind !== 'practice') continue;
				const p = s.problem;
				if (hasPicture(p, s.support) && p.type !== 'compose') expect((p as { n: number }).n).toBeLessThan(MAX_BLOCKS);
				if (p.type === 'compose' && s.support === 'guided') expect(answerOf(p)).toBeLessThan(MAX_BLOCKS);
				if (p.type === 'count' && p.show === 'loose') expect(Math.floor(p.n / 100)).toBeLessThanOrEqual(MAX_LOOSE_FLATS);
				const r = placeValue.refuerzo!(p);
				if (r?.kind === 'explore' && r.widget) expect(r.widget.n).toBeLessThan(MAX_BLOCKS);
			}
			for (const p of checkInN5(seed)) if (p.type === 'count' || (p.type === 'place' && p.show === 'blocks')) expect(p.n).toBeLessThan(MAX_BLOCKS);
		}
	});

	it('names the place «unidades de millar», keeping «millar» for the block', () => {
		const text = steps.map((s) => s.text).join(' ');
		expect(text).toContain('unidades de millar');
		expect(text).not.toMatch(/cuántos millares|cifra de los millares|primero los millares/i);
	});

	it('writes numbers of five digits or more with a narrow no-break space, never a dot', () => {
		const text = steps.map((s) => s.text).join(' ');
		expect(text).toContain('10\u202f000');
		expect(text).not.toMatch(/\d[., ]\d{3}\b/);
	});

	it('never names a colour alone, and only points at blocks the Step shows', () => {
		for (const s of steps) expect(s.text).not.toMatch(/roj|verde|azul|morad/);
		for (const s of practice)
			if (!hasPicture(s.problem, s.support)) expect(s.text, s.text).not.toMatch(/placa|barra|cubo|dibujo/);
	});

	it('gives true hints at every support level, never pointing at blocks the Step does not show', () => {
		for (const s of practice)
			for (const m of placeValue.mistakes) {
				const h = placeValue.hint(s.problem, m, s.support);
				expect(h).not.toMatch(/\b1 (millares|centenas|decenas|unidades)\b|roj|verde|azul|morad/);
				if (!hasPicture(s.problem, s.support)) expect(h).not.toMatch(/placa|barra|cubo|dibujo/);
			}
	});

	it('keeps singular and plural right', () => {
		for (const s of steps) expect(s.text).not.toMatch(/\b1 (millares|centenas|decenas|unidades)\b/);
	});

	it('needs N4 Mastered', () => {
		expect(prerequisites('n5')).toEqual([{ unit: 'n4', mastered: true }]);
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.n5.unit(1).id).toBe('n5');
		expect(BUILT.n5.checkIn).toBeTypeOf('function');
	});
});

describe('checkInN5', () => {
	it('mixes problem types without repeats, all with thousands', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInN5(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(placeValue.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(5);
			for (const p of ps) expect(placesOf(p)).toBe(4);
		}
	});
});
