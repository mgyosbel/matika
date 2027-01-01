import { askOf, grid, thing, type GridDemo, type GridStep } from '$lib/activities/grid/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { cellName, generateMove, generatePlace, generateRead, type GridProblem } from '$lib/math/grid';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: GridProblem): GridStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: GridDemo): GridStep => ({ kind: 'explore', text, widget });

/** Problems already asked in this Unit build, so no Lesson repeats one. */
let seen = new Set<string>();
function fresh<P extends GridProblem>(gen: (seed: number) => P, seed: number): P {
	for (let s = seed; ; s += 101) {
		const p = gen(s);
		if (!seen.has(grid.key(p))) {
			seen.add(grid.key(p));
			return p;
		}
	}
}

const ORDER = 'Primero la letra de la columna, que está abajo; luego el número de la fila, que está a la izquierda.';

function read(seed: number, support: Support): GridStep {
	const p = fresh(generateRead, seed);
	return step(support === 'guided' ? `${ORDER} ${askOf(p)}` : askOf(p), support, p);
}

function place(seed: number, support: Support): GridStep {
	const p = fresh(generatePlace, seed);
	return step(support === 'guided' ? `Busca la letra abajo y sube por su columna hasta la fila del número. ${askOf(p)}` : askOf(p), support, p);
}

function move(seed: number, support: Support, legs: 1 | 2 | 3, map = false): GridStep {
	const p = fresh((s) => generateMove(s, legs, map), seed);
	if (support === 'paper')
		return step(
			`En tu cuaderno, dibuja una cuadrícula de 5 por 5, con las letras de la A a la E abajo y los números del 1 al 5 a la izquierda. Dibuja ${thing(p.item)} en la casilla ${cellName(p.start)}, sigue las pistas y marca el tesoro con una cruz. Luego toca aquí su casilla.`,
			support,
			p
		);
	return step(support === 'guided' ? `La casilla de salida no cuenta: cuenta solo los saltos. ${askOf(p)}` : askOf(p), support, p);
}

/** Unit G10 · Coordenadas. Squares named by letter and number, «B3»: reading, placing, following moves and a treasure map. */
export function unitG10(seed = Date.now()): Unit<GridProblem, GridDemo> {
	seen = new Set();
	const first = generateMove(seed + 30, 2);
	const map = generateMove(seed + 40, 3, true);
	return {
		id: 'g10',
		title: 'Coordenadas',
		lessons: [
			{
				id: 'g10-l1',
				title: 'Columnas y filas',
				steps: [
					explore(`Cada casilla tiene un nombre, como en un juego de mesa. ${ORDER} La pelota está en la columna B y en la fila 3: la casilla B3.`, {
						type: 'name',
						marks: [{ icon: 'pelota', at: [1, 2] }]
					}),
					explore('Las filas se cuentan desde abajo: la fila 1 es la de abajo del todo. Toca tres casillas y escucha su nombre.', { type: 'name', marks: [] }),
					read(seed + 1, 'guided'),
					read(seed + 2, 'guided'),
					read(seed + 3, 'guided'),
					read(seed + 4, 'independent'),
					read(seed + 5, 'independent'),
					read(seed + 6, 'independent'),
					read(seed + 7, 'independent')
				]
			},
			{
				id: 'g10-l2',
				title: 'Cada cosa en su casilla',
				steps: [
					explore('Para encontrar la casilla C2, busca la letra C abajo y sube por su columna hasta la fila 2. Toca tres casillas y escucha su nombre.', {
						type: 'name',
						marks: []
					}),
					place(seed + 10, 'guided'),
					place(seed + 11, 'guided'),
					place(seed + 12, 'guided'),
					place(seed + 13, 'independent'),
					place(seed + 14, 'independent'),
					read(seed + 15, 'independent'),
					place(seed + 16, 'independent'),
					read(seed + 17, 'independent')
				]
			},
			{
				id: 'g10-l3',
				title: 'Sigue las pistas',
				steps: [
					explore(
						'Una pista dice cuántas casillas y hacia dónde: a la derecha, a la izquierda, arriba o abajo. La casilla de salida no cuenta. Pulsa «Siguiente pista».',
						{
							type: 'walk',
							item: first.item,
							start: first.start,
							legs: first.legs,
							marks: []
						}
					),
					move(seed + 20, 'guided', 1),
					move(seed + 21, 'guided', 1),
					move(seed + 22, 'guided', 2),
					move(seed + 23, 'independent', 1),
					move(seed + 24, 'independent', 2),
					move(seed + 25, 'independent', 2),
					move(seed + 26, 'independent', 2)
				]
			},
			{
				id: 'g10-l4',
				title: 'El mapa del tesoro',
				steps: [
					explore('En este mapa, el niño busca un tesoro escondido. Sigue las pistas con él y mira dónde acaba. Pulsa «Siguiente pista».', {
						type: 'walk',
						item: map.item,
						start: map.start,
						legs: map.legs,
						marks: map.marks
					}),
					move(seed + 41, 'guided', 2, true),
					move(seed + 42, 'guided', 2, true),
					move(seed + 43, 'independent', 2, true),
					move(seed + 44, 'independent', 3, true),
					move(seed + 45, 'independent', 3, true),
					move(seed + 46, 'independent', 3, true),
					move(seed + 47, 'paper', 3, true)
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => GridProblem)[] = [
	(s) => generateRead(s),
	(s) => generatePlace(s),
	(s) => generateMove(s, 1),
	(s) => generateMove(s, 2, true),
	(s) => generateRead(s),
	(s) => generatePlace(s),
	(s) => generateMove(s, 2),
	(s) => generateMove(s, 3, true)
];

/** Fresh problems for the G10 Unit Check-in (UI: Reto): reading, placing, moves and a treasure map. */
export function checkInG10(seed = Date.now()): GridProblem[] {
	return checkInProblems(grid, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const g10 = defineUnit({ activity: grid, unit: unitG10, checkIn: checkInG10 });
