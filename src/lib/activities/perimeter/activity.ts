import type { Activity, Step } from '$lib/engine/types';
import {
	cellsOf,
	diagnosePerimeter,
	isCorrectPerimeter,
	isRect,
	isSquare,
	offered,
	PERIMETER_MISTAKES,
	perimeter,
	rect,
	shapeOf,
	sides,
	unitOf,
	wordOf,
	type LengthUnit,
	type PerimeterMistake,
	type PerimeterProblem,
	type Pt,
	type Story
} from '$lib/math/perimeter';

/**
 * One demo picture. `sides` labels every side and captions the sum; `grid` draws the shape on
 * squared paper with its outline marked unit by unit; `cells` shades the squares inside, captioned
 * as not the perimeter.
 */
export type Panel = { pts: Pt[]; unit: LengthUnit; show: 'sides' | 'grid' | 'cells' };

export type PerimeterDemo = { panels: Panel[] };

/** The sides ticked so far on a Guided walk, by index, in the order they were tapped. */
export type PerimeterWork = number[];

export type PerimeterStep = Step<PerimeterProblem, PerimeterDemo>;

export const MARK = '#d0402b';

const RECT_SIDES = ['arriba', 'derecha', 'abajo', 'izquierda'] as const;

/** Label for a side-tick button; rectangles name each side so opposite sides are distinct. */
export function sideLabel(pts: Pt[], i: number, unit: LengthUnit): string {
	const value = len(sides(pts)[i], unit);
	return isRect(pts) ? `${RECT_SIDES[i]} ${value}` : value;
}

const NB = '\u00a0';
/** A length with its unit: «5 cm», «1 m». */
export const len = (n: number, u: LengthUnit) => `${n}${NB}${u}`;
/** «1 lado», «4 lados». */
export const lados = (n: number) => `${n}${NB}${n === 1 ? 'lado' : 'lados'}`;
const plus = (xs: number[]) => xs.join(' + ');

export const PERIMETER = 'El perímetro es lo que mide todo el borde de una figura: la suma de todos sus lados.';
export const EDGES = 'En papel de cuadritos, el perímetro se cuenta por los lados de cuadrito que hay en el borde, no por los cuadritos.';

export const STORY: Record<Story, { what: string; ask: string; done: string }> = {
	valla: {
		what: 'Queremos poner una valla alrededor de todo el huerto.',
		ask: '¿Cuánta valla hace falta?',
		done: 'La valla da toda la vuelta al huerto'
	},
	marco: {
		what: 'Vamos a poner un marco alrededor de todo el dibujo.',
		ask: '¿Cuánto mide el marco?',
		done: 'El marco da toda la vuelta al dibujo'
	},
	cinta: {
		what: 'Pegamos una cinta por todo el borde de la tarjeta.',
		ask: '¿Cuánta cinta hace falta?',
		done: 'La cinta da toda la vuelta a la tarjeta'
	}
};

/** «el cuadrado», «el rectángulo» or «la figura». */
function theShape(pts: Pt[]) {
	if (isSquare(pts)) return 'el cuadrado';
	return isRect(pts) ? 'el rectángulo' : 'la figura';
}

/** A demo panel's caption, from its shape. */
export function caption(p: Panel): string {
	const s = sides(p.pts);
	if (p.show === 'cells') return `${cellsOf(p.pts).length} cuadritos dentro: eso no es el perímetro`;
	if (p.show === 'grid') return `${perimeter(p.pts)} lados de cuadrito en el borde: ${len(perimeter(p.pts), p.unit)}`;
	return `${plus(s)} = ${len(perimeter(p.pts), p.unit)}`;
}

/** The question under the picture. */
export function askOf(p: PerimeterProblem): string {
	switch (p.type) {
		case 'walk':
			return '¿Cuánto mide el perímetro?';
		case 'ruler':
			return 'Mide los lados con la regla. ¿Cuánto mide el perímetro?';
		case 'grid':
			return 'Cada cuadrito mide 1\u00a0cm de lado. ¿Cuánto mide el perímetro?';
		case 'equal':
			return 'Es un cuadrado: sus 4 lados miden lo mismo. ¿Cuánto mide el perímetro?';
		case 'missing':
			return `El perímetro mide ${len(perimeter(p.pts), p.unit)}. ¿Cuánto mide el lado que falta?`;
		case 'word':
			return `${STORY[p.story].what} ${STORY[p.story].ask}`;
	}
}

/** The option labels of a word problem, in order; empty when the answer is typed. */
export function optionLabels(p: PerimeterProblem): { label: string; value: number }[] {
	return offered(p).map((v) => {
		const w = wordOf(v);
		return { label: len(w.n, w.unit), value: v };
	});
}

function hintFor(p: PerimeterProblem, mistake: PerimeterMistake): string {
	const pts = shapeOf(p);
	const u = unitOf(p);
	const n = pts.length;
	const total = perimeter(pts);
	switch (mistake) {
		case 'perimeter:area':
			return `Has contado los cuadritos de dentro. ${EDGES}`;
		case 'perimeter:corners':
			return `Has contado los cuadritos de fuera, y los de las esquinas sobran. ${EDGES}`;
		case 'perimeter:mixed-units':
			return `Los lados miden en ${u}, así que el perímetro también se mide en ${u}.`;
		case 'perimeter:half':
			return `${isSquare(pts) ? 'El cuadrado' : 'El rectángulo'} tiene 4 lados, y solo has sumado 2. Suma también los otros 2: los lados de enfrente miden lo mismo.`;
		case 'perimeter:half-and-mixed-units':
			return `Has sumado solo 2 de los 4 lados, y además en otra unidad. Suma también los otros 2 lados, y recuerda que se mide en ${u}.`;
		case 'perimeter:one-side':
			return `Eso mide un solo lado. ${PERIMETER}`;
		case 'perimeter:side-missed':
			return `Te has dejado un lado. ${cap(theShape(pts))} tiene ${lados(n)}: empieza en una esquina, da la vuelta entera y súmalos todos.`;
		case 'perimeter:side-twice':
			return `Has sumado un lado dos veces. Empieza en una esquina, da la vuelta entera y suma cada lado una sola vez.`;
		case 'perimeter:missing-sum':
			return `Has sumado los lados que conoces. El perímetro mide ${len(total, u)}: a ${total} quítale lo que suman los otros lados.`;
		case 'perimeter:missing-total':
			return `${len(total, u)} es todo el perímetro. El lado que falta es lo que queda: a ${total} quítale lo que suman los otros lados.`;
		default:
			switch (p.type) {
				case 'grid':
					return EDGES;
				case 'missing':
					return `El perímetro mide ${len(total, u)}. Suma los lados que conoces y quítaselo a ${total}.`;
				case 'equal':
					return `Un cuadrado tiene 4 lados iguales. Suma el lado 4 veces.`;
				default:
					return `${PERIMETER} ${cap(theShape(pts))} tiene ${lados(n)}.`;
			}
	}
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function workedPerimeter(p: PerimeterProblem): string {
	const pts = shapeOf(p);
	const s = sides(pts);
	const u = unitOf(p);
	const total = perimeter(pts);
	const sum = `${plus(s)} = ${total}`;
	switch (p.type) {
		case 'walk':
			return `Damos la vuelta entera y sumamos cada lado: ${sum}. El perímetro mide ${len(total, u)}.`;
		case 'ruler':
			return `La regla dice que un lado mide ${len(s[0], u)} y el otro ${len(s[1], u)}. Los lados de enfrente miden lo mismo: ${sum}. El perímetro mide ${len(total, u)}.`;
		case 'grid':
			return `Contamos los lados de cuadrito del borde, lado a lado: ${sum}. El perímetro mide ${len(total, u)}.`;
		case 'equal':
			return `Los 4 lados miden ${len(p.side, u)}: ${sum}. El perímetro mide ${len(total, u)}.`;
		case 'missing': {
			const others = s.filter((_, i) => i !== p.hide);
			const known = others.reduce((a, b) => a + b, 0);
			const x = s[p.hide];
			return `Los otros lados suman ${plus(others)} = ${known}. El perímetro mide ${total}, así que falta ${total} − ${known} = ${x}. El lado mide ${len(x, u)}.`;
		}
		case 'word':
			return `${STORY[p.story].done}: ${sum}. Hacen falta ${len(total, u)}.`;
	}
}

/** Perímetro (G6). Answers are a whole number (or, in a word problem, a length with its unit); the work is the sides ticked on a Guided walk. */
export const perimeterActivity: Activity<PerimeterProblem, PerimeterDemo, PerimeterWork> = {
	id: 'perimeter',
	mistakes: PERIMETER_MISTAKES,
	initialWork: () => [],
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectPerimeter,
	diagnose: (p, { answer }) => diagnosePerimeter(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as PerimeterMistake),
	worked: workedPerimeter,
	guide: (p, { support }) => (p.type === 'walk' && support === 'guided' ? 'Toca cada lado cuando lo sumes.' : null),
	refuerzo(p) {
		const pts = shapeOf(p);
		const u = unitOf(p);
		if (p.type === 'grid')
			return {
				kind: 'explore',
				text: `${EDGES} Cuenta los lados de cuadrito marcados: cada uno mide 1\u00a0cm.`,
				widget: {
					panels: [
						{ pts, unit: u, show: 'grid' },
						{ pts, unit: u, show: 'cells' }
					]
				}
			};
		const small = p.type === 'equal' ? rect(3, 3) : rect(4, 2);
		return {
			kind: 'explore',
			text: `${PERIMETER} Empieza en una esquina, da la vuelta entera y suma cada lado una sola vez.`,
			widget: {
				panels: [
					{ pts: small, unit: u, show: 'sides' },
					{ pts, unit: u, show: 'sides' }
				]
			}
		};
	},
	checkInText: 'Mira bien cada figura y responde.'
};

/** The sides a Guided walk has ticked, and their running sum. */
export function walkSum(p: PerimeterProblem, ticked: number[]): string {
	const s = sides(shapeOf(p));
	const xs = ticked.map((i) => s[i]);
	return xs.length ? `${plus(xs)} = ${xs.reduce((a, b) => a + b, 0)}` : '';
}
