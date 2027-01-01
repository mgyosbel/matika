import { describe, expect, it } from 'vitest';
import { caption, countOf, polygons, theTriangle, workedPolygons, type PolygonsDemo } from '$lib/activities/polygons/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import type { UnitMastery } from '$lib/progress/mastery';
import {
	isClearFigure,
	offered,
	POLYGONS_MISTAKES,
	quadOf,
	QUAD_NAME,
	QUADS,
	TRI_ANGLES,
	TRI_SIDES,
	YES,
	type Figure,
	type PolygonsProblem,
	type Pt
} from '$lib/math/polygons';
import { BUILT } from './built';
import { checkInG8, CHECK_IN_SIZE, unitG8 } from './g8';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;

/**
 * An independent truth table: what is true of a figure, worked out here from its vertices with
 * plain vector maths and the textbook definitions, without the Activity's geometry.
 */
function truths(f: Figure) {
	const p = f.pts;
	const n = p.length;
	const side = (i: number): Pt => [p[(i + 1) % n][0] - p[i][0], p[(i + 1) % n][1] - p[i][1]];
	const len = (v: Pt) => Math.hypot(v[0], v[1]);
	const lens = p.map((_, i) => len(side(i)));
	const same = (a: number, b: number) => Math.abs(a - b) < 0.01 * Math.max(a, b);
	const cos = p.map((_, i) => {
		const a = side((i + n - 1) % n);
		const b = side(i);
		return -(a[0] * b[0] + a[1] * b[1]) / (len(a) * len(b));
	});
	const turns = p.map((_, i) => {
		const a = side((i + n - 1) % n);
		const b = side(i);
		return Math.sign(a[0] * b[1] - a[1] * b[0]);
	});
	const convex = turns.every((t) => t === turns[0]);
	const right = (i: number) => Math.abs(cos[i]) < Math.sin((0.5 * Math.PI) / 180);
	const parallel = (i: number, j: number) => {
		const a = side(i);
		const b = side(j);
		return Math.abs(a[0] * b[1] - a[1] * b[0]) / (len(a) * len(b)) < Math.sin((0.5 * Math.PI) / 180);
	};
	const sidesEqual = lens.every((l) => same(l, lens[0]));
	const anglesEqual = convex && cos.every((c) => Math.abs(c - cos[0]) < 0.01);
	const equalPairs = n === 3 ? [same(lens[0], lens[1]), same(lens[1], lens[2]), same(lens[0], lens[2])].filter(Boolean).length : 0;
	const pairs = n === 4 ? [parallel(0, 2), parallel(1, 3)].filter(Boolean).length : 0;
	const allRight = n === 4 && p.every((_, i) => right(i));
	const quad: Record<string, boolean> = {
		cuadrado: allRight && sidesEqual,
		rectangulo: allRight,
		rombo: n === 4 && pairs === 2 && sidesEqual,
		romboide: pairs === 2 && !allRight && !sidesEqual,
		trapecio: pairs === 1,
		trapezoide: n === 4 && pairs === 0
	};
	return {
		polygon: !f.open && f.curved === undefined,
		n,
		regular: sidesEqual && anglesEqual,
		triSides: { equilatero: equalPairs === 3, isosceles: equalPairs === 1, escaleno: equalPairs === 0 } as Record<string, boolean>,
		triAngles: {
			rectangulo: p.some((_, i) => right(i)),
			obtusangulo: p.some((_, i) => !right(i) && cos[i] < 0),
			acutangulo: p.every((_, i) => !right(i) && cos[i] > 0)
		} as Record<string, boolean>,
		quad
	};
}

/** True when the offered answer is a true statement about the shown figure, by the truth table. */
function isTrue(p: PolygonsProblem, a: number): boolean {
	const t = truths(p.fig);
	switch (p.type) {
		case 'polygon':
			return (a === YES) === t.polygon;
		case 'name':
		case 'count':
			return a === t.n;
		case 'regular':
			return (a === YES) === t.regular;
		case 'tri-sides':
			return t.triSides[TRI_SIDES[a]];
		case 'tri-angles':
			return t.triAngles[TRI_ANGLES[a]];
		case 'quad':
			return t.quad[QUADS[a]];
		case 'also':
			return (a === YES) === t.quad[p.name];
	}
}

describe('unitG8', () => {
	const unit = unitG8(42);
	const steps = unit.lessons.flatMap((l) => l.steps);
	const practice = steps.flatMap((s) => (s.kind === 'practice' ? [s] : []));
	const problems = [
		...practice.map((s) => s.problem),
		...[1, 7, 100, 555, 9001].flatMap(checkInG8),
		...[3, 4, 5].flatMap((s) => unitG8(s).lessons.flatMap((l) => l.steps.flatMap((x) => (x.kind === 'practice' ? [x.problem] : []))))
	];
	const demos = steps.flatMap((s) => (s.kind === 'explore' && s.widget ? [s.widget] : []));
	const refuerzos = problems.flatMap((p) => {
		const r = polygons.refuerzo?.(p);
		return r?.kind === 'explore' && r.widget ? [{ text: r.text, widget: r.widget }] : [];
	});

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson and ends drawing on squared paper', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			expect(ranks).toContain(1);
			expect(ranks).toContain(2);
		}
		const paper = practice.filter((s) => s.support === 'paper');
		expect(paper).toHaveLength(1);
		expect(paper[0].text).toMatch(/papel cuadriculado.*dibuja/);
	});

	it('defines in L4’s explore texts every quadrilateral name L4 asks about', () => {
		const l4 = unit.lessons[3].steps;
		const told = l4.flatMap((s) => (s.kind === 'explore' ? [s.text] : [])).join(' ');
		const asked = new Set(
			l4.flatMap((s) =>
				s.kind !== 'practice'
					? []
					: s.problem.type === 'quad'
						? s.problem.options
						: s.problem.type === 'also'
							? [s.problem.name, quadOf(s.problem.fig.pts)]
							: []
			)
		);
		expect(asked.size).toBeGreaterThan(3);
		for (const k of asked) expect(told).toMatch(new RegExp(`El ${QUAD_NAME[k]} (no )?tiene`));
	});

	it('asks every problem type', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['polygon', 'name', 'count', 'regular', 'tri-sides', 'tri-angles', 'quad', 'also']));
	});

	it('draws only clear figures, concave ones among those to count', () => {
		for (const p of problems) expect(isClearFigure(p.fig)).toBe(true);
		for (const w of [...demos, ...refuerzos.map((r) => r.widget)]) for (const f of w.figs) expect(isClearFigure(f)).toBe(true);
		expect(practice.some((s) => (s.problem.type === 'count' || s.problem.type === 'name') && s.problem.fig.pts.length > 3)).toBe(true);
	});

	it('truth table: offers the answer, accepts every true option and never offers a true option as wrong', () => {
		for (const p of problems) {
			const opts = offered(p);
			expect(opts.some((a) => isTrue(p, a))).toBe(true);
			for (const a of opts) expect(polygons.isCorrect(p, a)).toBe(isTrue(p, a));
		}
	});

	it('keeps G2’s quadrilateral convention: a square is also a rectangle and a rhombus, not the other way', () => {
		const square = problems.find((p) => p.type === 'also' && truths(p.fig).quad.cuadrado);
		expect(square).toBeDefined();
		const t = truths(square!.fig);
		expect(t.quad.rectangulo && t.quad.rombo).toBe(true);
		const rect = problems.find((p) => p.type === 'also' && p.name === 'cuadrado' && !truths(p.fig).quad.cuadrado);
		if (rect) expect(polygons.isCorrect(rect, YES)).toBe(false);
	});

	it('has a true, emoji-free hint for every wrong answer at every support level', () => {
		for (const p of problems)
			for (const a of offered(p).filter((x) => !polygons.isCorrect(p, x)))
				for (const support of SUPPORTS) {
					const m = polygons.diagnose(p, { answer: a, support, work: null });
					expect(POLYGONS_MISTAKES).toContain(m);
					const h = polygons.hint(p, m, support);
					expect(h.length).toBeGreaterThan(20);
					expect(h).not.toMatch(EMOJI);
				}
	});

	it('diagnoses the issue’s mistakes', () => {
		const seen = new Set<string>();
		for (const p of problems)
			for (const a of offered(p)) if (!polygons.isCorrect(p, a)) seen.add(polygons.diagnose(p, { answer: a, support: 'independent', work: null }));
		for (const m of ['polygons:concave-count', 'polygons:regular-sides', 'polygons:square-also', 'polygons:equi-iso']) expect(seen).toContain(m);
	});

	it('hints only say what is true of the figure', () => {
		for (const p of problems)
			for (const a of offered(p).filter((x) => !polygons.isCorrect(p, x))) {
				const m = polygons.diagnose(p, { answer: a, support: 'guided', work: null });
				const h = polygons.hint(p, m, 'guided');
				const t = truths(p.fig);
				if (/pico hacia dentro también/.test(h)) expect(p.fig.pts.length).toBeGreaterThan(3);
				if (/Sus tres lados son iguales/.test(h)) expect(t.triSides.equilatero).toBe(true);
				if (/Solo dos de sus lados/.test(h)) expect(t.triSides.isosceles).toBe(true);
				if (/tiene todos sus lados iguales, pero/.test(h)) expect(t.regular).toBe(false);
				if (/Esta figura está abierta/.test(h)) expect(p.fig.open).toBe(true);
				if (/Esta figura tiene un lado curvo/.test(h)) expect(p.fig.curved).toBeDefined();
			}
	});

	it('names each demo figure by its measured facts', () => {
		for (const w of demos as PolygonsDemo[]) for (const f of w.figs) expect(caption(f, w.say).length).toBeGreaterThan(3);
		const cap = (w: PolygonsDemo) => w.figs.map((f) => caption(f, w.say));
		expect(cap(demos[0])).toEqual(['Polígono', 'No es un polígono: está abierta', 'No es un polígono: tiene un lado curvo']);
		expect(demos.flatMap(cap)).toContain('Cuadrado (también rectángulo y rombo)');
		expect(demos.flatMap(cap)).toContain('Heptágono: siete lados');
	});

	it('never uses emoji in Step texts, captions, worked explanations or Refuerzos', () => {
		const texts = [
			...steps.map((s) => s.text),
			...problems.map(workedPolygons),
			...refuerzos.map((r) => r.text),
			...[...demos, ...refuerzos.map((r) => r.widget)].flatMap((w) => w.figs.map((f) => caption(f, w.say)))
		];
		expect(texts.join('\n')).not.toMatch(EMOJI);
	});

	it('offers a Refuerzo for every problem', () => {
		for (const p of problems) expect(polygons.refuerzo?.(p)).toMatchObject({ kind: 'explore' });
	});

	it('agrees in number and gender: el triángulo isósceles, los lados iguales', () => {
		expect(theTriangle('isósceles')).toBe('el triángulo isósceles');
		expect(theTriangle('isósceles', 2)).toBe('los triángulos isósceles');
		expect(theTriangle('equilátero', 2)).toBe('los triángulos equiláteros');
		expect(countOf('lados', 1)).toBe('un lado');
		expect(countOf('vertices', 5)).toBe('cinco vértices');
		const texts = [
			...steps.map((s) => s.text),
			...problems.map(workedPolygons),
			...problems.flatMap((p) =>
				offered(p)
					.filter((a) => !polygons.isCorrect(p, a))
					.map((a) => polygons.hint(p, polygons.diagnose(p, { answer: a, support: 'guided', work: null }), 'guided'))
			)
		].join('\n');
		expect(texts).not.toMatch(
			/\b(un|el|una|la) (lados|vértices|ángulos)\b|\b(dos|tres|cuatro|cinco|seis|siete|ocho|los) (lado|vértice|ángulo)\b|\bun ángulos|\blas lados|\bla ángulo|ángulos (recto|agudo|obtuso)\b|lados (igual)\b/
		);
	});
});

describe('G8 in the curriculum', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs G7 Completed', () => {
		expect(prerequisites('g8')).toEqual([{ unit: 'g7', mastered: false }]);
		const built = new Set(['g7', 'g8']);
		expect(unitStatuses(built, { g7: m('in-progress') }).g8).toBe('locked');
		expect(unitStatuses(built, { g7: m('completed') }).g8).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.g8.activity).toBe(polygons);
		expect(BUILT.g8.unit(1).id).toBe('g8');
		expect(BUILT.g8.checkIn).toBeTypeOf('function');
	});
});

describe('checkInG8', () => {
	it('mixes the problem types without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInG8(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(polygons.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(6);
		}
	});
});
