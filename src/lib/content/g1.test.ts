import { describe, expect, it } from 'vitest';
import { position } from '$lib/activities/position/activity';
import { answerOf, clearOf, holds, RELATIONS, simulate } from '$lib/math/position';
import { BUILT } from './built';
import { checkInG1, CHECK_IN_SIZE, unitG1 } from './g1';

const EMOJI = /\p{Extended_Pictographic}/u;

describe('unitG1', () => {
	const unit = unitG1(42);
	const steps = unit.lessons.flatMap((l) => l.steps);
	const practice = steps.flatMap((s) => (s.kind === 'practice' ? [s] : []));

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore on, and ends with a Paper route', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			expect(ranks).toContain(1);
			expect(ranks).toContain(2);
		}
		const last = unit.lessons[3].steps.at(-1)!;
		expect(last).toMatchObject({ kind: 'practice', support: 'paper', problem: { type: 'route' } });
		expect(last.text).toMatch(/cuaderno/);
	});

	it('asks every relation, both points of view and routes', () => {
		const asked = new Set(
			practice.flatMap(({ problem: p }) => (p.type === 'where' ? [RELATIONS[answerOf(p)]] : p.type === 'which' ? [p.rel] : []))
		);
		expect(asked).toEqual(new Set(RELATIONS));
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['where', 'which', 'hand', 'route']));
	});

	it('is true to its pictures: clear scenes, one right option, routes ending where the simulation does', () => {
		for (const { problem: p } of practice) {
			if (p.type === 'where') {
				expect(clearOf(p.scene)).toBe(true);
				expect(p.options.filter((o) => holds(p.scene, p.item, p.ref, o))).toHaveLength(1);
			}
			if (p.type === 'which') {
				expect(clearOf(p.scene)).toBe(true);
				expect(p.options.filter((i) => holds(p.scene, i, p.ref, p.rel))).toHaveLength(1);
			}
			if (p.type === 'route') expect(p.options[answerOf(p)]).toEqual(simulate(p.route).cell);
		}
		for (const s of steps) if (s.kind === 'explore' && s.widget?.type === 'scene') expect(clearOf(s.widget.scene)).toBe(true);
	});

	it('says left and right are from the viewer, and flags the character point of view as harder', () => {
		for (const s of practice) {
			const p = s.problem;
			const lr = (p.type === 'where' || p.type === 'which') && p.scene.anchor.kind === 'estanteria';
			if (lr) expect(s.text).toMatch(/desde donde estás tú/);
			if (p.type === 'hand') expect(s.text).toMatch(/^Más difícil/);
		}
		const firstHand = steps.findIndex((s) => s.kind === 'practice' && s.problem.type === 'hand');
		const lastSide = steps.findLastIndex((s) => s.kind === 'practice' && s.problem.type !== 'hand' && 'scene' in s.problem && s.problem.scene.anchor.kind === 'estanteria');
		expect(firstHand).toBeGreaterThan(lastSide);
	});

	it('uses no emoji', () => {
		for (const s of steps) expect(s.text).not.toMatch(EMOJI);
		for (const { problem: p } of practice) {
			expect(position.worked(p)).not.toMatch(EMOJI);
			for (const m of position.mistakes) expect(position.hint(p, m, 'guided')).not.toMatch(EMOJI);
		}
	});
});

describe('checkInG1', () => {
	it('mixes the problem types without repeats, from the viewer only', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInG1(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(position.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['where', 'which', 'route']));
		}
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.g1.unit(1).id).toBe('g1');
		expect(BUILT.g1.checkIn).toBeTypeOf('function');
	});
});
