import { describe, expect, it } from 'vitest';
import { askOf, caption, circle, optionLabels, workedCircle, type CircleDemo, type Panel } from '$lib/activities/circle/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import type { UnitMastery } from '$lib/progress/mastery';
import { CIRCLE_MISTAKES, classifySegment, NO, offered, PART, R, SEG, segmentFor, YES, type CircleProblem, type Seg } from '$lib/math/circle';
import { BUILT } from './built';
import { checkInG9, CHECK_IN_SIZE, unitG9 } from './g9';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;

/** An independent reading of a segment, with plain vector maths and wide margins. */
function truth([a, b]: Seg): 'radio' | 'diametro' | 'cuerda' {
	const r = (p: number[]) => Math.hypot(p[0], p[1]);
	const centreA = r(a) < 1;
	const centreB = r(b) < 1;
	if (centreA || centreB) {
		expect(Math.abs(r(centreA ? b : a) - R)).toBeLessThan(1);
		return 'radio';
	}
	expect(Math.abs(r(a) - R)).toBeLessThan(1);
	expect(Math.abs(r(b) - R)).toBeLessThan(1);
	// Distance from the centre to the line through a and b.
	const off = Math.abs(a[0] * b[1] - a[1] * b[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
	if (off < 1) return 'diametro';
	expect(off).toBeGreaterThan(0.25 * R);
	return 'cuerda';
}

function isTrue(p: CircleProblem, a: number): boolean {
	switch (p.type) {
		case 'part':
			return PART[a] === p.part;
		case 'segment':
			return SEG[a] === truth(p.seg);
		case 'through':
			return (a === YES) === (truth(p.seg) === 'diametro');
		case 'measure':
			return p.dir === 'r2d' ? a === p.r + p.r : a + a === 2 * p.r;
	}
}

describe('unitG9', () => {
	const unit = unitG9(42);
	const steps = unit.lessons.flatMap((l) => l.steps);
	const practice = steps.flatMap((s) => (s.kind === 'practice' ? [s] : []));
	const problems = [
		...practice.map((s) => s.problem),
		...[1, 7, 100, 555, 9001].flatMap(checkInG9),
		...[3, 4, 5, 6, 7].flatMap((s) => unitG9(s).lessons.flatMap((l) => l.steps.flatMap((x) => (x.kind === 'practice' ? [x.problem] : []))))
	];
	const demos = steps.flatMap((s) => (s.kind === 'explore' && s.widget ? [s.widget] : []));
	const refuerzos = problems.flatMap((p) => {
		const r = circle.refuerzo?.(p);
		return r?.kind === 'explore' && r.widget ? [{ text: r.text, widget: r.widget }] : [];
	});
	const panels = (ws: CircleDemo[]) => ws.flatMap((w) => (w.type === 'circles' ? w.panels : []));
	const wrongs = (p: CircleProblem) => offered(p).filter((a) => !circle.isCorrect(p, a));
	const hints = problems.flatMap((p) => wrongs(p).flatMap((a) => SUPPORTS.map((s) => circle.hint(p, circle.diagnose(p, { answer: a, support: s, work: null }), s))));
	const texts = [
		...steps.map((s) => s.text),
		...problems.map(workedCircle),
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

	it('fades support within each Lesson and ends drawing a circle on paper', () => {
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
		expect(paper[0].text).toMatch(/cuaderno.*compás/);
	});

	it('asks every problem type, everyday things included', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['part', 'segment', 'through', 'measure']));
		expect(practice.some((s) => s.problem.type === 'part' && s.problem.thing)).toBe(true);
	});

	it('classifies every shown segment clearly, in problems, demos and Refuerzos', () => {
		for (const p of problems) if (p.type === 'segment' || p.type === 'through') expect(classifySegment(p.seg)).toBe(truth(p.seg));
		for (const p of panels([...demos, ...refuerzos.map((r) => r.widget)])) if (p.mark === 'seg') expect(classifySegment(p.seg)).toBe(truth(p.seg));
	});

	it('truth table: offers the answer, accepts only true options, never offers cuerda for a diameter', () => {
		for (const p of problems) {
			const opts = offered(p);
			expect(new Set(opts).size).toBe(opts.length);
			expect(opts.filter((a) => isTrue(p, a))).toHaveLength(1);
			for (const a of opts) expect(circle.isCorrect(p, a)).toBe(isTrue(p, a));
			if ((p.type === 'segment' || p.type === 'through') && truth(p.seg) === 'diametro' && p.type === 'segment') expect(opts).not.toContain(SEG.indexOf('cuerda'));
		}
	});

	it('keeps numbers within X2 range', () => {
		for (const p of problems) if (p.type === 'measure') expect(Math.max(...offered(p))).toBeLessThanOrEqual(40);
		for (const p of problems) if (p.type === 'measure') expect(2 * p.r).toBeLessThanOrEqual(20);
	});

	it('gives every measure Step its given length in the text, for short phones that hide the question', () => {
		for (const s of practice) if (s.problem.type === 'measure') expect(s.text).toContain(`${s.problem.dir === 'r2d' ? s.problem.r : 2 * s.problem.r} cm`);
		for (const s of practice) if (s.problem.type === 'part' && s.problem.thing) expect(s.text).toContain(askOf(s.problem));
	});

	it('has a true, emoji-free hint for every wrong answer at every support level', () => {
		for (const p of problems)
			for (const a of wrongs(p))
				for (const support of SUPPORTS) {
					const m = circle.diagnose(p, { answer: a, support, work: null });
					expect(CIRCLE_MISTAKES).toContain(m);
					const h = circle.hint(p, m, support);
					expect(h.length).toBeGreaterThan(20);
					if (p.type === 'measure') expect(h).toContain(p.dir === 'r2d' ? `El radio mide ${p.r} cm` : `El diámetro mide ${2 * p.r} cm`);
					if (/No se suman dos/.test(h)) expect(p.type === 'measure' && p.dir === 'r2d').toBe(true);
					if (/No se restan dos/.test(h)) expect(p.type === 'measure' && p.dir === 'd2r').toBe(true);
					if (/Es una cuerda que pasa por el centro/.test(h)) expect(p.type !== 'measure' && p.type !== 'part' && truth(p.seg)).toBe('diametro');
				}
	});

	it('diagnoses the issue’s mistakes', () => {
		const seen = new Set<string>();
		for (const p of problems) for (const a of wrongs(p)) seen.add(circle.diagnose(p, { answer: a, support: 'independent', work: null }));
		for (const m of ['circle:line-region', 'circle:radius-diameter', 'circle:plus-two', 'circle:chord-centre', 'circle:chord-off-centre', 'circle:radius-centre']) expect(seen).toContain(m);
	});

	it('worked explanations say what is true of the segment', () => {
		for (const p of problems) {
			const w = workedCircle(p);
			if (p.type === 'segment' || p.type === 'through') {
				const k = truth(p.seg);
				expect(w).toContain({ radio: 'es un radio', diametro: 'es un diámetro', cuerda: 'es una cuerda' }[k]);
				if (k === 'cuerda') expect(w).toContain('no pasa por el centro');
			}
			if (p.type === 'through') expect(w.startsWith(truth(p.seg) === 'diametro' ? 'Sí' : 'No')).toBe(true);
			if (p.type === 'measure') expect(w).toContain(`Mide ${answerFor(p)} cm`);
		}
	});

	it('never mixes up circunferencia (the line) and círculo (the region)', () => {
		const all = texts.join('\n');
		expect(all).toMatch(/circunferencia es (solo )?(la|una) línea/i);
		expect(all).toMatch(/círculo es la (superficie|línea y todo)/i);
		expect(all).not.toMatch(/círculo es (solo )?(la|una) línea(?! y)|circunferencia es la superficie|borde del círculo|dentro de la circunferencia es|radio va del centro al círculo|puntos del círculo/i);
		// Segments end on the circunferencia, never «on the círculo».
		expect(all).not.toMatch(/(punto|puntos) del círculo/);
	});

	it('agrees in gender and number: el radio, la cuerda, el diámetro', () => {
		const all = texts.join('\n');
		expect(all).not.toMatch(/\b(la|una|las|unas) (radio|diámetro|círculo)s?\b|\b(el|un|los|unos) (cuerda|circunferencia)s?\b|\b(la|una) centro\b/i);
		const ps: CircleProblem[] = [
			{ type: 'part', part: 'circunferencia', thing: 'rueda' },
			{ type: 'part', part: 'circulo', thing: 'plato' }
		];
		expect(askOf(ps[0])).toBe('El borde de la rueda, ¿es una circunferencia o un círculo?');
		expect(askOf(ps[1])).toBe('El borde del plato y todo lo de dentro, ¿forman una circunferencia o un círculo?');
	});

	it('never uses emoji', () => {
		expect(texts.join('\n')).not.toMatch(EMOJI);
	});

	it('offers a Refuerzo for every problem', () => {
		for (const p of problems) expect(circle.refuerzo?.(p)).toMatchObject({ kind: 'explore' });
	});

	it('captions demo panels by their computed kind', () => {
		const cap = (p: Panel) => caption(p);
		expect(cap({ mark: 'seg', seg: segmentFor('radio', 10), cm: 4 })).toBe('Radio: 4 cm');
		expect(cap({ mark: 'seg', seg: segmentFor('diametro', 10) })).toBe('Diámetro');
		expect(cap({ mark: 'line' })).toMatch(/^Circunferencia/);
		expect(cap({ mark: 'region' })).toMatch(/^Círculo/);
	});

	it('answers yes/no as 1/0', () => {
		expect([YES, NO]).toEqual([1, 0]);
	});
});

const answerFor = (p: Extract<CircleProblem, { type: 'measure' }>) => (p.dir === 'r2d' ? 2 * p.r : p.r);

describe('G9 in the curriculum', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs G4 Completed', () => {
		expect(prerequisites('g9')).toEqual([{ unit: 'g4', mastered: false }]);
		const built = new Set(['g4', 'g9']);
		expect(unitStatuses(built, { g4: m('in-progress') }).g9).toBe('locked');
		expect(unitStatuses(built, { g4: m('completed') }).g9).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.g9.activity).toBe(circle);
		expect(BUILT.g9.unit(1).id).toBe('g9');
		expect(BUILT.g9.checkIn).toBeTypeOf('function');
	});
});

describe('checkInG9', () => {
	it('mixes the problem kinds without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInG9(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(circle.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBe(4);
		}
	});
});
