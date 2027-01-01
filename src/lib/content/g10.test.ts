import { describe, expect, it } from 'vitest';
import { askOf, grid, sayCell, walkText, workedGrid, type GridDemo } from '$lib/activities/grid/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import type { UnitMastery } from '$lib/progress/mastery';
import { ALL_CELLS, cellName, GRID_MISTAKES, LETTERS, parseCell, targetOf, type Cell, type GridProblem, type Leg } from '$lib/math/grid';
import { BUILT } from './built';
import { checkInG10, CHECK_IN_SIZE, unitG10 } from './g10';

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ['guided', 'independent', 'paper'] as const;

/** An independent walk: one square at a time, x is the letter (A = 0), y the number (1 = 0). */
function truth(p: GridProblem): string {
	if (p.type !== 'move') return `${'ABCDE'[p.at[0]]}${p.at[1] + 1}`;
	let [x, y] = p.start;
	for (const l of p.legs)
		for (let k = 0; k < l.n; k++) {
			if (l.dir === 'derecha') x++;
			if (l.dir === 'izquierda') x--;
			if (l.dir === 'arriba') y++;
			if (l.dir === 'abajo') y--;
		}
	return `${'ABCDE'[x]}${y + 1}`;
}

describe('unitG10', () => {
	const unit = unitG10(42);
	const steps = unit.lessons.flatMap((l) => l.steps);
	const practice = steps.flatMap((s) => (s.kind === 'practice' ? [s] : []));
	const problems = [
		...practice.map((s) => s.problem),
		...[1, 7, 100, 555, 9001].flatMap(checkInG10),
		...[3, 4, 5, 6, 7].flatMap((s) => unitG10(s).lessons.flatMap((l) => l.steps.flatMap((x) => (x.kind === 'practice' ? [x.problem] : []))))
	];
	const demos = steps.flatMap((s) => (s.kind === 'explore' && s.widget ? [s.widget] : []));
	const wrongs = (p: GridProblem) => ALL_CELLS.filter((a) => !grid.isCorrect(p, a));
	const refuerzos = problems.map((p) => grid.refuerzo?.(p));
	const texts = [
		...steps.map((s) => s.text),
		...problems.map(workedGrid),
		...problems.map(askOf),
		...refuerzos.map((r) => r?.text ?? ''),
		...ALL_CELLS.map((n) => sayCell(parseCell(n)!)),
		...problems.flatMap((p) => GRID_MISTAKES.map((m) => grid.hint(p, m, 'independent')))
	];

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson and ends with a treasure map on paper', () => {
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
		expect(paper[0].text).toMatch(/cuaderno.*cuadrícula/);
		const p = paper[0].problem;
		expect(p.type === 'move' && p.marks.length).toBeGreaterThan(0);
		if (p.type === 'move') expect(paper[0].text).toContain(`casilla ${cellName(p.start)}`);
	});

	it('never repeats a problem in a Lesson', () => {
		for (const seed of [1, 42, 99])
			for (const l of unitG10(seed).lessons) {
				const keys = l.steps.flatMap((s) => (s.kind === 'practice' ? [grid.key(s.problem)] : []));
				expect(new Set(keys).size).toBe(keys.length);
			}
	});

	it('reads, places, follows moves and has treasure maps', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['read', 'place', 'move']));
		expect(practice.some((s) => s.problem.type === 'move' && s.problem.marks.length > 0)).toBe(true);
	});

	it('computes every answer: the one right square agrees with an independent walk', () => {
		for (const p of problems) {
			expect(cellName(targetOf(p))).toBe(truth(p));
			expect(ALL_CELLS.filter((a) => grid.isCorrect(p, a))).toEqual([truth(p)]);
			if (p.type === 'place') expect(askOf(p)).toContain(truth(p));
		}
	});

	it('names squares letter first, then number, everywhere', () => {
		expect(sayCell([2, 1])).toBe('Columna C, fila 2: la casilla C2.');
		expect(steps[0].text).toContain('B3');
		const w = demos[0] as Extract<GridDemo, { type: 'name' }>;
		expect(cellName(w.marks[0].at)).toBe('B3');
		for (const t of texts) expect(t).not.toMatch(/\b[1-5][A-E]\b/);
	});

	it('offers every square of the grid, whatever the answer', () => {
		expect(ALL_CELLS).toHaveLength(25);
		for (const p of problems) expect(wrongs(p)).toHaveLength(24);
	});

	it('walks the treasure map and every demo inside the grid, and says where each move lands', () => {
		const leg = (l: Leg) => `${l.n} ${l.n === 1 ? 'casilla' : 'casillas'}`;
		for (const p of problems)
			if (p.type === 'move') {
				const w = walkText(p.item, p.start, p.legs);
				for (const l of p.legs) expect(w).toContain(leg(l));
				expect(workedGrid(p)).toContain(`casilla ${truth(p)}.`);
			}
		for (const d of demos)
			if (d.type === 'walk') expect(parseCell(truth({ type: 'move', item: d.item, start: d.start, legs: d.legs, marks: d.marks }))).not.toBeNull();
	});

	it('has a true, emoji-free hint for every wrong square at every support level', () => {
		for (const p of problems)
			for (const a of wrongs(p))
				for (const support of SUPPORTS) {
					const m = grid.diagnose(p, { answer: a, support, work: null });
					expect(GRID_MISTAKES).toContain(m);
					const h = grid.hint(p, m, support);
					expect(h).toBe(grid.hint(p, m, 'guided'));
					expect(h.length).toBeGreaterThan(20);
					expect(h).not.toMatch(EMOJI);
					const t = parseCell(truth(p))!;
					const c = parseCell(a)!;
					if (m === 'grid:swapped') expect(c).toEqual([t[1], t[0]]);
					if (m === 'grid:rows-from-top') expect(c).toEqual([t[0], 4 - t[1]]);
					if (m === 'grid:counted-start' || m === 'grid:wrong-way') expect(p.type).toBe('move');
					if (m === 'grid:misread') expect(c[0] === t[0] || c[1] === t[1]).toBe(true);
					if (p.type === 'place' && m === 'grid:misread') expect(h).toContain(`la letra ${LETTERS[t[0]]} abajo`);
				}
	});

	it('diagnoses the issue’s mistakes', () => {
		const seen = new Set<string>();
		for (const p of problems) for (const a of wrongs(p)) seen.add(grid.diagnose(p, { answer: a, support: 'independent', work: null }));
		for (const m of GRID_MISTAKES) expect(seen).toContain(m);
	});

	it('uses singular and plural', () => {
		const all = texts.join('\n');
		expect(all).not.toMatch(/\b1 casillas\b|\b[2-9] casilla\b/);
		expect(all).toMatch(/\b1 casilla\b/);
		expect(all).toMatch(/\b2 casillas\b/);
	});

	it('never uses emoji', () => {
		expect(texts.join('\n')).not.toMatch(EMOJI);
	});

	it('offers a Refuerzo for every problem, a walk for every move', () => {
		problems.forEach((p, i) => {
			const r = refuerzos[i];
			expect(r).toMatchObject({ kind: 'explore' });
			if (r?.kind === 'explore') expect(r.widget?.type).toBe(p.type === 'move' ? 'walk' : 'name');
		});
	});

	it('keeps landmarks off the start and the treasure', () => {
		const key = (c: Cell) => cellName(c);
		for (const p of problems) if (p.type === 'move') for (const m of p.marks) expect([key(p.start), truth(p)]).not.toContain(key(m.at));
	});
});

describe('G10 in the curriculum', () => {
	const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

	it('needs G1 and N3 Completed', () => {
		expect(
			prerequisites('g10')
				.map((p) => p.unit)
				.sort()
		).toEqual(['g1', 'n3']);
		const built = new Set(['g1', 'n3', 'g10']);
		expect(unitStatuses(built, { g1: m('completed'), n3: m('in-progress') }).g10).toBe('locked');
		expect(unitStatuses(built, { g1: m('completed'), n3: m('completed') }).g10).toBe('available');
	});

	it('is built and tracked with a Reto', () => {
		expect(BUILT.g10.activity).toBe(grid);
		expect(BUILT.g10.unit(1).id).toBe('g10');
		expect(BUILT.g10.checkIn).toBeTypeOf('function');
	});
});

describe('checkInG10', () => {
	it('mixes the problem kinds without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInG10(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(grid.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type)).size).toBe(3);
			expect(ps.some((p) => p.type === 'move' && p.marks.length > 0)).toBe(true);
		}
	});
});
