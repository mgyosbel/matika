import {
	answerOf,
	cellsOf,
	FIG_NAME,
	ICON_NAME,
	moveWords,
	symmetryAxes,
	SYMMETRY_MISTAKES,
	diagnoseSymmetry,
	isCorrectSymmetry,
	isDiagonalFold,
	type Cell,
	type Figure,
	type FigShape,
	type SymmetryMistake,
	type SymmetryProblem
} from '$lib/math/symmetry';
import type { Activity, Step } from '$lib/engine/types';

/**
 * Demo Widgets: a figure with a fold line and its reflection laid over it (the halves match or they
 * don't), a shape with every line of symmetry drawn, a half on squared paper completed by its mirror,
 * and a figure slid along squared paper with its start left as an outline.
 */
export type SymmetryDemo =
	| { type: 'fold'; figure: Figure; axis: number }
	| { type: 'axes'; shape: FigShape }
	| { type: 'mirror'; half: number }
	| { type: 'slide'; cells: Cell[]; dx: number; dy: number };

export type SymmetryStep = Step<SymmetryProblem, SymmetryDemo>;

export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** «4 ejes de simetría», «1 eje de simetría», «ningún eje de simetría». */
export const axesWords = (n: number) => (n === 0 ? 'ningún eje de simetría' : n === 1 ? '1 eje de simetría' : `${n} ejes de simetría`);

export const figureName = (f: Figure) => (f.kind === 'shape' ? FIG_NAME[f.id].the : ICON_NAME[f.id]);

function hintFor(p: SymmetryProblem, mistake: SymmetryMistake): string {
	switch (mistake) {
		case 'symmetry:diagonal':
			if (p.type === 'count')
				return `Las diagonales de ${FIG_NAME[p.shape].the} no son ejes de simetría: si lo doblas por una, las dos mitades no coinciden y las esquinas quedan fuera.`;
			return 'Es una diagonal. Si doblas por ella, las dos mitades no coinciden: las esquinas quedan fuera. Una diagonal no siempre es un eje de simetría.';
		case 'symmetry:halves-differ':
			return 'Imagina que doblas por la raya de puntos. Si una mitad no cae justo encima de la otra, no es un eje de simetría.';
		case 'symmetry:missed-axis':
			return 'Dobla con la imaginación por la raya de puntos. ¿Cae una mitad justo encima de la otra? Si las dos mitades coinciden, es un eje de simetría.';
		case 'symmetry:count':
			return 'Prueba a doblar por cada raya que pasa por el centro: de esquina a esquina, o por la mitad de los lados. Cuenta solo las que dejan dos mitades que coinciden.';
		case 'symmetry:copied':
			return 'Has copiado la figura tal cual, pero un espejo le da la vuelta: lo que está pegado a la raya queda pegado a la raya al otro lado. Cada cuadro va a la misma distancia de la raya.';
		case 'symmetry:off-by-column':
			return 'Casi. Cuenta los cuadros desde la raya: cada cuadro pintado tiene que quedar a la misma distancia de la raya al otro lado.';
		case 'symmetry:half-only':
			return 'Esos son los cuadros de una sola mitad. La otra mitad tiene los mismos cuadros: hay que contar las dos.';
		case 'symmetry:wrong-way':
			return p.type === 'slide' ? `Fíjate bien hacia dónde hay que moverla: ${moveWords(p.dx, p.dy)}.` : 'Fíjate bien hacia dónde hay que moverla.';
		case 'symmetry:turned':
			return 'Esa figura está girada. Al deslizar, la figura no gira: queda mirando igual, solo cambia de sitio.';
		case 'symmetry:flipped':
			return 'Esa figura está dada la vuelta, como en un espejo. Al deslizar, la figura no se da la vuelta: queda mirando igual, solo cambia de sitio.';
		case 'symmetry:miscount':
			return p.type === 'slide'
				? `La forma está bien, pero cuenta otra vez: hay que moverla ${moveWords(p.dx, p.dy)}. Cuenta desde un mismo cuadro de la figura.`
				: 'Cuenta otra vez los cuadros.';
		case 'symmetry:cells':
			if (p.type === 'slide') return 'La figura se desliza entera: cada cuadro se mueve lo mismo, y la figura no cambia de forma ni de tamaño.';
			if (p.type === 'draw') return 'La figura entera tiene los cuadros de la mitad que copias y otros tantos al otro lado de la raya.';
			return 'Mira cada cuadro pintado y pinta su pareja al otro lado de la raya, a la misma distancia. Las dos mitades tienen los mismos cuadros.';
		default:
			if (p.type === 'pick') return 'Busca el dibujo en el que la figura queda mirando igual: solo cambia de sitio.';
			return workedSymmetry(p);
	}
}

export function workedSymmetry(p: SymmetryProblem): string {
	switch (p.type) {
		case 'fold':
			if (answerOf(p) === 0) return `Sí. Si doblas ${figureName(p.figure)} por la raya de puntos, las dos mitades coinciden: es un eje de simetría.`;
			if (isDiagonalFold(p)) return `No. Es una diagonal: si doblas ${figureName(p.figure)} por ella, las mitades no coinciden. No es un eje de simetría.`;
			return `No. Si doblas ${figureName(p.figure)} por la raya de puntos, las dos mitades no coinciden.`;
		case 'count': {
			const n = answerOf(p);
			const tail = p.shape === 'rectangulo' ? ' Sus diagonales no lo son.' : '';
			return `${cap(FIG_NAME[p.shape].the)} ${n === 0 ? 'no tiene' : 'tiene'} ${axesWords(n)}.${tail}`;
		}
		case 'complete':
			return 'Cada cuadro tiene su pareja al otro lado de la raya, a la misma distancia. Así, al doblar, las dos mitades coinciden.';
		case 'draw': {
			const n = cellsOf(p.half).length;
			return `La mitad tiene ${n} cuadros y la otra mitad, otros ${n}: en total, ${2 * n}.`;
		}
		case 'slide':
			return `Cada cuadro se mueve ${moveWords(p.dx, p.dy)}. La figura no gira: solo cambia de sitio.`;
		case 'pick': {
			const pos = ['El primer', 'El segundo', 'El tercer'][answerOf(p)];
			return `${pos} dibujo. Ahí la figura solo cambia de sitio. En los otros, gira o se da la vuelta.`;
		}
	}
}

/** Symmetry and slides (G5). Answers are 0 (sí) / 1 (no), a count, a position, or a mask of squared-paper cells. No written work. */
export const symmetry: Activity<SymmetryProblem, SymmetryDemo, null> = {
	id: 'symmetry',
	mistakes: SYMMETRY_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectSymmetry,
	diagnose: (p, { answer }) => diagnoseSymmetry(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as SymmetryMistake),
	worked: workedSymmetry,
	refuerzo(p) {
		switch (p.type) {
			case 'fold':
				return {
					kind: 'explore',
					text: 'La figura de puntos es la otra mitad doblada por la raya. Si cae justo encima, es un eje de simetría.',
					widget: { type: 'fold', figure: p.figure, axis: p.axis }
				};
			case 'count': {
				const n = symmetryAxes(p.shape).length;
				return {
					kind: 'explore',
					text: `${cap(FIG_NAME[p.shape].the)} ${n === 0 ? 'no tiene' : 'tiene'} ${axesWords(n)}. Mira por dónde se puede doblar.`,
					widget: { type: 'axes', shape: p.shape }
				};
			}
			case 'complete':
			case 'draw':
				return {
					kind: 'explore',
					text: 'Cada cuadro tiene su pareja al otro lado de la raya, a la misma distancia, como en un espejo.',
					widget: { type: 'mirror', half: p.half }
				};
			default:
				return {
					kind: 'explore',
					text: `Al deslizar, cada cuadro se mueve lo mismo: ${moveWords(p.dx, p.dy)}. La figura no gira.`,
					widget: { type: 'slide', cells: p.cells, dx: p.dx, dy: p.dy }
				};
		}
	},
	checkInText: 'Mira bien y responde.'
};
