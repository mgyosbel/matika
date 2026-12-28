import { describe, expect, it } from 'vitest';
import { chance, questionOf } from '$lib/activities/chance/activity';
import { MAX_BALLS } from '$lib/activities/chance/bag-layout';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOf, CHANCE_MISTAKES, classifyBag, COLOURS, EVENTS, total, type ChanceProblem } from '$lib/math/chance';
import { BUILT } from './built';
import { checkInE4, CHECK_IN_SIZE, EXPLORED, unitE4 } from './e4';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitE4(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

function textsOf(p: ChanceProblem): string[] {
	const texts = [questionOf(p), chance.worked(p)];
	for (const m of CHANCE_MISTAKES) for (const sup of SUPPORTS) texts.push(chance.hint(p, m, sup));
	const r = chance.refuerzo!(p);
	if (r) texts.push(r.text);
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitE4(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	for (const p of checkInE4(seed)) texts.push(...textsOf(p));
	return texts;
}

describe('unitE4', () => {
	const unit = unitE4(42);

	it('has 3 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('e4');
		expect(unit.lessons).toHaveLength(3);
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			for (const r of [0, 1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('goes events → bags → comparing, and asks to draw a bag where sacar verde is imposible', () => {
		const kinds = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : []))));
		expect(kinds[0]).toEqual(new Set(['event']));
		expect(kinds[1]).toEqual(new Set(['bag', 'design']));
		expect(kinds[2]).toEqual(new Set(['compare', 'bag', 'design']));
		expect(practice(1).some((s) => s.problem.type === 'design' && s.problem.target === 'verde' && s.problem.want === 'imposible')).toBe(true);
	});

	it('asks every class, never repeats an event in a Lesson, and only compares counts that differ by 2 or more', () => {
		for (let seed = 0; seed < 60; seed++) {
			const ps = practice(seed).map((s) => s.problem);
			const classes = new Set(ps.filter((p) => p.type !== 'compare' && p.type !== 'design').map(answerOf));
			expect(classes).toEqual(new Set([0, 1, 2]));
			for (const l of unitE4(seed).lessons) {
				const evs = l.steps.flatMap((s) => (s.kind === 'practice' && s.problem.type === 'event' ? [s.problem.event] : []));
				expect(new Set(evs).size).toBe(evs.length);
			}
			for (const p of [...ps, ...checkInE4(seed)])
				if (p.type === 'compare') {
					expect(Math.abs(p.balls[p.pair[0]] - p.balls[p.pair[1]])).toBeGreaterThanOrEqual(2);
					expect(p.pair[0]).not.toBe(p.pair[1]);
				}
		}
	});

	it('never asks in L1 an event its explore Steps already answered', () => {
		for (let seed = 0; seed < 60; seed++) {
			const l1 = unitE4(seed).lessons[0].steps;
			for (const s of l1) if (s.kind === 'practice' && s.problem.type === 'event') expect(EXPLORED).not.toContain(s.problem.event);
		}
	});

	it('never puts more balls in a bag than fit', () => {
		for (let seed = 0; seed < 60; seed++) {
			for (const p of [...practice(seed).map((s) => s.problem), ...checkInE4(seed)])
				if (p.type === 'bag' || p.type === 'compare') expect(total(p.balls)).toBeLessThanOrEqual(MAX_BALLS);
			for (const l of unitE4(seed).lessons)
				for (const s of l.steps) if (s.kind === 'explore' && s.widget) expect(total(s.widget.balls)).toBeLessThanOrEqual(MAX_BALLS);
		}
	});

	it('shows explore bags whose text matches them', () => {
		const ex = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'explore' && s.widget ? [s] : [])));
		expect(classifyBag(ex[0].widget!.balls, 'roja')).toBe(0);
		expect(classifyBag(ex[1].widget!.balls, 'azul')).toBe(2);
		expect(classifyBag(ex[2].widget!.balls, 'roja')).toBe(1);
		for (const s of ex) expect(total(s.widget!.balls)).toBeLessThanOrEqual(9);
	});

	it('uses no emoji or numbers as probabilities, and agrees in number and gender', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const t of allTexts(seed)) {
				expect(t).not.toMatch(/\p{Extended_Pictographic}/u);
				expect(t).not.toMatch(/%|\d\/\d/);
				expect(t, t).not.toMatch(/\b1 bolas\b|\b([02-9]|\d\d) bola\b/);
				expect(t, t).not.toMatch(/bolas (roja|azul|verde)\b|bola (rojas|azules|verdes)\b/);
				expect(t, t).not.toMatch(/undefined|NaN/);
			}
	});

	it('gives a hint naming the right class and a Refuerzo for every problem', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const p of [...practice(seed).map((s) => s.problem), ...checkInE4(seed)]) {
				expect(chance.refuerzo!(p)).not.toBeNull();
				if (p.type === 'event') expect(chance.worked(p)).toContain(EVENTS[p.event].why);
				if (p.type === 'compare') expect(chance.worked(p)).toContain(`bola ${COLOURS[answerOf(p)]}.`);
			}
	});
});

describe('checkInE4', () => {
	it('mixes every problem kind without repeats', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps = checkInE4(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(chance.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['event', 'bag', 'compare']));
		}
	});
});

describe('E4 unlocking', () => {
	it('has no Prerequisites and is built with a Reto', () => {
		expect(prerequisites('e4')).toEqual([]);
		expect(unitStatuses(new Set(['e4']), {}).e4).toBe('available');
		expect(BUILT.e4.activity).toBe(chance);
		expect(BUILT.e4.checkIn).toBeTypeOf('function');
	});
});
