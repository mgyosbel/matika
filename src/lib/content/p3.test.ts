import { describe, expect, it } from 'vitest';
import { inverse, promptText } from '$lib/activities/inverse/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOf, INVERSE_MISTAKES, inverseFalseEqualities, type InverseProblem } from '$lib/math/inverse';
import type { UnitMastery } from '$lib/progress/mastery';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { checkInP3, CHECK_IN_SIZE, unitP3 } from './p3';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitP3(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitP3(seed).lessons) {
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind !== 'practice') continue;
			const p = s.problem;
			texts.push(promptText(p));
			texts.push(inverse.worked(p));
			const r = inverse.refuerzo?.(p);
			if (r) texts.push(r.text);
			for (const m of INVERSE_MISTAKES) {
				for (const sup of SUPPORTS) texts.push(inverse.hint(p, m, sup));
			}
		}
	}
	for (const p of checkInP3(seed)) {
		texts.push(promptText(p));
		texts.push(inverse.worked(p));
	}
	return texts;
}

describe('unitP3', () => {
	const unit = unitP3(42);

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.id).toBe('p3');
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore to paper', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			for (const r of [1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('teaches add/sub families → mul/div families → checking → missing numbers', () => {
		const types = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : []))));
		expect(types[0]).toEqual(new Set(['family-pick', 'family-fact']));
		expect(types[1]).toEqual(new Set(['family-pick', 'family-fact']));
		expect(types[2]).toEqual(new Set(['check-choose', 'check-verify']));
		expect(types[3]).toEqual(new Set(['missing']));

		// All 8 missing forms are taught in Lesson 4.
		const forms = new Set(unit.lessons[3].steps.flatMap((s) => (s.kind === 'practice' && s.problem.type === 'missing' ? [s.problem.form] : [])));
		expect(forms).toEqual(new Set(['add-left', 'add-right', 'sub-left', 'sub-right', 'mul-left', 'mul-right', 'div-left', 'div-right']));
	});

	it('uses Spain notation (: and real minus −), never ÷ or ASCII minus, no emoji, and no false equalities', () => {
		const texts = new Set<string>();
		for (let seed = 0; seed < 30; seed++) for (const t of allTexts(seed)) texts.add(t);
		expect([...texts].filter((t) => inverseFalseEqualities(t).length > 0)).toEqual([]);
		expectNoMatch(texts, /\p{Extended_Pictographic}/u, /÷/, /(?<=\d|\?)\s*-\s*(?=\d|\?)/);
	});

	it('keeps choice options unambiguous and includes 2-digit S6 sums/differences', () => {
		let sawTwoDigit = false;
		for (let seed = 0; seed < 20; seed++) {
			for (const s of practice(seed)) {
				const p = s.problem;
				if (p.family === 'addsub' && p.a >= 10 && p.b >= 10) sawTwoDigit = true;
				if (p.type === 'family-pick' || p.type === 'check-choose') {
					const labels = p.options.map((o) => o.label);
					expect(new Set(labels).size).toBe(labels.length);
					expect(p.options.filter((o) => o.mistake === null)).toHaveLength(1);
					expect(answerOf(p)).toBeGreaterThanOrEqual(0);
					for (const l of labels) {
						expect(l).not.toContain('÷');
						expect(l).not.toContain('-');
					}
				}
			}
		}
		expect(sawTwoDigit).toBe(true);
	});

	it('provides a Refuerzo Step for every Practice problem', () => {
		for (const s of practice(42)) {
			const r = inverse.refuerzo?.(s.problem);
			expect(r).toBeTruthy();
			expect(r?.kind).toBe('explore');
		}
	});
});

describe('checkInP3', () => {
	it('returns 8 mixed problems without repeats covering every problem type', () => {
		for (let seed = 0; seed < 20; seed++) {
			const ps: InverseProblem[] = checkInP3(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(inverse.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['family-pick', 'family-fact', 'check-choose', 'check-verify', 'missing']));
			for (const p of ps) expect(promptText(p).length).toBeGreaterThan(5);
		}
	});
});

describe('P3 unlocking', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs S6 and X5 Completed', () => {
		expect(prerequisites('p3')).toEqual([
			{ unit: 's6', mastered: false },
			{ unit: 'x5', mastered: false }
		]);
		const built = new Set(['s6', 'x5', 'p3']);
		expect(unitStatuses(built, { s6: m('completed'), x5: m('in-progress') }).p3).toBe('locked');
		expect(unitStatuses(built, { s6: m('in-progress'), x5: m('completed') }).p3).toBe('locked');
		expect(unitStatuses(built, { s6: m('completed'), x5: m('completed') }).p3).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.p3.activity).toBe(inverse);
		expect(BUILT.p3.unit(1).id).toBe('p3');
		expect(BUILT.p3.checkIn).toBeTypeOf('function');
	});
});
