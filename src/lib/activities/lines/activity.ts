import {
	answerOf,
	diagnoseLines,
	isCorrectLines,
	LINE_OBJECTS,
	LINES_MISTAKES,
	randomPair,
	relationIn,
	segmentsMeet,
	type LineDraw,
	type LineObjectId,
	type LinesMistake,
	type LinesProblem,
	type Pair,
	type Relation,
	type SideShape
} from '$lib/math/lines';
import { rng } from '$lib/math/random';
import type { Activity, Step } from '$lib/engine/types';

/**
 * Demo Widgets: lines to tap and hear their kind, an open and a closed line side by side, a pair
 * with its clue drawn in (the same distance apart, the square corner, or the lines extended until
 * they meet), a shape with its parallel and perpendicular sides, an everyday thing next to its pair.
 */
export type LinesDemo =
	| { type: 'kinds'; lines: LineDraw[] }
	| { type: 'closure'; lines: LineDraw[] }
	| { type: 'pair'; pair: Pair }
	| { type: 'shape'; shape: SideShape }
	| { type: 'object'; object: LineObjectId };

export type LinesStep = Step<LinesProblem, LinesDemo>;

/** "paralelas" or "paralelos": lines (las rectas) are feminine, sides (los lados) masculine. */
export function relWord(rel: Relation, masc = false): string {
	if (rel === 'paralelas') return masc ? 'paralelos' : 'paralelas';
	if (rel === 'perpendiculares') return 'perpendiculares';
	return masc ? 'ni paralelos ni perpendiculares' : 'ni paralelas ni perpendiculares';
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const KIND_WORD = { recta: 'recta', curva: 'curva', poligonal: 'poligonal' };

/** True when the problem's lines are masculine nouns (lados, raíles, peldaños). */
export const isMasc = (p: LinesProblem) => p.type === 'shape' || (p.type === 'object' && LINE_OBJECTS[p.object].masc);

const SQUARE = 'una esquina cuadrada, como la de un libro';

function hintFor(p: LinesProblem, mistake: LinesMistake): string {
	const m = isMasc(p);
	switch (mistake) {
		case 'lines:vertical':
			return `Perpendicular no quiere decir de pie. Dos líneas son perpendiculares cuando se cortan formando ${SQUARE}, estén como estén giradas.`;
		case 'lines:crossing':
			return `Que se corten no basta. ¿Forman ${SQUARE}? Si la esquina es más abierta o más cerrada, no son perpendiculares.`;
		case 'lines:short-segments':
			return 'Aunque ahora no se tocan, si las alargas con el dedo acaban cortándose. Las paralelas nunca se juntan, por mucho que las alargues.';
		case 'lines:parallel':
			return `Mira la distancia de ${m ? 'uno a otro' : 'una a otra'}: es la misma en todas partes. Por mucho que ${m ? 'los' : 'las'} alargues, nunca se juntan.`;
		case 'lines:kind':
			return 'Una línea recta no se tuerce nunca. Una curva se dobla poco a poco, sin esquinas. Una poligonal está hecha de trozos rectos y tiene esquinas.';
		case 'lines:gap':
			return 'Cuenta los cuadritos desde una raya hasta la otra, en línea recta. Es lo mismo que contar desde la raya hasta el punto.';
		case 'lines:closed':
			return 'Sigue la línea con el dedo. Si tiene dos puntas sueltas, es abierta. Si vuelves al principio sin levantar el dedo y encierra un trozo, es cerrada.';
		default:
			if (p.type === 'pick')
				return `Las paralelas nunca se juntan. Las perpendiculares se cortan formando ${SQUARE}. Las demás se cortan, o se cortarían, sin esquina cuadrada.`;
			return `Fíjate: si nunca se juntan, son ${relWord('paralelas', m)}. Si se cortan formando ${SQUARE}, son perpendiculares. Si no, no son ni una cosa ni otra.`;
	}
}

function explainRel(rel: Relation, masc: boolean, apart: boolean): string {
	if (rel === 'paralelas')
		return `Son ${relWord(rel, masc)}: van siempre a la misma distancia y nunca se juntan, por mucho que ${masc ? 'los' : 'las'} alargues.`;
	if (rel === 'perpendiculares') return `Son perpendiculares: se cortan formando ${SQUARE}.`;
	return `${apart ? 'Si las alargas, se cortan' : 'Se cortan'}, pero sin formar una esquina cuadrada: son secantes, no son ${relWord(rel, masc)}.`;
}

export function workedLines(p: LinesProblem): string {
	switch (p.type) {
		case 'kind': {
			const k = p.line.kind;
			const why = k === 'recta' ? 'no se tuerce nunca' : k === 'curva' ? 'se dobla poco a poco, sin esquinas' : 'está hecha de trozos rectos y tiene esquinas';
			const poly = k === 'poligonal' && p.line.closed ? ' Como es cerrada, es un polígono.' : '';
			return `Es una línea ${KIND_WORD[k]}: ${why}.${poly}`;
		}
		case 'closure':
			return p.line.closed
				? `Es cerrada: si la sigues con el dedo, vuelves al principio y encierra un trozo.${p.line.kind === 'poligonal' ? ' Una línea poligonal cerrada es un polígono.' : ''}`
				: 'Es abierta: tiene dos puntas sueltas y no encierra nada.';
		case 'pair':
			return explainRel(p.pair.rel, false, !segmentsMeet(p.pair.a, p.pair.b));
		case 'shape': {
			const rel = relationIn(p);
			const where = p.sides[1] === (p.sides[0] + 2) % 4 ? 'Son lados de enfrente.' : 'Son lados de al lado, que se juntan en un vértice.';
			const name = { rectangulo: 'el rectángulo', cuadrado: 'el cuadrado', rombo: 'el rombo' }[p.shape.kind];
			const tail = rel === 'secantes' ? ` En ${name}, los lados que se juntan no forman esquina cuadrada.` : '';
			return `${where} ${explainRel(rel, true, false)}${tail}`;
		}
		case 'object': {
			const o = LINE_OBJECTS[p.object];
			return `En ${o.name}, ${o.parts}: ${explainRel(o.rel, o.masc, false)[0].toLowerCase()}${explainRel(o.rel, o.masc, false).slice(1)}`;
		}
		case 'draw':
			return `Hay ${p.gap} cuadritos entre las dos rayas, en toda su longitud: van siempre a la misma distancia, así que son paralelas.`;
		case 'pick': {
			const i = answerOf(p);
			const pos = ['La primera', 'La segunda', 'La tercera'][i];
			return `${pos} pareja. ${explainRel(p.target, false, !segmentsMeet(p.pairs[i].a, p.pairs[i].b))}`;
		}
	}
}

const LEVEL_KINDS: LineDraw[] = [
	{ kind: 'recta', closed: false, rot: 160, n: 1, amp: 0 },
	{ kind: 'curva', closed: false, rot: 20, n: 3, amp: 35 },
	{ kind: 'poligonal', closed: false, rot: 0, n: 4, amp: 35 }
];

/** Lines (G4). Answers are kind, open/closed and relation indexes, or a position. No written work. */
export const lines: Activity<LinesProblem, LinesDemo, null> = {
	id: 'lines',
	mistakes: LINES_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectLines,
	diagnose: (p, { answer }) => diagnoseLines(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as LinesMistake),
	worked: workedLines,
	demoNeedsDone: (w) => w.type === 'kinds',
	refuerzo(p) {
		if (p.type === 'kind') return { kind: 'explore', text: 'Toca cada línea y escucha cómo se llama.', widget: { type: 'kinds', lines: LEVEL_KINDS } };
		if (p.type === 'closure')
			return {
				kind: 'explore',
				text: 'La abierta tiene dos puntas sueltas. La cerrada vuelve al principio y encierra un trozo.',
				widget: {
					type: 'closure',
					lines: [
						{ ...p.line, closed: false },
						{ ...p.line, closed: true }
					]
				}
			};
		if (p.type === 'draw')
			return {
				kind: 'explore',
				text: 'Las paralelas van siempre a la misma distancia. En papel de cuadros, se ve contando los cuadritos que hay entre ellas.'
			};
		if (p.type === 'shape')
			return {
				kind: 'explore',
				text: 'En un rectángulo, los lados de enfrente son paralelos y los de al lado son perpendiculares.',
				widget: { type: 'shape', shape: { kind: 'rectangulo', rot: p.shape.rot } }
			};
		if (p.type === 'object')
			return { kind: 'explore', text: `Mira ${LINE_OBJECTS[p.object].name} y sus líneas.`, widget: { type: 'object', object: p.object } };
		const rel = p.type === 'pick' ? p.target : p.pair.rel;
		const pair = p.type === 'pair' ? p.pair : randomPair(rng(JSON.stringify(p).length), rel);
		return { kind: 'explore', text: explainRel(rel, false, !segmentsMeet(pair.a, pair.b)), widget: { type: 'pair', pair } };
	},
	checkInText: 'Mira bien las líneas y responde.'
};
