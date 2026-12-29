import { describe, expect, it } from 'vitest';
import {
	areaActivity as act,
	askOf,
	optionLabels,
	panelAria,
	panelCaption,
	visualAskAria,
	visualAskOf,
	workedArea,
	type AreaDemo
} from '$lib/activities/area/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { AREA_MISTAKES, answerOf, areaOf, numericArea, offered, rect, rightTri, sayArea, wordOf, type AreaProblem } from '$lib/math/area';
import type { UnitMastery } from '$lib/progress/mastery';
import { BUILT } from './built';
import { CHECK_IN_SIZE, checkInG11, unitG11 } from './g11';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;

/** Independent area calculation for verification against the drawn problem. */
function expectedArea(p: AreaProblem): number {
	switch (p.type) {
		case 'grid':
			return Math.abs(p.pts.reduce((s, a, i) => s + a[0] * p.pts[(i + 1) % p.pts.length][1] - p.pts[(i + 1) % p.pts.length][0] * a[1], 0)) / 2;
		case 'rectangle':
		case 'word':
			return p.base * p.height;
		case 'square':
			return p.side * p.side;
		case 'triangle':
			return (p.base * p.height) / 2;
	}
}

describe('unitG11', () => {
	const unit = unitG11(42);
	const steps = unit.lessons.flatMap((l) => l.steps);
	const practice = steps.flatMap((s) => (s.kind === 'practice' ? [s] : []));
	const problems = [
		...practice.map((s) => s.problem),
		...[1, 7, 100, 555, 9001].flatMap(checkInG11),
		...[3, 4, 5, 6, 7].flatMap((s) => unitG11(s).lessons.flatMap((l) => l.steps.flatMap((x) => (x.kind === 'practice' ? [x.problem] : []))))
	];
	const demos = steps.flatMap((s) => (s.kind === 'explore' && s.widget ? [s.widget] : []));
	const refuerzos = problems.flatMap((p) => {
		const r = act.refuerzo?.(p);
		return r?.kind === 'explore' && r.widget ? [{ text: r.text, widget: r.widget }] : [];
	});
	const panels = (ws: AreaDemo[]) => ws.flatMap((w) => w.panels);

	const tries = (p: AreaProblem) => {
		if (p.type === 'word') return offered(p);
		const a = numericArea(p);
		return Array.from(
			new Set([
				a - 1,
				a + 1,
				a + 2,
				1,
				2,
				5,
				10,
				12,
				16,
				20,
				24,
				30,
				36,
				40,
				p.type === 'triangle' ? p.base * p.height : 99,
				p.type === 'rectangle' ? p.base + p.height : 98,
				p.type === 'rectangle' ? 2 * (p.base + p.height) : 97,
				p.type === 'square' ? 4 * p.side : 96,
				p.type === 'square' ? p.side + p.side : 95,
				p.type === 'triangle' ? p.base + p.height : 94,
				p.type === 'triangle' ? 2 * (p.base + p.height) : 93
			])
		);
	};
	const wrongs = (p: AreaProblem) => tries(p).filter((a) => !act.isCorrect(p, a));
	const hints = problems.flatMap((p) => wrongs(p).flatMap((a) => SUPPORTS.map((s) => act.hint(p, act.diagnose(p, { answer: a, support: s, work: null }), s))));

	const spokenTexts = [
		...steps.map((s) => s.text),
		...problems.map(askOf),
		...problems.map(visualAskAria),
		...problems.map(workedArea),
		...refuerzos.map((r) => r.text),
		...panels([...demos, ...refuerzos.map((r) => r.widget)]).map(panelAria),
		...problems.flatMap((p) => optionLabels(p).map((o) => o.aria)),
		...hints,
		act.checkInText
	];
	const allTexts = [
		...spokenTexts,
		...problems.map(visualAskOf),
		...problems.flatMap((p) => optionLabels(p).map((o) => o.label)),
		...panels([...demos, ...refuerzos.map((r) => r.widget)]).map(panelCaption)
	];

	it('has 4 Lessons of 8–15 Steps fading support with Paper Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			expect(ranks).toContain(1);
			expect(ranks).toContain(2);
		}
		const paper = practice.filter((s) => s.support === 'paper');
		expect(paper.length).toBeGreaterThanOrEqual(1);
		for (const s of paper) expect(s.text).toMatch(/cuaderno/);
	});

	it('covers every problem type, half squares, L-shapes, both triangle styles and every story', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['grid', 'rectangle', 'square', 'triangle', 'word']));
		expect(practice.some((s) => s.problem.type === 'grid' && s.problem.pts.length === 6)).toBe(true);
		expect(practice.some((s) => s.problem.type === 'grid' && s.problem.pts.length !== 4 && s.problem.pts.length !== 6)).toBe(true);
		expect(new Set(practice.flatMap((s) => (s.problem.type === 'triangle' ? [s.problem.style] : [])))).toEqual(new Set(['right', 'iso']));
		expect(new Set(practice.flatMap((s) => (s.problem.type === 'word' ? [s.problem.story] : [])))).toEqual(
			new Set(['cesped', 'alfombra', 'cartulina', 'pegatina'])
		);
	});

	it('grades every problem accurately against independent area calculation', () => {
		for (const p of problems) {
			const right = expectedArea(p);
			if (p.type === 'word') {
				const picked = offered(p).find((v) => act.isCorrect(p, v))!;
				expect(wordOf(picked)).toEqual({ n: right, unit: p.unit });
			} else {
				expect(act.isCorrect(p, right)).toBe(true);
				expect(answerOf(p)).toBe(right);
			}
		}
	});

	it('uses Spain colon division notation and never ÷', () => {
		expect(allTexts.join('\n')).not.toContain('÷');
		expect(workedArea({ type: 'triangle', base: 6, height: 4, unit: 'cm', style: 'right' })).toContain(': 2');
		expect(panelCaption({ kind: 'triangle', base: 6, height: 4, unit: 'cm', style: 'iso' })).toContain(': 2');
	});

	it('never puts raw superscript ² in TTS / spoken texts, and uses cm²/m² in visual UI', () => {
		for (const t of spokenTexts) expect(t).not.toContain('²');
		expect(optionLabels({ type: 'word', story: 'cesped', base: 6, height: 4, unit: 'm' }).map((o) => o.label)).toContain('24\u00a0m²');
		expect(panelCaption({ kind: 'area', pts: rect(4, 3), unit: 'cm' })).toContain('12\u00a0cm²');
		expect(panelCaption({ kind: 'area', pts: rightTri(4, 4), unit: 'cm' })).toContain('8\u00a0cm²');
	});

	it('uses proper Spanish singular/plural and never uses device emoji', () => {
		const joined = allTexts.join('\n');
		expect(joined).not.toMatch(EMOJI);
		expect(joined).not.toMatch(/\b1\u00a0cuadritos|\b1 cuadritos|\b1 centímetros|\b1 metros|\b1 medios cuadritos|\b1 enteros/);
		expect(joined).not.toMatch(/\bun área pequeño|\bel área medido|\bese es el área/);
		expect(sayArea(1, 'cm')).toBe('1 centímetro cuadrado');
		expect(sayArea(1, 'm')).toBe('1 metro cuadrado');
	});

	it('diagnoses every mistake id with true hints at every support level', () => {
		const seen = new Set<string>();
		for (const p of problems) {
			for (const a of wrongs(p)) {
				const m = act.diagnose(p, { answer: a, support: 'independent', work: null });
				expect(AREA_MISTAKES).toContain(m);
				seen.add(m);
				for (const s of SUPPORTS) {
					const h = act.hint(p, m, s);
					expect(h.length).toBeGreaterThan(20);
					expect(h).not.toContain('²');
				}
			}
		}
		for (const m of AREA_MISTAKES) expect(seen).toContain(m);
	});

	it('gives triangle-specific hints mentioning triángulo and dividing by 2', () => {
		const tri: AreaProblem = { type: 'triangle', base: 6, height: 4, unit: 'cm', style: 'iso' };
		const added = act.hint(tri, act.diagnose(tri, { answer: 10, support: 'independent', work: null }), 'independent');
		expect(added).toMatch(/triángulo/i);
		expect(added).not.toMatch(/rectángulo/i);
		expect(added).toMatch(/divide entre 2/i);

		const perim = act.hint(tri, act.diagnose(tri, { answer: 20, support: 'independent', work: null }), 'independent');
		expect(perim).toMatch(/triángulo/i);
		expect(perim).toMatch(/rectángulo que envuelve/i);
		expect(perim).toMatch(/divide entre 2/i);

		const forgotHalf = act.hint(tri, act.diagnose(tri, { answer: 24, support: 'independent', work: null }), 'independent');
		expect(forgotHalf).toMatch(/triángulo/i);
		expect(forgotHalf).toMatch(/divide entre 2/i);
	});

	it('offers 4 distinct options on word problems with the right answer once', () => {
		for (const p of problems.filter((x) => x.type === 'word')) {
			const o = optionLabels(p);
			expect(o).toHaveLength(4);
			expect(o.filter((x) => act.isCorrect(p, x.value))).toHaveLength(1);
			expect(new Set(o.map((x) => x.label)).size).toBe(4);
		}
		for (const p of problems) {
			expect(optionLabels(p).length === 0 || optionLabels(p).length === 4).toBe(true);
		}
	});

	it('offers a Refuerzo for every problem and non-empty worked explanations ending on the right area', () => {
		for (const p of problems) {
			expect(act.refuerzo?.(p)).toMatchObject({ kind: 'explore' });
			expect(workedArea(p)).toContain(sayArea(expectedArea(p), p.unit));
		}
	});

	it('gives every demo panel an accurate caption', () => {
		expect(panelCaption({ kind: 'rect', base: 5, height: 3, unit: 'cm' })).toBe('Área: 5 × 3 = 15\u00a0cm²');
		expect(panelCaption({ kind: 'square', side: 3, unit: 'm' })).toBe('Área: 3 × 3 = 9\u00a0m²');
		expect(panelCaption({ kind: 'triangle', base: 6, height: 4, unit: 'cm', style: 'right' })).toBe('Área: (6 × 4) : 2 = 12\u00a0cm²');
		expect(panelCaption({ kind: 'area', pts: rect(4, 3), unit: 'cm' })).toBe('Área: 12\u00a0cuadritos = 12\u00a0cm²');
		expect(panelCaption({ kind: 'perimeter', pts: rect(4, 3), unit: 'cm' })).toBe('Perímetro: solo el borde (14\u00a0cm)');
		expect(areaOf(rect(4, 3))).toBe(12);
	});
});

describe('G11 in the curriculum', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs G6 and X7 Completed', () => {
		expect(
			prerequisites('g11')
				.map((p) => p.unit)
				.sort()
		).toEqual(['g6', 'x7']);
		const built = new Set(['g6', 'x7', 'g11']);
		expect(unitStatuses(built, { g6: m('completed'), x7: m('in-progress') }).g11).toBe('locked');
		expect(unitStatuses(built, { g6: m('in-progress'), x7: m('completed') }).g11).toBe('locked');
		expect(unitStatuses(built, { g6: m('completed'), x7: m('completed') }).g11).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.g11.activity).toBe(act);
		expect(BUILT.g11.unit(1).id).toBe('g11');
		expect(BUILT.g11.checkIn).toBeTypeOf('function');
	});
});

describe('checkInG11', () => {
	it('mixes all problem types without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInG11(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(act.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBe(5);
		}
	});
});
