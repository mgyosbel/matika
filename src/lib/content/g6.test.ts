import { describe, expect, it } from 'vitest';
import {
	askOf,
	caption,
	len,
	lados,
	optionLabels,
	perimeterActivity as act,
	sideLabel,
	workedPerimeter,
	type PerimeterDemo
} from '$lib/activities/perimeter/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import type { UnitMastery } from '$lib/progress/mastery';
import { lShape, offered, PERIMETER_MISTAKES, rect, shapeOf, wordOf, type PerimeterProblem, type Pt } from '$lib/math/perimeter';
import { BUILT } from './built';
import { checkInG6, CHECK_IN_SIZE, unitG6 } from './g6';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;

/** An independent reading of the drawn shape: axis-aligned sides, walked vertex to vertex. */
function truth(pts: Pt[]) {
	const ls = pts.map((a, i) => {
		const b = pts[(i + 1) % pts.length];
		expect(a[0] === b[0] || a[1] === b[1]).toBe(true);
		return Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
	});
	const total = ls.reduce((a, b) => a + b, 0);
	// Shoelace area: the squares inside.
	const area = Math.abs(pts.reduce((s, a, i) => s + a[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * a[1], 0)) / 2;
	return { ls, total, area };
}

function rightAnswer(p: PerimeterProblem): number {
	const { ls, total } = truth(shapeOf(p));
	if (p.type === 'missing') return ls[p.hide];
	return total;
}

const unitOfP = (p: PerimeterProblem) => (p.type === 'grid' || p.type === 'ruler' ? 'cm' : p.unit);

describe('unitG6', () => {
	const unit = unitG6(42);
	const steps = unit.lessons.flatMap((l) => l.steps);
	const practice = steps.flatMap((s) => (s.kind === 'practice' ? [s] : []));
	const problems = [
		...practice.map((s) => s.problem),
		...[1, 7, 100, 555, 9001].flatMap(checkInG6),
		...[3, 4, 5, 6, 7].flatMap((s) => unitG6(s).lessons.flatMap((l) => l.steps.flatMap((x) => (x.kind === 'practice' ? [x.problem] : []))))
	];
	const demos = steps.flatMap((s) => (s.kind === 'explore' && s.widget ? [s.widget] : []));
	const refuerzos = problems.flatMap((p) => {
		const r = act.refuerzo?.(p);
		return r?.kind === 'explore' && r.widget ? [{ text: r.text, widget: r.widget }] : [];
	});
	const panels = (ws: PerimeterDemo[]) => ws.flatMap((w) => w.panels);
	const tries = (p: PerimeterProblem) => (p.type === 'word' ? offered(p) : Array.from({ length: 100 }, (_, i) => i));
	const wrongs = (p: PerimeterProblem) => tries(p).filter((a) => !act.isCorrect(p, a));
	const hints = problems.flatMap((p) => wrongs(p).flatMap((a) => SUPPORTS.map((s) => act.hint(p, act.diagnose(p, { answer: a, support: s, work: [] }), s))));
	const texts = [
		...steps.map((s) => s.text),
		...problems.map(workedPerimeter),
		...problems.map(askOf),
		...problems.flatMap((p) => optionLabels(p).map((o) => o.label)),
		...refuerzos.map((r) => r.text),
		...panels([...demos, ...refuerzos.map((r) => r.widget)]).map(caption),
		...hints
	];

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson and has Paper Steps', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			expect(ranks).toContain(1);
			expect(ranks).toContain(2);
		}
		const paper = practice.filter((s) => s.support === 'paper');
		expect(paper.length).toBeGreaterThanOrEqual(1);
		for (const s of paper) expect(s.text).toMatch(/cuaderno.*cuadritos/);
	});

	it('asks every problem type, L-shapes and every story included', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['walk', 'ruler', 'grid', 'equal', 'missing', 'word']));
		expect(practice.some((s) => s.problem.type === 'grid' && s.problem.pts.length === 6)).toBe(true);
		expect(new Set(practice.flatMap((s) => (s.problem.type === 'word' ? [s.problem.story] : [])))).toEqual(new Set(['valla', 'marco', 'cinta']));
	});

	it('computes every answer from the drawn vertices', () => {
		for (const p of problems) {
			const right = rightAnswer(p);
			if (p.type === 'word') expect(wordOf(offered(p).find((v) => act.isCorrect(p, v))!)).toEqual({ n: right, unit: p.unit });
			else expect(act.isCorrect(p, right)).toBe(true);
		}
	});

	it('keeps perimeters within S4 range', () => {
		for (const p of problems) expect(truth(shapeOf(p)).total).toBeLessThanOrEqual(60);
	});

	it('offers word problems the same 4 options, the answer once, never a right answer as a wrong one', () => {
		for (const p of problems.filter((p) => p.type === 'word')) {
			const o = optionLabels(p);
			expect(o).toHaveLength(4);
			expect(o.filter((x) => act.isCorrect(p, x.value))).toHaveLength(1);
			expect(new Set(o.map((x) => x.label)).size).toBe(4);
		}
		for (const p of problems) expect(optionLabels(p).length === 0 || optionLabels(p).length === 4).toBe(true);
	});

	it('has a true, emoji-free hint for every wrong answer at every support level', () => {
		for (const p of problems) {
			const { ls, total, area } = truth(shapeOf(p));
			for (const a of wrongs(p))
				for (const support of SUPPORTS) {
					const m = act.diagnose(p, { answer: a, support, work: [] });
					expect(PERIMETER_MISTAKES).toContain(m);
					const h = act.hint(p, m, support);
					expect(h.length).toBeGreaterThan(20);
					const n = p.type === 'word' ? wordOf(a).n : a;
					if (m === 'perimeter:area') expect(p.type === 'grid' && n === area).toBe(true);
					if (m === 'perimeter:corners') expect(p.type === 'grid' && n === total + 4).toBe(true);
					if (m === 'perimeter:side-missed') expect(ls.some((l) => n === total - l)).toBe(true);
					if (m === 'perimeter:side-twice') expect(ls.some((l) => n === total + l)).toBe(true);
					if (m === 'perimeter:half') expect(ls.length === 4 && n === ls[0] + ls[1]).toBe(true);
					if (m === 'perimeter:half-and-mixed-units')
						expect(p.type === 'word' && ls.length === 4 && n === ls[0] + ls[1] && wordOf(a).unit !== p.unit).toBe(true);
					if (m === 'perimeter:one-side') expect(ls).toContain(n);
					if (m === 'perimeter:mixed-units') expect(p.type === 'word' && n === total && wordOf(a).unit !== p.unit).toBe(true);
					if (m === 'perimeter:missing-sum') expect(p.type === 'missing' && n === total - ls[p.hide]).toBe(true);
					if (m === 'perimeter:missing-total') expect(p.type === 'missing' && n === total).toBe(true);
					if (/tiene \d+\u00a0lados/.test(h)) expect(h).toContain(lados(ls.length));
					if (/ en (cm|m),/.test(h)) expect(h).toContain(` en ${unitOfP(p)},`);
				}
		}
	});

	it('diagnoses the issue’s mistakes', () => {
		const seen = new Set<string>();
		for (const p of problems) for (const a of wrongs(p)) seen.add(act.diagnose(p, { answer: a, support: 'independent', work: [] }));
		for (const m of PERIMETER_MISTAKES) expect(seen).toContain(m);
	});

	it('worked explanations end on the right length with its unit', () => {
		for (const p of problems) expect(workedPerimeter(p)).toContain(len(rightAnswer(p), unitOfP(p)));
	});

	it('says 1 cm and 1 lado in the singular', () => {
		expect(len(1, 'cm')).toBe('1\u00a0cm');
		expect(lados(1)).toBe('1\u00a0lado');
		expect(lados(6)).toBe('6\u00a0lados');
		expect(texts.join('\n')).not.toMatch(/\b1\u00a0lados|\b1 lados|\b1 centímetros|\b1 metros/);
	});

	it('never uses emoji', () => {
		expect(texts.join('\n')).not.toMatch(EMOJI);
	});

	it('offers a Refuerzo for every problem', () => {
		for (const p of problems) expect(act.refuerzo?.(p)).toMatchObject({ kind: 'explore' });
	});

	it('captions demo panels from the shape', () => {
		expect(caption({ pts: rect(5, 3), unit: 'cm', show: 'sides' })).toBe('5 + 3 + 5 + 3 = 16\u00a0cm');
		expect(caption({ pts: lShape(5, 4, 2, 2), unit: 'cm', show: 'grid' })).toMatch(/^18 lados de cuadrito/);
		expect(caption({ pts: rect(4, 3), unit: 'cm', show: 'cells' })).toMatch(/^12 cuadritos dentro/);
	});

	it('guides the walk only on Guided Steps', () => {
		const p: PerimeterProblem = { type: 'walk', pts: rect(4, 2), unit: 'm' };
		expect(act.guide?.(p, { support: 'guided', work: [] })).toMatch(/Toca/);
		expect(act.guide?.(p, { support: 'independent', work: [] })).toBeNull();
	});

	it('names opposite sides of a rectangle uniquely', () => {
		const r = rect(5, 3);
		const labels = [0, 1, 2, 3].map((i) => sideLabel(r, i, 'cm'));
		expect(new Set(labels).size).toBe(4);
		expect(labels).toEqual(['arriba 5\u00a0cm', 'derecha 3\u00a0cm', 'abajo 5\u00a0cm', 'izquierda 3\u00a0cm']);
	});
});

describe('G6 in the curriculum', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs G2, M2 and S4 Completed', () => {
		expect(
			prerequisites('g6')
				.map((p) => p.unit)
				.sort()
		).toEqual(['g2', 'm2', 's4']);
		const built = new Set(['g2', 'm2', 's4', 'g6']);
		expect(unitStatuses(built, { g2: m('completed'), m2: m('completed'), s4: m('in-progress') }).g6).toBe('locked');
		expect(unitStatuses(built, { g2: m('completed'), m2: m('completed'), s4: m('completed') }).g6).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.g6.activity).toBe(act);
		expect(BUILT.g6.unit(1).id).toBe('g6');
		expect(BUILT.g6.checkIn).toBeTypeOf('function');
	});
});

describe('checkInG6', () => {
	it('mixes the problem kinds without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInG6(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(act.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBe(6);
		}
	});
});
