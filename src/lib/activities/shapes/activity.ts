import {
	answerOf,
	diagnoseShapes,
	OBJECTS,
	SHAPE_NAME,
	SHAPES_MISTAKES,
	sidesOf,
	type CountWhat,
	type ObjectId,
	type ShapeDraw,
	type ShapeKind,
	type ShapeProblem,
	type ShapesMistake
} from '$lib/math/shapes';
import type { Activity, Step, Support } from '$lib/engine/types';

/** Demo Widgets: shapes to tap and hear, a shape to count by tapping its sides or vertices, a square to turn, an object and its shape. */
export type ShapeDemo =
	| { type: 'meet'; shapes: ShapeDraw[] }
	| { type: 'count'; shape: ShapeDraw; what: CountWhat }
	| { type: 'turn'; shape: ShapeDraw }
	| { type: 'object'; object: ObjectId };

export type ShapeStep = Step<ShapeProblem, ShapeDemo>;

/** "un cuadrado", for sentences. */
export const aShape = (k: ShapeKind) => `un ${SHAPE_NAME[k]}`;

/** What a shape looks like, in a child's words. */
export function describeShape(k: ShapeKind): string {
	switch (k) {
		case 'circulo':
			return 'El círculo es redondo y no tiene lados ni vértices.';
		case 'ovalo':
			return 'El óvalo es redondo pero alargado, como un huevo. No tiene lados ni vértices.';
		case 'cuadrado':
			return 'El cuadrado tiene 4 lados iguales y 4 vértices.';
		case 'rectangulo':
			return 'El rectángulo tiene 4 lados y 4 vértices: dos lados largos y dos cortos.';
		case 'rombo':
			return 'El rombo tiene 4 lados iguales, pero está aplastado: sus vértices no son como las esquinas de un cuadrado.';
		default:
			return `El ${SHAPE_NAME[k]} tiene ${sidesOf(k)} lados y ${sidesOf(k)} vértices.`;
	}
}

const kindOf = (p: ShapeProblem): ShapeKind | null =>
	p.type === 'name' || p.type === 'count' ? p.shape.kind : p.type === 'object' ? OBJECTS[p.object].shape : null;

function hintFor(p: ShapeProblem, mistake: ShapesMistake, support: Support): string {
	switch (mistake) {
		case 'shapes:square-rectangle':
			return 'Mira los lados. Si los 4 lados son iguales, es un cuadrado. Si dos son largos y dos cortos, es un rectángulo.';
		case 'shapes:tilted-square':
			return p.type === 'odd'
				? 'Aunque una figura esté girada, sigue siendo la misma figura. Busca la que tiene otra forma.'
				: 'Está girado, pero si lo pones recto, ¿qué figura es? Sus 4 lados son iguales y sus esquinas, rectas.';
		case 'shapes:miscount':
			return support === 'guided' || p.type !== 'count'
				? 'Cuenta los lados despacio, tocando cada uno. Empieza en un vértice y da la vuelta entera.'
				: 'Casi. Pon el dedo en un vértice y cuenta los lados dando la vuelta, sin repetir ninguno.';
		default: {
			if (p.type === 'odd') return 'Fíjate en cuántos lados tiene cada figura. Tres son iguales y una es distinta.';
			if (p.type === 'count') return p.what === 'lados' ? 'Los lados son las rayas rectas del borde. Cuéntalas.' : 'Los vértices son los picos, donde se juntan dos lados. Cuéntalos.';
			const k = kindOf(p)!;
			return sidesOf(k) ? 'Cuenta sus lados y piensa: ¿qué figura tiene esos lados?' : '¿Tiene lados rectos o es redonda?';
		}
	}
}

export function workedShapes(p: ShapeProblem): string {
	switch (p.type) {
		case 'name':
			return `Es ${aShape(p.shape.kind)}. ${describeShape(p.shape.kind)}${p.shape.kind === 'cuadrado' && p.shape.rot % 90 !== 0 ? ' Aunque esté girado, sigue siendo un cuadrado.' : ''}`;
		case 'count': {
			const n = sidesOf(p.shape.kind);
			return `Es ${aShape(p.shape.kind)}: tiene ${n} lados y ${n} vértices. Una figura tiene tantos vértices como lados.`;
		}
		case 'odd': {
			const i = answerOf(p);
			const odd = p.shapes[i].kind;
			const same = p.shapes[(i + 1) % p.shapes.length].kind;
			return `Tres son ${SHAPE_NAME[same]}s y la ${['primera', 'segunda', 'tercera', 'cuarta'][i]} es ${aShape(odd)}. ${describeShape(odd)}`;
		}
		case 'object': {
			const o = OBJECTS[p.object];
			return `${o.name[0].toUpperCase()}${o.name.slice(1)} tiene forma de ${SHAPE_NAME[o.shape]}. ${describeShape(o.shape)}`;
		}
	}
}

const LEVEL = (kind: ShapeKind): ShapeDraw => ({ kind, w: 0.9, h: kind === 'rectangulo' || kind === 'ovalo' ? 0.5 : kind === 'rombo' ? 0.55 : 0.9, rot: 0 });

/** Flat shapes (G2). Answers are shape codes, counts or positions. No written work. */
export const shapes: Activity<ShapeProblem, ShapeDemo, null> = {
	id: 'shapes',
	mistakes: SHAPES_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseShapes(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as ShapesMistake, support),
	worked: workedShapes,
	demoNeedsDone: (w) => w.type !== 'object',
	refuerzo(p) {
		if (p.type === 'odd') {
			const kinds = [...new Set(p.shapes.map((d) => d.kind))];
			return { kind: 'explore', text: 'Toca cada figura y escucha su nombre. ¿En qué se parecen y en qué no?', widget: { type: 'meet', shapes: kinds.map(LEVEL) } };
		}
		const k = kindOf(p)!;
		if (k === 'cuadrado' && p.type === 'name' && p.shape.rot % 90 !== 0)
			return { kind: 'explore', text: 'Gira el cuadrado. ¿Deja de ser un cuadrado?', widget: { type: 'turn', shape: LEVEL('cuadrado') } };
		if (sidesOf(k)) return { kind: 'explore', text: `Vamos a contar los lados de ${aShape(k)}. Toca cada lado.`, widget: { type: 'count', shape: LEVEL(k), what: 'lados' } };
		return { kind: 'explore', text: 'Toca cada figura y escucha su nombre.', widget: { type: 'meet', shapes: [LEVEL('circulo'), LEVEL('ovalo')] } };
	},
	checkInText: 'Mira bien la figura y responde.'
};
