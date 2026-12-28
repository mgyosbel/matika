import type { Activity, Step } from '$lib/engine/types';
import {
	answerOf,
	CIRCLE_MISTAKES,
	classifySegment,
	diagnoseCircle,
	isCorrectCircle,
	offered,
	PART,
	randomSegment,
	SEG,
	segmentFor,
	YES,
	type CircleMistake,
	type CircleProblem,
	type Part,
	type Seg,
	type SegKind,
	type Thing
} from '$lib/math/circle';
import { rng } from '$lib/math/random';

/**
 * One demo picture: the circunferencia marked (`line`), the círculo shaded (`region`), or one segment
 * (`seg`), captioned by its computed kind and, with `cm`, its length.
 */
export type Panel = { mark: 'line' | 'region' } | { mark: 'seg'; seg: Seg; cm?: number };

/** Demo Widget: circles side by side, or everyday round things. */
export type CircleDemo = { type: 'circles'; panels: Panel[] } | { type: 'things'; things: Thing[] };

export type CircleStep = Step<CircleProblem, CircleDemo>;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export const PART_NAME: Record<Part, string> = { circunferencia: 'circunferencia', circulo: 'círculo' };
/** With its article: la circunferencia, el círculo. */
export const THE_PART: Record<Part, string> = { circunferencia: 'la circunferencia', circulo: 'el círculo' };
export const SEG_NAME: Record<SegKind, string> = { radio: 'radio', diametro: 'diámetro', cuerda: 'cuerda' };
/** With its article: el radio, el diámetro, la cuerda. */
export const THE_SEG: Record<SegKind, string> = { radio: 'el radio', diametro: 'el diámetro', cuerda: 'la cuerda' };
/** un radio, un diámetro, una cuerda. */
export const A_SEG: Record<SegKind, string> = { radio: 'un radio', diametro: 'un diámetro', cuerda: 'una cuerda' };
export const THING_NAME: Record<Thing, { the: string; of: string }> = {
	reloj: { the: 'el reloj', of: 'del reloj' },
	rueda: { the: 'la rueda', of: 'de la rueda' },
	plato: { the: 'el plato', of: 'del plato' },
	moneda: { the: 'la moneda', of: 'de la moneda' }
};

export const LINE = 'La circunferencia es la línea curva y cerrada: todos sus puntos están a la misma distancia del centro.';
export const REGION = 'El círculo es la superficie plana que encierra la circunferencia: la línea y todo lo de dentro.';
export const RADIO = 'El radio va del centro a la circunferencia.';
export const DIAMETRO = 'El diámetro va de un punto de la circunferencia a otro pasando por el centro.';
export const CUERDA = 'Una cuerda une dos puntos de la circunferencia.';
export const TWICE = 'El diámetro mide el doble que el radio: dos radios puestos en fila.';

/** A demo panel's caption, from its computed kind. */
export function caption(p: Panel): string {
	if (p.mark !== 'seg') return p.mark === 'line' ? 'Circunferencia: la línea' : 'Círculo: la línea y lo de dentro';
	const k = classifySegment(p.seg);
	const name = k ? cap(SEG_NAME[k]) : '';
	return p.cm ? `${name}: ${p.cm} cm` : name;
}

/** What the marked segment is, in words, from its computed kind. */
function segFacts(seg: Seg): string {
	switch (classifySegment(seg)) {
		case 'radio':
			return 'Este segmento va del centro a la circunferencia: es un radio.';
		case 'diametro':
			return 'Este segmento une dos puntos de la circunferencia y pasa por el centro: es un diámetro.';
		default:
			return 'Este segmento une dos puntos de la circunferencia, pero no pasa por el centro: es una cuerda.';
	}
}

/** What the problem states: «El radio mide 5 cm». */
export function givenOf(p: Extract<CircleProblem, { type: 'measure' }>): string {
	return p.dir === 'r2d' ? `El radio mide ${p.r} cm.` : `El diámetro mide ${2 * p.r} cm.`;
}

function partFacts(p: Extract<CircleProblem, { type: 'part' }>): string {
	if (p.thing) {
		const t = THING_NAME[p.thing];
		return p.part === 'circunferencia' ? `El borde ${t.of} es una línea curva: es una circunferencia.` : `El borde ${t.of} y todo lo de dentro forman una superficie plana: es un círculo.`;
	}
	return p.part === 'circunferencia' ? 'Está marcada solo la línea: es la circunferencia.' : 'Está pintado todo lo de dentro: es el círculo.';
}

function hintFor(p: CircleProblem, mistake: CircleMistake): string {
	switch (mistake) {
		case 'circle:line-region':
			return `${LINE} ${REGION}`;
		case 'circle:radius-diameter':
			if (p.type === 'measure') return `${TWICE} ${givenOf(p)}`;
			return `${RADIO} ${DIAMETRO} Mira dónde empieza y dónde acaba el segmento.`;
		case 'circle:radius-centre':
			return `${RADIO} ${CUERDA} Mira si uno de sus extremos está en el centro.`;
		case 'circle:chord-centre':
			return `${DIAMETRO} Es una cuerda que pasa por el centro. Mira si el segmento pasa por el punto del centro.`;
		case 'circle:chord-off-centre':
			return `${DIAMETRO} Mira si el segmento pasa por el punto del centro.`;
		case 'circle:plus-two':
			return p.type === 'measure' ? `${TWICE} ${p.dir === 'r2d' ? 'No se suman dos: se suma el radio dos veces' : 'No se restan dos: se reparte el diámetro en dos partes iguales'}. ${givenOf(p)}` : TWICE;
		default:
			switch (p.type) {
				case 'part':
					return `${LINE} ${REGION}`;
				case 'segment':
					return `${RADIO} ${DIAMETRO} ${CUERDA}`;
				case 'through':
					return `${DIAMETRO} Mira si el segmento pasa por el punto del centro.`;
				case 'measure':
					return `${TWICE} ${givenOf(p)}`;
			}
	}
}

export function workedCircle(p: CircleProblem): string {
	switch (p.type) {
		case 'part':
			return `${partFacts(p)} ${p.part === 'circunferencia' ? LINE : REGION}`;
		case 'segment':
			return segFacts(p.seg);
		case 'through':
			return answerOf(p) === YES ? `Sí. ${segFacts(p.seg)}` : `No. ${segFacts(p.seg)}`;
		case 'measure':
			return p.dir === 'r2d'
				? `El diámetro mide el doble que el radio: ${p.r} + ${p.r} = ${2 * p.r}. Mide ${2 * p.r} cm.`
				: `El radio mide la mitad que el diámetro: ${p.r} + ${p.r} = ${2 * p.r}, así que la mitad de ${2 * p.r} es ${p.r}. Mide ${p.r} cm.`;
	}
}

/** Circunferencia y círculo (G9). Answers are a PART or SEG index, 1/0 for yes/no, or a length in cm. No written work. */
export const circle: Activity<CircleProblem, CircleDemo, null> = {
	id: 'circle',
	mistakes: CIRCLE_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectCircle,
	diagnose: (p, { answer }) => diagnoseCircle(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as CircleMistake),
	worked: workedCircle,
	refuerzo(p) {
		const r = rng(JSON.stringify(p).length);
		switch (p.type) {
			case 'part':
				return {
					kind: 'explore',
					text: `${LINE} ${REGION}`,
					widget: { type: 'circles', panels: [{ mark: 'line' }, { mark: 'region' }] }
				};
			case 'segment':
			case 'through':
				return {
					kind: 'explore',
					text: `${RADIO} ${DIAMETRO} ${CUERDA} Un diámetro también es una cuerda: la que pasa por el centro.`,
					widget: { type: 'circles', panels: SEG.map((k) => ({ mark: 'seg' as const, seg: randomSegment(r, k) })) }
				};
			case 'measure': {
				const t = (p.turn + 40) % 360;
				return {
					kind: 'explore',
					text: `${TWICE} Si el radio mide ${p.r} cm, el diámetro mide ${p.r} + ${p.r} = ${2 * p.r} cm.`,
					widget: {
						type: 'circles',
						panels: [
							{ mark: 'seg', seg: segmentFor('radio', t), cm: p.r },
							{ mark: 'seg', seg: segmentFor('diametro', t), cm: 2 * p.r }
						]
					}
				};
			}
		}
	},
	checkInText: 'Mira bien cada circunferencia y responde.'
};

/** The option labels a problem offers, in order. */
export function optionLabels(p: CircleProblem): { label: string; value: number }[] {
	switch (p.type) {
		case 'part':
			return offered(p).map((i) => ({ label: cap(PART_NAME[PART[i]]), value: i }));
		case 'segment':
			return offered(p).map((i) => ({ label: cap(SEG_NAME[SEG[i]]), value: i }));
		case 'through':
			return offered(p).map((v) => ({ label: v === YES ? 'Sí' : 'No', value: v }));
		case 'measure':
			return offered(p).map((v) => ({ label: `${v} cm`, value: v }));
	}
}

/** The question under the picture. */
export function askOf(p: CircleProblem): string {
	switch (p.type) {
		case 'part':
			if (p.thing) {
				const t = THING_NAME[p.thing];
				return p.part === 'circunferencia' ? `El borde ${t.of}, ¿es una circunferencia o un círculo?` : `El borde ${t.of} y todo lo de dentro, ¿forman una circunferencia o un círculo?`;
			}
			return '¿Qué está marcado?';
		case 'segment':
			return '¿Qué es el segmento marcado?';
		case 'through':
			return 'Esta cuerda, ¿es un diámetro?';
		case 'measure':
			return `${givenOf(p)} ${p.dir === 'r2d' ? '¿Cuánto mide el diámetro?' : '¿Cuánto mide el radio?'}`;
	}
}
