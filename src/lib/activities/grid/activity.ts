import { cap } from '$lib/math/position';
import {
	cellAt,
	cellName,
	diagnoseGrid,
	GRID_MISTAKES,
	legText,
	LETTERS,
	parseCell,
	targetOf,
	THING,
	type Cell,
	type GridMistake,
	type GridProblem,
	type Leg,
	type Mark
} from '$lib/math/grid';
import type { IconId } from '$lib/widgets/icons';
import type { Activity, Step } from '$lib/engine/types';

/**
 * Demo Widgets: a grid whose squares say their name when tapped (done after three), and a route
 * walked one move at a time, each jump numbered so the start square is plainly not counted.
 */
export type GridDemo = { type: 'name'; marks: Mark[] } | { type: 'walk'; item: IconId; start: Cell; legs: Leg[]; marks: Mark[] };

export type GridStep = Step<GridProblem, GridDemo>;

export const thing = (icon: IconId) => THING[icon]!;
const colRow = ([x, y]: Cell) => `la columna ${LETTERS[x]} y la fila ${y + 1}`;

/** What a square is called, aloud: «Columna C, fila 2: la casilla C2.» */
export const sayCell = (c: Cell) => `Columna ${LETTERS[c[0]]}, fila ${c[1] + 1}: la casilla ${cellName(c)}.`;

/** The question, as shown above the Widget and read aloud. */
export function askOf(p: GridProblem): string {
	switch (p.type) {
		case 'read':
			return `¿En qué casilla está ${thing(p.item)}?`;
		case 'place':
			return `Toca la casilla ${cellName(p.at)} para poner ${thing(p.item)}.`;
		case 'move':
			return p.marks.length
				? `Sigue las pistas desde ${thing(p.item)} y toca la casilla del tesoro.`
				: `Mueve ${thing(p.item)}: ${p.legs.map(legText).join(' y luego ')}. Toca la casilla donde acaba.`;
	}
}

const ORDER = 'Primero va la letra, que dice la columna y está abajo. Luego va el número, que dice la fila y está a la izquierda.';

function hintFor(p: GridProblem, mistake: GridMistake): string {
	const t = targetOf(p);
	switch (mistake) {
		case 'grid:swapped':
			return `${ORDER} Has cambiado el orden.`;
		case 'grid:rows-from-top':
			return 'Las filas se cuentan desde abajo: la fila 1 es la de abajo del todo, y la 5, la de arriba.';
		case 'grid:counted-start':
			return 'La casilla de salida no cuenta. «2 casillas a la derecha» son 2 saltos, a 2 casillas nuevas.';
		case 'grid:wrong-way':
			return 'Mira bien hacia dónde va cada pista. A la derecha es hacia la letra E; arriba es hacia la fila 5.';
		default:
			if (p.type === 'read') return `Baja el dedo desde ${thing(p.item)} hasta la letra de abajo. Luego llévalo a la izquierda, hasta el número.`;
			if (p.type === 'place') return `Busca la letra ${LETTERS[t[0]]} abajo y sube por su columna hasta la fila ${t[1] + 1}.`;
			return `Sigue las pistas una a una con el dedo, desde ${thing(p.item)}. Cuenta solo los saltos.`;
	}
}

/** Each move and where it lands. */
export function walkText(item: IconId, start: Cell, legs: Leg[]): string {
	const parts = [`${cap(thing(item))} sale de la casilla ${cellName(start)}.`];
	let at = start;
	legs.forEach((l, i) => {
		at = cellAt(at, l);
		parts.push(`${i === 0 ? '' : 'Luego, '}${i === 0 ? cap(legText(l)) : legText(l)}: llega a la casilla ${cellName(at)}.`);
	});
	return parts.join(' ');
}

export function workedGrid(p: GridProblem): string {
	const t = targetOf(p);
	switch (p.type) {
		case 'read':
			return `${cap(thing(p.item))} está en ${colRow(t)}: la casilla ${cellName(t)}. Primero la letra, luego el número.`;
		case 'place':
			return `La casilla ${cellName(t)} está en ${colRow(t)}. Busca la ${LETTERS[t[0]]} abajo y sube hasta la fila ${t[1] + 1}.`;
		case 'move':
			return `${walkText(p.item, p.start, p.legs)} ${p.marks.length ? 'El tesoro está' : 'Acaba'} en la casilla ${cellName(t)}.`;
	}
}

/** Coordenadas (G10). The answer is a square's name, «B3»: letter (column) first, then number (row). */
export const grid: Activity<GridProblem, GridDemo, null, string> = {
	id: 'grid',
	mistakes: GRID_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: (p, a) => parseCell(a) !== null && a === cellName(targetOf(p)),
	diagnose: (p, { answer }) => diagnoseGrid(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as GridMistake),
	worked: workedGrid,
	demoNeedsDone: () => true,
	refuerzo(p) {
		if (p.type === 'move')
			return {
				kind: 'explore',
				text: 'Mira el camino pista a pista: cada salto lleva su número, y la casilla de salida no cuenta. Pulsa «Siguiente pista».',
				widget: { type: 'walk', item: p.item, start: p.start, legs: p.legs, marks: p.marks }
			};
		return {
			kind: 'explore',
			text: 'Toca tres casillas y escucha su nombre: primero la letra de la columna, luego el número de la fila.',
			widget: { type: 'name', marks: p.type === 'read' ? [{ icon: p.item, at: p.at }] : [] }
		};
	},
	checkInText: 'Mira la cuadrícula y responde.'
};
