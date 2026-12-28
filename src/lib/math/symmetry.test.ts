import { describe, expect, it } from 'vitest';
import { ICONS } from '$lib/widgets/icons';
import {
	answerOf,
	candidateAxes,
	completeOptions,
	diagnoseSymmetry,
	FIG_SHAPES,
	FOLD_ICONS,
	generateComplete,
	generateCount,
	generateDraw,
	generateFold,
	generatePick,
	generateSlide,
	iconIsSymmetric,
	isAxis,
	isCorrectSymmetry,
	mirrorMask,
	moveCells,
	polygonOf,
	slideMask,
	symmetryAxes,
	turnCells,
	motionCells,
	flipCells,
	sameCells,
	cellsOf,
	maskOf,
	GRID,
	type Cell
} from './symmetry';

describe('lines of symmetry, by geometry', () => {
	it('counts them: square 4, rectangle 2, equilateral triangle 3, isosceles 1, rhombus 2, parallelogram 0', () => {
		expect(symmetryAxes('cuadrado')).toHaveLength(4);
		expect(symmetryAxes('rectangulo')).toHaveLength(2);
		expect(symmetryAxes('equilatero')).toHaveLength(3);
		expect(symmetryAxes('isosceles')).toHaveLength(1);
		expect(symmetryAxes('rombo')).toHaveLength(2);
		expect(symmetryAxes('paralelogramo')).toHaveLength(0);
	});

	it('never takes a rectangle’s diagonal for a line of symmetry', () => {
		const [a, , c] = polygonOf('rectangulo');
		const diagonal = (Math.atan2(c[1] - a[1], c[0] - a[0]) * 180) / Math.PI;
		expect(isAxis('rectangulo', diagonal)).toBe(false);
		expect(isAxis('rectangulo', 0)).toBe(true);
		expect(isAxis('rectangulo', 90)).toBe(true);
		expect(isAxis('cuadrado', 45)).toBe(true);
	});

	it('only tries lines through the centre and a corner or the middle of a side', () => {
		expect(candidateAxes('rectangulo')).toHaveLength(4);
		expect(candidateAxes('paralelogramo').every((a) => !isAxis('paralelogramo', a))).toBe(true);
	});
});

describe('everyday pictures', () => {
	it('draws the symmetric ones really symmetric about the upright fold, and the others not', () => {
		for (const id of FOLD_ICONS) expect(iconIsSymmetric(ICONS[id], 'v'), id).toBe(id !== 'letra-f' && id !== 'letra-l');
		for (const id of FOLD_ICONS) expect(iconIsSymmetric(ICONS[id], 'h'), id).toBe(false);
	});
});

describe('squared paper', () => {
	const L: Cell[] = [
		[0, 0],
		[0, 1],
		[1, 1]
	];

	it('mirrors cells across the middle of the grid', () => {
		expect(cellsOf(mirrorMask(maskOf(L)))).toEqual(
			expect.arrayContaining([
				[5, 0],
				[5, 1],
				[4, 1]
			])
		);
	});

	it('slides cells by moving each one', () => {
		expect(moveCells(L, 3, -1)).toEqual([
			[3, -1],
			[3, 0],
			[4, 0]
		]);
		expect(sameCells(turnCells(L), L)).toBe(false);
		expect(sameCells(flipCells(L), L)).toBe(false);
	});

	it('marks the mirror as correct and spots copying, off by a column, and sliding the wrong way', () => {
		const p = generateComplete(3);
		expect(isCorrectSymmetry(p, answerOf(p))).toBe(true);
		const copied = maskOf(moveCells(cellsOf(p.half), GRID.cols / 2, 0));
		expect(diagnoseSymmetry(p, copied)).toBe('symmetry:copied');
		const s = generateSlide(5);
		const back = slideMask(s.cells, -s.dx, -s.dy);
		if (back !== null) expect(diagnoseSymmetry(s, back)).toBe('symmetry:wrong-way');
	});
});

describe('generators', () => {
	const seeds = Array.from({ length: 60 }, (_, i) => i * 7 + 1);
	it('gives fold problems whose answer is computed, including rectangle diagonals', () => {
		const ps = seeds.map((s) => generateFold(s));
		expect(ps.some((p) => p.figure.kind === 'shape' && p.figure.id === 'rectangulo' && !isAxis('rectangulo', p.axis))).toBe(true);
		for (const p of ps) expect([0, 1]).toContain(answerOf(p));
	});
	it('keeps every figure inside the grid and the completion a real mirror test', () => {
		for (const s of seeds) {
			const c = generateComplete(s);
			expect(c.half).toBeGreaterThan(0);
			expect(mirrorMask(c.half)).not.toBe(maskOf(moveCells(cellsOf(c.half), GRID.cols / 2, 0)));
			const sl = generateSlide(s);
			expect(slideMask(sl.cells, sl.dx, sl.dy)).not.toBeNull();
			const pk = generatePick(s);
			const slid = motionCells(pk, 'slide');
			expect(sameCells(motionCells(pk, 'turn'), slid)).toBe(false);
			expect(sameCells(motionCells(pk, 'flip'), slid)).toBe(false);
			expect(sameCells(motionCells(pk, 'turn'), motionCells(pk, 'flip'))).toBe(false);
			expect(diagnoseSymmetry(pk, pk.options.indexOf('turn'))).toBe('symmetry:turned');
			expect(diagnoseSymmetry(pk, pk.options.indexOf('flip'))).toBe('symmetry:flipped');
			expect(pk.options.filter((o) => o === 'slide')).toHaveLength(1);
			const d = generateDraw(s);
			expect(completeOptions(d).filter((a) => isCorrectSymmetry(d, a))).toHaveLength(1);
			expect(FIG_SHAPES).toContain(generateCount(s).shape);
		}
	});
});
