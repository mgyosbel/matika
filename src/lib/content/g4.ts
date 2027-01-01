import { lines, type LinesDemo, type LinesStep } from '$lib/activities/lines/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateClosure,
	generateDraw,
	generateGridPair,
	generateKind,
	generateObject,
	generatePair,
	generatePick,
	generateShape,
	type LineDraw,
	type LinesProblem,
	type Pair,
	type Relation
} from '$lib/math/lines';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: LinesProblem): LinesStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: LinesDemo): LinesStep => ({ kind: 'explore', text, widget });

const KIND_TEXT: Record<Support, string> = {
	guided: '¿Se tuerce? ¿Se dobla poco a poco o tiene esquinas? ¿Cómo es esta línea?',
	independent: '¿Cómo es esta línea?',
	paper: '¿Cómo es esta línea?'
};
const kind = (seed: number, support: Support) => step(KIND_TEXT[support], support, generateKind(seed));

const CLOSURE_TEXT: Record<Support, string> = {
	guided: 'Síguela con el dedo. ¿Tiene dos puntas sueltas, o vuelve al principio?',
	independent: '¿Es una línea abierta o cerrada?',
	paper: '¿Es una línea abierta o cerrada?'
};
const closure = (seed: number, support: Support) => step(CLOSURE_TEXT[support], support, generateClosure(seed));

const PAIR_TEXT: Record<Support, string> = {
	guided: '¿Se juntan? Si se cortan, ¿forman una esquina cuadrada? ¿Cómo son estas dos líneas?',
	independent: '¿Cómo son estas dos líneas?',
	paper: 'En tu cuaderno de cuadros, copia estas dos líneas siguiendo los cuadros y alárgalas. ¿Cómo son?'
};
const pair = (seed: number, support: Support, rels?: readonly Relation[]) => step(PAIR_TEXT[support], support, generatePair(seed, undefined, rels));

const SHAPE_TEXT: Record<Support, string> = {
	guided: 'Mira los lados a y b. ¿Están enfrente o se juntan en un vértice? ¿Cómo son?',
	independent: '¿Cómo son los lados a y b?',
	paper: '¿Cómo son los lados a y b?'
};
const shape = (seed: number, support: Support) => step(SHAPE_TEXT[support], support, generateShape(seed));

const OBJECT_TEXT: Record<Support, string> = {
	guided: 'Imagina que sus líneas siguen y siguen. ¿Se juntan? ¿Cómo son?',
	independent: 'Mira bien el dibujo. ¿Cómo son?',
	paper: 'Mira bien el dibujo. ¿Cómo son?'
};
const object = (seed: number, support: Support) => step(OBJECT_TEXT[support], support, generateObject(seed));

const PICK_TEXT: Record<Support, string> = {
	guided: 'Mira las tres parejas de líneas. Alárgalas con el dedo si hace falta.',
	independent: 'Busca la pareja que te piden.',
	paper: 'Busca la pareja que te piden.'
};
const pick = (seed: number, support: Support, target?: Relation) => step(PICK_TEXT[support], support, generatePick(seed, target));

const DRAW_TEXT = 'En tu cuaderno de cuadros, copia la raya y el punto. Por el punto, dibuja otra raya paralela, igual de larga, siguiendo los cuadros.';

const POLY: LineDraw = { kind: 'poligonal', closed: false, rot: 15, n: 4, amp: 35 };
const CURVE: LineDraw = { kind: 'curva', closed: false, rot: 160, n: 3, amp: 35 };

/** Hand-picked demo pairs, turned so that no line is level or upright. */
const PARALLEL: Pair = { a: [-80, -10, 40, -80], b: [-55, 33, 65, -37], rel: 'paralelas' };
const PERPENDICULAR: Pair = { a: [-70, -50, 70, 50], b: [50, -70, -50, 70], rel: 'perpendiculares' };
const SECANT: Pair = { a: [-80, 40, 80, -40], b: [-80, -20, 80, 20], rel: 'secantes' };
const SECANT_APART: Pair = { a: [-43.3, -55, -99.6, -22.5], b: [40, -55, 92, -25], rel: 'secantes' };

export const DEMO_PAIRS = [PARALLEL, PERPENDICULAR, SECANT, SECANT_APART];

/** Unit G4 · Líneas. Straight, curved and poligonal lines, open and closed; parallel and perpendicular lines and those that are neither. Angles are G7. */
export function unitG4(seed = Date.now()): Unit<LinesProblem, LinesDemo> {
	return {
		id: 'g4',
		title: 'Líneas',
		lessons: [
			{
				id: 'g4-l1',
				title: 'Rectas, curvas y poligonales',
				steps: [
					explore('Hay líneas de tres tipos. Toca cada una para oír su nombre.', {
						type: 'kinds',
						lines: [{ kind: 'recta', closed: false, rot: 150, n: 1, amp: 0 }, CURVE, POLY]
					}),
					explore('La recta no se tuerce nunca. La curva se dobla poco a poco, sin esquinas. La poligonal está hecha de trozos rectos y tiene esquinas.'),
					explore('Una línea abierta tiene dos puntas sueltas. Una cerrada vuelve al principio y encierra un trozo.', {
						type: 'closure',
						lines: [CURVE, { ...CURVE, closed: true, n: 6, amp: 20 }]
					}),
					explore('Una línea poligonal cerrada es un polígono, como el triángulo o el cuadrado de Figuras planas.', {
						type: 'closure',
						lines: [POLY, { ...POLY, closed: true, n: 5, amp: 16 }]
					}),
					kind(seed + 1, 'guided'),
					kind(seed + 2, 'guided'),
					closure(seed + 3, 'guided'),
					kind(seed + 4, 'independent'),
					closure(seed + 5, 'independent'),
					kind(seed + 6, 'independent'),
					closure(seed + 7, 'independent'),
					kind(seed + 8, 'independent')
				]
			},
			{
				id: 'g4-l2',
				title: 'Paralelas y perpendiculares',
				steps: [
					explore('Estas dos rectas son paralelas: van siempre a la misma distancia y nunca se juntan, por mucho que las alargues. Como las vías del tren.', {
						type: 'pair',
						pair: PARALLEL
					}),
					explore('Estas dos rectas son perpendiculares: se cortan formando una esquina cuadrada, como la de un libro. El cuadradito marca esa esquina.', {
						type: 'pair',
						pair: PERPENDICULAR
					}),
					explore('Perpendicular no quiere decir de pie. Las perpendiculares pueden estar giradas: lo que cuenta es la esquina cuadrada.'),
					step(PAIR_TEXT.guided, 'guided', { type: 'pair', pair: PERPENDICULAR }),
					pair(seed + 10, 'guided', ['paralelas', 'perpendiculares']),
					pair(seed + 11, 'guided', ['paralelas', 'perpendiculares']),
					pair(seed + 12, 'independent', ['paralelas', 'perpendiculares']),
					pair(seed + 13, 'independent', ['paralelas', 'perpendiculares']),
					pick(seed + 14, 'independent', 'perpendiculares'),
					pair(seed + 15, 'independent', ['paralelas', 'perpendiculares']),
					pick(seed + 16, 'independent', 'paralelas')
				]
			},
			{
				id: 'g4-l3',
				title: 'Ni paralelas ni perpendiculares',
				steps: [
					explore('Estas rectas se cortan, pero sin formar una esquina cuadrada. Se llaman secantes: no son ni paralelas ni perpendiculares.', {
						type: 'pair',
						pair: SECANT
					}),
					explore('Estas no se tocan… todavía. Si las alargas, acaban cortándose. Por eso no son paralelas: las paralelas nunca se juntan.', {
						type: 'pair',
						pair: SECANT_APART
					}),
					step(PAIR_TEXT.guided, 'guided', { type: 'pair', pair: SECANT_APART }),
					pair(seed + 20, 'guided'),
					pair(seed + 21, 'guided'),
					pick(seed + 22, 'guided', 'secantes'),
					pair(seed + 23, 'independent'),
					pair(seed + 24, 'independent'),
					pick(seed + 25, 'independent'),
					pair(seed + 26, 'independent'),
					pick(seed + 27, 'independent')
				]
			},
			{
				id: 'g4-l4',
				title: 'Líneas en las figuras y a nuestro alrededor',
				steps: [
					explore('En un rectángulo, los lados de enfrente son paralelos y los de al lado son perpendiculares: forman esquinas cuadradas.', {
						type: 'shape',
						shape: { kind: 'rectangulo', rot: 25 }
					}),
					explore('En un rombo, los lados de enfrente también son paralelos, pero los de al lado no forman esquinas cuadradas.', {
						type: 'shape',
						shape: { kind: 'rombo', rot: 160 }
					}),
					explore('Hay líneas por todas partes. Los raíles de las vías del tren son paralelos.', { type: 'object', object: 'vias' }),
					shape(seed + 30, 'guided'),
					object(seed + 31, 'guided'),
					shape(seed + 32, 'guided'),
					shape(seed + 33, 'independent'),
					object(seed + 34, 'independent'),
					shape(seed + 35, 'independent'),
					object(seed + 36, 'independent'),
					step(DRAW_TEXT, 'paper', generateDraw(seed + 37)),
					step(PAIR_TEXT.paper, 'paper', generateGridPair(seed + 38))
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => LinesProblem)[] = [
	(s) => generateKind(s),
	(s) => generatePair(s),
	(s) => generateClosure(s),
	(s) => generateShape(s),
	(s) => generatePair(s),
	(s) => generateObject(s),
	(s) => generatePick(s),
	(s) => generateGridPair(s)
];

/** Fresh problems for the G4 Unit Check-in (UI: Reto): a mix of every problem type. */
export function checkInG4(seed = Date.now()): LinesProblem[] {
	return checkInProblems(lines, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const g4 = defineUnit({ activity: lines, unit: unitG4, checkIn: checkInG4 });
