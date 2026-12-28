import type { Activity, Step } from '$lib/engine/types';
import {
	answerOfLength,
	cm,
	diagnoseLength,
	isCorrectLength,
	LENGTH_MISTAKES,
	thingName,
	tolerance,
	UNIT_THINGS,
	type LengthMistake,
	type LengthProblem
} from '$lib/math/length';
import type { LongThing } from '$lib/math/measure';
import { CHILDREN, the } from '$lib/activities/measure/activity';

/** Demo Widgets: two children laying their palmos, counting the cm spaces on a ruler, tiras of 10 cm making 1 m. */
export type LengthDemo =
	| { type: 'palmos'; thing: LongThing; size: number; widths: [number, number] }
	| { type: 'ruler'; thing: LongThing; length: number }
	| { type: 'metre' };

export type LengthStep = Step<LengthProblem, LengthDemo>;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const theThing = (t: LongThing) => the(thingName(t));
const largo = (t: LongThing) => (thingName(t).feminine ? 'larga' : 'largo');
const tens = (from: number) => Array.from({ length: (100 - from) / 10 }, (_, i) => from + 10 * (i + 1)).join(', ');
const unitWord = { cm: 'centímetros', m: 'metros' } as const;

/** The longer and shorter of two things, by index. */
const longer = (p: Extract<LengthProblem, { type: 'combine' }>) => (p.lengths[0] > p.lengths[1] ? 0 : 1);

export function question(p: LengthProblem): string {
	switch (p.type) {
		case 'palmos':
			return `¿Quién tiene el palmo más ${p.ask === 'more' ? 'grande' : 'pequeño'}?`;
		case 'read':
			return `¿Cuántos centímetros mide ${theThing(p.thing)}?`;
		case 'estimate':
			return `¿Cuántos centímetros crees que mide ${theThing(p.thing)}?`;
		case 'draw':
			return '¿En qué número de la regla acaba tu raya?';
		case 'metre':
			return p.have === 0 ? '¿Cuántos centímetros tiene 1\u00a0metro?' : `Tenemos ${cm(p.have)} de cuerda. ¿Cuántos centímetros faltan para 1\u00a0metro?`;
		case 'unit':
			return `¿Cuánto mide, más o menos, ${the(UNIT_THINGS[p.thing])}?`;
		case 'combine': {
			const [a, b] = p.things.map(theThing);
			if (p.ask === 'sum') return `Si ponemos ${a} y ${b} uno detrás de otro, ¿cuántos centímetros miden juntos?`;
			const l = longer(p);
			return `¿Cuántos centímetros más ${largo(p.things[l])} es ${theThing(p.things[l])} que ${theThing(p.things[1 - l])}?`;
		}
	}
}

/** The labels of a multiple-choice problem, by answer index; null when the answer is a number. */
export function options(p: LengthProblem): string[] | null {
	switch (p.type) {
		case 'palmos':
			return [...CHILDREN];
		case 'unit':
			return p.units.map((u) => `${UNIT_THINGS[p.thing].n}\u00a0${u}`);
		default:
			return null;
	}
}

function hintFor(p: LengthProblem, mistake: LengthMistake): string {
	switch (mistake) {
		case 'ruler:counted-ticks':
			return 'Has contado las rayas. Cuenta los espacios entre raya y raya: cada espacio es 1 centímetro.';
		case 'ruler:from-one':
			if (p.type === 'read' && p.start === 1)
				return 'Aquí no empieza en el 0, sino en el 1. Cuenta solo los centímetros que ocupa, desde el 1 hasta donde acaba.';
			if (p.type === 'draw') return 'La raya empieza en el 0 de la regla, no en el 1. Así acaba justo en el número de centímetros.';
			return 'La regla empieza en el 0, no en el 1. Mira el número justo donde acaba.';
		case 'ruler:forgot-start':
			if (p.type === 'read')
				return `${cap(theThing(p.thing))} no empieza en el 0, sino en el ${p.start}. Cuenta los centímetros desde el ${p.start} hasta donde acaba.`;
			break;
		case 'ruler:read-start':
			return 'Ese número es donde empieza. Mira también dónde acaba y cuenta los centímetros de en medio.';
		case 'ruler:more-units-bigger':
			return 'Al que le salen más palmos tiene el palmo más pequeño. Cuanto más grande es el palmo, menos veces cabe.';
		case 'ruler:cm-m-swapped':
			if (p.type === 'metre') return 'En 1 metro caben muchos centímetros: 100.';
			return 'Un centímetro es muy pequeño, como el ancho de una uña. Un metro es como un paso muy largo.';
		case 'ruler:strips-not-cm':
			return 'Has contado tiras. Cada tira mide 10 centímetros: cuenta de 10 en 10.';
		case 'ruler:estimate-far':
			return 'Mira el trocito de 1 cm. ¿Cuántos trocitos así cabrían, más o menos, a lo largo?';
		case 'ruler:sum-for-diff':
			return 'Te preguntan cuánto más largo es uno, no cuánto miden juntos. Mira cuánto sobresale el más largo.';
	}
	switch (p.type) {
		case 'palmos':
			return 'Cuenta los palmos de cada uno. Cuanto más grande es el palmo, menos veces cabe.';
		case 'read':
			return p.start === 0 ? 'Empieza en el 0. Mira el número justo donde acaba.' : `Empieza en el ${p.start}. Cuenta los centímetros hasta donde acaba.`;
		case 'estimate':
			return 'Mira el trocito de 1 cm y piensa cuántos cabrían a lo largo.';
		case 'draw':
			return 'Empieza la raya en el 0 de la regla y acábala en el número de centímetros que te piden.';
		case 'metre':
			return 'Cuenta de 10 en 10 hasta llegar a 100.';
		case 'unit':
			return 'Un centímetro es muy pequeño, como el ancho de una uña. Un metro es como un paso muy largo.';
		case 'combine':
			return p.ask === 'sum' ? 'Suma lo que mide cada uno.' : 'Mira cuánto sobresale el más largo del más corto.';
	}
}

export function workedLength(p: LengthProblem): string {
	switch (p.type) {
		case 'palmos': {
			const [a, b] = p.widths.map((w) => p.size / w);
			const big = CHILDREN[p.widths[0] > p.widths[1] ? 0 : 1];
			const small = CHILDREN[p.widths[0] > p.widths[1] ? 1 : 0];
			return `${cap(theThing(p.thing))} mide ${a} palmos de ${CHILDREN[0]} y ${b} palmos de ${CHILDREN[1]}. Al que le salen menos palmos tiene el palmo más grande: ${big}. El palmo de ${small} es más pequeño. Por eso medimos en centímetros: son iguales para todos.`;
		}
		case 'read': {
			const end = p.start + p.length;
			const t = cap(theThing(p.thing));
			if (p.start === 0) return `${t} empieza en el 0 y acaba en el ${end}. Mide ${cm(p.length)}.`;
			return `${t} empieza en el ${p.start} y acaba en el ${end}. Del ${p.start} al ${end} hay ${p.length} espacios: ${end} − ${p.start} = ${p.length}. Mide ${cm(p.length)}.`;
		}
		case 'estimate': {
			const t = tolerance(p.length);
			return `${cap(theThing(p.thing))} mide ${cm(p.length)}. Cualquier número del ${Math.max(1, p.length - t)} al ${p.length + t} es una buena estimación. Ahora lo medimos con la regla.`;
		}
		case 'draw':
			return `Pones el 0 de la regla donde empieza la raya y la trazas hasta el ${p.cm}. La raya mide ${cm(p.cm)} y acaba en el ${p.cm}.`;
		case 'metre':
			if (p.have === 0) return `1 metro son 10 tiras de 10 cm: ${tens(0)}. 1 m = 100 cm.`;
			return `Contamos de 10 en 10 desde ${p.have} hasta 100: ${tens(p.have)}. Faltan ${cm(100 - p.have)}.`;
		case 'unit': {
			const t = UNIT_THINGS[p.thing];
			const why = t.unit === 'cm' ? 'Es pequeño: se mide en centímetros.' : 'Es grande: se mide en metros.';
			return `${cap(the(t))} mide unos ${t.n} ${unitWord[t.unit]}, ${t.n}\u00a0${t.unit}. ${why}`;
		}
		case 'combine': {
			const [a, b] = p.lengths;
			const [ta, tb] = p.things.map(theThing);
			if (p.ask === 'sum') return `${cap(ta)} mide ${cm(a)} y ${tb} ${cm(b)}. Juntos: ${a} + ${b} = ${a + b}. Miden ${cm(a + b)}.`;
			const l = longer(p);
			const [L, S] = [p.lengths[l], p.lengths[1 - l]];
			return `${cap(ta)} mide ${cm(a)} y ${tb} ${cm(b)}. ${L} − ${S} = ${L - S}. ${cap(theThing(p.things[l]))} es ${cm(L - S)} más ${largo(p.things[l])}.`;
		}
	}
}

function refuerzo(p: LengthProblem): LengthStep | null {
	switch (p.type) {
		case 'palmos':
			return {
				kind: 'explore',
				text: 'Toca «Otro» y mira cómo mide cada uno con sus palmos.',
				widget: { type: 'palmos', thing: p.thing, size: p.size, widths: p.widths }
			};
		case 'read':
			return {
				kind: 'explore',
				text: 'Toca «Otro» y cuenta los espacios de la regla, desde el 0.',
				widget: { type: 'ruler', thing: p.thing, length: p.length }
			};
		case 'metre':
			return { kind: 'explore', text: 'Toca «Otra tira» hasta llegar a 1 metro. Cuenta de 10 en 10.', widget: { type: 'metre' } };
		default:
			return null;
	}
}

/**
 * Length in cm and m (M2): why we need a standard unit, reading a ruler from 0, the metre, cm or m,
 * adding and comparing lengths. Answers are numbers or option indexes. No written work.
 */
export const ruler: Activity<LengthProblem, LengthDemo, null> = {
	id: 'ruler',
	mistakes: LENGTH_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectLength,
	diagnose: (p, { answer }) => diagnoseLength(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as LengthMistake),
	worked: workedLength,
	demoNeedsDone: () => true,
	refuerzo,
	checkInText: 'Mira bien y responde.'
};
