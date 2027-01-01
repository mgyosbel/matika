import { describe, expect, it } from 'vitest';
import {
	ALL_CELLS,
	cellAt,
	cellName,
	COLS,
	diagnoseGrid,
	follow,
	generateMove,
	generatePlace,
	generateRead,
	GRID_MISTAKES,
	legText,
	parseCell,
	ROWS,
	targetOf,
	type GridProblem
} from './grid';

describe('cell names', () => {
	it('puts the letter (column, from the left) first and the number (row, from the bottom) second', () => {
		expect(cellName([0, 0])).toBe('A1');
		expect(cellName([1, 2])).toBe('B3');
		expect(cellName([COLS - 1, ROWS - 1])).toBe('E5');
		expect(parseCell('B3')).toEqual([1, 2]);
		expect(parseCell('3B')).toBeNull();
		expect(parseCell('F1')).toBeNull();
		expect(parseCell('A6')).toBeNull();
	});

	it('names every square once, and the grid is 5 by 5', () => {
		expect([COLS, ROWS]).toEqual([5, 5]);
		expect(ALL_CELLS).toHaveLength(25);
		expect(new Set(ALL_CELLS).size).toBe(25);
		for (const n of ALL_CELLS) expect(cellName(parseCell(n)!)).toBe(n);
	});
});

describe('moves', () => {
	it('moves right and up by adding, left and down by taking away', () => {
		expect(cellAt([0, 0], { dir: 'derecha', n: 2 })).toEqual([2, 0]);
		expect(cellAt([2, 0], { dir: 'arriba', n: 1 })).toEqual([2, 1]);
		expect(cellAt([3, 3], { dir: 'izquierda', n: 3 })).toEqual([0, 3]);
		expect(cellAt([3, 3], { dir: 'abajo', n: 2 })).toEqual([3, 1]);
		expect(
			cellName(
				follow(
					[0, 0],
					[
						{ dir: 'derecha', n: 2 },
						{ dir: 'arriba', n: 1 }
					]
				)
			)
		).toBe('C2');
	});

	it('says each move with singular and plural', () => {
		expect(legText({ dir: 'arriba', n: 1 })).toBe('1 casilla arriba');
		expect(legText({ dir: 'derecha', n: 2 })).toBe('2 casillas a la derecha');
		expect(legText({ dir: 'izquierda', n: 3 })).toBe('3 casillas a la izquierda');
		expect(legText({ dir: 'abajo', n: 1 })).toBe('1 casilla abajo');
	});
});

const inside = ([x, y]: [number, number]) => x >= 0 && x < COLS && y >= 0 && y < ROWS;

describe('generators', () => {
	it('keep every square and every step of a route inside the grid, and the end away from the start', () => {
		for (let s = 0; s < 300; s++) {
			for (const p of [generateRead(s), generatePlace(s)]) expect(inside(p.at)).toBe(true);
			for (const legs of [1, 2, 3] as const) {
				const p = generateMove(s, legs, legs === 3);
				expect(p.legs).toHaveLength(legs);
				let c = p.start;
				for (const l of p.legs) {
					expect(l.n).toBeGreaterThanOrEqual(1);
					expect(l.n).toBeLessThanOrEqual(3);
					for (let k = 1; k <= l.n; k++) expect(inside(cellAt(c, { dir: l.dir, n: k }))).toBe(true);
					c = cellAt(c, l);
				}
				expect(cellName(c)).not.toBe(cellName(p.start));
				for (let i = 1; i < p.legs.length; i++)
					expect(['derecha', 'izquierda'].includes(p.legs[i].dir)).not.toBe(['derecha', 'izquierda'].includes(p.legs[i - 1].dir));
				for (const m of p.marks) expect([cellName(p.start), cellName(c)]).not.toContain(cellName(m.at));
			}
		}
	});
});

describe('diagnoseGrid', () => {
	const read: GridProblem = { type: 'read', item: 'pelota', at: [1, 2] }; // B3

	it('finds each mistake', () => {
		expect(diagnoseGrid(read, 'C2')).toBe('grid:swapped');
		expect(diagnoseGrid(read, 'B4')).toBe('grid:misread');
		expect(diagnoseGrid(read, 'D3')).toBe('grid:misread');
		expect(diagnoseGrid(read, 'E5')).toBe('grid:other');
		const top: GridProblem = { type: 'place', item: 'perro', at: [3, 0] }; // D1
		expect(diagnoseGrid(top, 'D5')).toBe('grid:rows-from-top');
		const move: GridProblem = {
			type: 'move',
			item: 'perro',
			start: [0, 0],
			legs: [
				{ dir: 'derecha', n: 2 },
				{ dir: 'arriba', n: 1 }
			],
			marks: []
		}; // C2
		expect(diagnoseGrid(move, 'B2')).toBe('grid:counted-start');
		expect(diagnoseGrid(move, 'C1')).toBe('grid:counted-start');
		expect(diagnoseGrid(move, 'B1')).toBe('grid:counted-start');
		expect(diagnoseGrid(move, 'B3')).toBe('grid:swapped');
		const back: GridProblem = {
			type: 'move',
			item: 'perro',
			start: [2, 1],
			legs: [
				{ dir: 'derecha', n: 2 },
				{ dir: 'arriba', n: 2 }
			],
			marks: []
		}; // E4
		expect(diagnoseGrid(back, 'A4')).toBe('grid:wrong-way');
		expect(diagnoseGrid(back, 'A1')).toBe('grid:other');
		expect(diagnoseGrid(read, 'Z9')).toBe('grid:other');
	});

	it('follows a stated precedence: counted start (moves), swapped, rows from the top, wrong way, misread', () => {
		expect(GRID_MISTAKES).toEqual(['grid:swapped', 'grid:rows-from-top', 'grid:counted-start', 'grid:wrong-way', 'grid:misread', 'grid:other']);
		// C4 is both the swap of D3 and both moves one short: on a move problem, counted-start wins.
		const a: GridProblem = {
			type: 'move',
			item: 'perro',
			start: [1, 4],
			legs: [
				{ dir: 'derecha', n: 2 },
				{ dir: 'abajo', n: 2 }
			],
			marks: []
		};
		expect(cellName(targetOf(a))).toBe('D3');
		expect(diagnoseGrid(a, 'C4')).toBe('grid:counted-start');
		// On a read problem, swapped still wins.
		expect(diagnoseGrid({ type: 'read', item: 'perro', at: [3, 2] }, 'C4')).toBe('grid:swapped');
		// From row 3, going up the wrong way lands on the row counted from the top: rows-from-top wins.
		const b: GridProblem = { type: 'move', item: 'perro', start: [0, 2], legs: [{ dir: 'arriba', n: 1 }], marks: [] };
		expect(cellName(targetOf(b))).toBe('A4');
		expect(diagnoseGrid(b, 'A2')).toBe('grid:rows-from-top');
		// B2 is one short and also in the right row: counted-start beats misread.
		const c: GridProblem = { type: 'move', item: 'perro', start: [0, 1], legs: [{ dir: 'derecha', n: 2 }], marks: [] };
		expect(diagnoseGrid(c, 'B2')).toBe('grid:counted-start');
		// Going left instead of right by 1 lands next door: wrong-way beats misread.
		const d: GridProblem = { type: 'move', item: 'perro', start: [2, 0], legs: [{ dir: 'derecha', n: 1 }], marks: [] };
		expect(diagnoseGrid(d, 'B1')).toBe('grid:wrong-way');
	});
});
