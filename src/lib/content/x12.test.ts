import { describe, expect, it } from 'vitest';
import { answerOf, isTwo, muldiv, type MulDivProblem } from '$lib/activities/muldiv/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOfMulDiv, MULDIV_MISTAKES, mulDivParts, OP_OPTIONS, twoMid, twoParts } from '$lib/math/muldiv';
import type { UnitMastery } from '$lib/progress/mastery';
import { BUILT } from './built';
import { checkInX12, CHECK_IN_SIZE, unitX12 } from './x12';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitX12(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX12(seed)];
const EMOJI = /\p{Extended_Pictographic}/u;

/** Every wrong answer worth trying: each other operation, and numbers near and around the story's. */
function wrongAnswers(p: MulDivProblem): { answer: number; work: number | null }[] {
	if (p.task === 'op')
		return OP_OPTIONS.map((_, i) => i)
			.filter((i) => i !== answerOf(p))
			.map((answer) => ({ answer, work: null }));
	const out: { answer: number; work: number | null }[] = [];
	for (let n = 0; n <= 120; n++) if (n !== answerOf(p)) out.push({ answer: n, work: null });
	if (p.task === 'steps') {
		const m = twoMid(p.story);
		for (const o of out) o.work = m;
		out.push({ answer: answerOf(p), work: m + 1 });
	}
	return out;
}

function textsOf(p: MulDivProblem): string[] {
	const t = [muldiv.worked(p)];
	for (const m of MULDIV_MISTAKES) for (const sup of SUPPORTS) t.push(muldiv.hint(p, m, sup));
	const r = muldiv.refuerzo!(p);
	if (r) t.push(r.text);
	t.push(isTwo(p) ? Object.values(twoParts(p.story)).flat().join(' ') : Object.values(mulDivParts(p.story)).flat().join(' '));
	return t;
}

describe('unitX12', () => {
	const unit = unitX12(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x12');
		expect(unit.lessons).toHaveLength(4);
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			for (const r of [0, 1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('goes equal groups and division → veces and la mitad → choosing the operation → two steps', () => {
		const kinds = unit.lessons.map(
			(l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [isTwo(s.problem) ? s.problem.task : `${s.problem.task}:${s.problem.story.type}`] : [])))
		);
		expect(kinds[0]).toEqual(new Set(['solve:groups', 'solve:share', 'solve:group']));
		expect(kinds[1]).toEqual(new Set(['solve:times', 'solve:half']));
		expect([...kinds[2]].some((k) => k.startsWith('op:'))).toBe(true);
		expect(kinds[3]).toEqual(new Set(['steps', 'whole']));
	});

	it('is tracked, registered and locked until S9 and X5 are Completed', () => {
		expect(BUILT.x12.checkIn).toBeDefined();
		expect(BUILT.x12.activity.id).toBe('muldiv');
		expect(checkInX12(1)).toHaveLength(CHECK_IN_SIZE);
		expect(prerequisites('x12')).toEqual([
			{ unit: 's9', mastered: false },
			{ unit: 'x5', mastered: false }
		]);
		const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });
		const built = new Set(['s9', 'x5', 'x12']);
		expect(unitStatuses(built, { s9: m('completed') }).x12).toBe('locked');
		expect(unitStatuses(built, { s9: m('completed'), x5: m('completed') }).x12).toBe('available');
	});

	it('keeps every division exact and every number within the tables', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) {
				const ans = answerOf(p);
				expect(Number.isInteger(ans)).toBe(true);
				if (!isTwo(p) && p.task === 'solve') expect(ans).toBe(answerOfMulDiv(p.story));
				if (!isTwo(p)) expect(Math.max(p.story.a, p.story.b)).toBeLessThanOrEqual(81);
			}
	});

	it('offers the four signs in the same order whatever the answer, one of them right', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed))
				if (p.task === 'op') {
					expect(OP_OPTIONS).toEqual(['+', '-', '×', ':']);
					expect(OP_OPTIONS.filter((_, i) => muldiv.isCorrect(p, i))).toHaveLength(1);
				}
	});

	it('never asks for the operation of an «el doble» story, where + is right too', () => {
		for (let seed = 0; seed < 300; seed++)
			for (const p of problems(seed))
				if (p.task === 'op') {
					if (p.story.type === 'times') expect(p.story.b).toBeGreaterThan(2);
					expect(mulDivParts(p.story).statement).not.toMatch(/el doble/);
				}
	});

	it('gives a hint for every wrong answer that never gives the answer, at every support level, and a Refuerzo', () => {
		for (let seed = 0; seed < 10; seed++)
			for (const p of problems(seed)) {
				const ans = answerOf(p);
				for (const w of wrongAnswers(p))
					for (const sup of SUPPORTS) {
						const h = muldiv.hint(p, muldiv.diagnose(p, { support: sup, ...w }), sup);
						if (p.task === 'op') expect(h).not.toMatch(/multiplic|divid|[×:] \d/);
						else expect(h).not.toMatch(new RegExp(`(^|[^\\d])${ans}([^\\d]|$)`));
						// Only an operation Step has its bars on screen at every support level.
						if (p.task !== 'op') expect(h).not.toMatch(/barra|dibujo|trozo/i);
					}
				const r = muldiv.refuerzo!(p);
				expect(r?.kind === 'explore' && r.widget).toBeTruthy();
			}
	});

	it('diagnoses every mistake somewhere, each with its own hint', () => {
		const seen = new Set<string>();
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed)) for (const w of wrongAnswers(p)) seen.add(muldiv.diagnose(p, { support: 'independent', ...w }));
		for (const m of MULDIV_MISTAKES) expect(seen).toContain(m);
		const p = problems(1).find((x) => x.task === 'solve' && x.story.type === 'times')!;
		const hints = MULDIV_MISTAKES.slice(0, 7).map((m) => muldiv.hint(p, m, 'independent'));
		expect(new Set(hints).size).toBe(hints.length);
	});

	it('gives a Worked explanation that ends at the answer sentence', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				const w = muldiv.worked(p);
				if (p.task === 'op') expect(w).toMatch(/La operación es la (multiplicación|división): \d+ [×:] \d+\.$/);
				else expect(w).toMatch(new RegExp(`= ${answerOf(p)}\\. [^\\d]*${answerOf(p)} [a-záéíóúñ ]+\\.$`));
			}
	});

	it('agrees in number and gender, and uses no emoji', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed))
				for (const t of textsOf(p)) {
					expect(t).not.toMatch(EMOJI);
					expect(t).not.toMatch(/\b1 (cromos|niños|canicas|lápices|huevos|cajas|equipos|páginas|pegatinas|palomas)\b/);
					expect(t).not.toMatch(/veces más/);
					expect(t).not.toMatch(/÷/);
				}
		for (const l of unit.lessons) for (const s of l.steps) expect(s.text).not.toMatch(EMOJI);
	});
});
