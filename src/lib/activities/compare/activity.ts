import {
	answerOf,
	COMPARE_MISTAKES,
	diagnoseCompare,
	lineStart,
	EQ,
	SIGN_WORDS,
	SIGNS,
	sorted,
	type CompareMistake,
	type CompareProblem
} from '$lib/math/compare';
import { placeCount } from '$lib/math/place-value';
import type { Activity, Step, Support } from '$lib/engine/types';

/**
 * Demo Widgets: two numbers as blocks with the sign between them (or which is larger), a number line
 * with some numbers marked, and numbers put in order.
 */
export type CompareDemo =
	| { type: 'pair'; a: number; b: number; signs: boolean }
	| { type: 'line'; from: number; step: 1 | 10; marks: number[] }
	| { type: 'order'; items: number[]; dir: 'up' | 'down' };

export type CompareStep = Step<CompareProblem, CompareDemo>;

const tens = (n: number) => Math.floor(n / 10);
const ticks = (k: number) => `${k} ${k === 1 ? 'rayita' : 'rayitas'}`;

/** "el 29 es menor que el 31", "el 45 es igual al 45". */
export function signSentence(a: number, b: number, sign: number): string {
	return `el ${a} es ${SIGN_WORDS[sign]}${sign === EQ ? 'l' : ''} ${sign === EQ ? '' : 'el '}${b}`;
}

/** The sign written between a and b: "29 < 31". */
export const signed = (a: number, b: number, sign: number) => `${a} ${SIGNS[sign]} ${b}`;

/** Why a ? b: compare the tens first, then the units. */
function reason(a: number, b: number): string {
	if (a === b) return 'Tienen las mismas decenas y las mismas unidades.';
	if (tens(a) !== tens(b))
		return `El ${a} tiene ${placeCount(tens(a), 1)} y el ${b} tiene ${placeCount(tens(b), 1)}: es mayor el que tiene más decenas.`;
	return `Los dos tienen ${placeCount(tens(a), 1)}, así que miramos las unidades: el ${a} tiene ${placeCount(a % 10, 0)} y el ${b} tiene ${placeCount(b % 10, 0)}.`;
}

const TENS_FIRST = 'Compara primero las decenas. Si son iguales, compara las unidades.';

function hintFor(p: CompareProblem, mistake: CompareMistake, support: Support): string {
	switch (mistake) {
		case 'compare:units-first':
			if (p.type === 'compare' && tens(p.a) !== tens(p.b)) {
				const rods = p.show === 'blocks' && support !== 'paper' ? ' Las decenas son las barras rojas.' : '';
				return `Mira primero las decenas: el ${p.a} tiene ${placeCount(tens(p.a), 1)} y el ${p.b} tiene ${placeCount(tens(p.b), 1)}. Es mayor el que tiene más decenas, aunque tenga menos unidades.${rods}`;
			}
			if (p.type === 'order') return 'Ordena mirando primero las decenas. Las unidades solo deciden cuando las decenas son iguales.';
			break;
		case 'compare:sign-reversed':
			return 'La parte abierta del signo mira siempre al número mayor: 7 > 3 y 3 < 7.';
		case 'compare:order-reversed':
			if (p.type === 'order')
				return p.dir === 'up'
					? 'Te pido de menor a mayor: empieza por el más pequeño.'
					: 'Te pido de mayor a menor: empieza por el más grande.';
			break;
		case 'compare:one-tick-off':
			if (p.type === 'line')
				return `Casi: te has pasado o te has quedado corto por una rayita. Cuenta las rayitas desde el ${p.from}: cada una suma ${p.step}.`;
			break;
		case 'compare:wrong-direction':
			if (p.type === 'neighbour')
				return p.dir === 'after'
					? `Justo después va el número siguiente: uno más que el ${p.n}.`
					: `Justo antes va el número anterior: uno menos que el ${p.n}.`;
			break;
	}
	switch (p.type) {
		case 'compare':
			return TENS_FIRST;
		case 'order':
			return `Busca primero el número ${p.dir === 'up' ? 'más pequeño' : 'más grande'} y tócalo. Luego busca el siguiente.`;
		case 'line':
			return `Cuenta las rayitas desde el ${p.from}: cada una suma ${p.step}.`;
		case 'neighbour':
			return p.dir === 'after' ? `Justo después del ${p.n} va el número que es uno más.` : `Justo antes del ${p.n} va el número que es uno menos.`;
		case 'between':
			return `Busca el número que está en medio: mayor que el ${p.a} y menor que el ${p.a + 2}.`;
	}
}

export function workedCompare(p: CompareProblem): string {
	const c = answerOf(p);
	switch (p.type) {
		case 'compare': {
			if (!p.signs) return `${reason(p.a, p.b)} El mayor es el ${Math.max(p.a, p.b)}.`;
			return `${reason(p.a, p.b)} ${signed(p.a, p.b, c)}: ${signSentence(p.a, p.b, c)}.`;
		}
		case 'order': {
			const vals = sorted(p.items, p.dir).map((i) => p.items[i]);
			return p.dir === 'up'
				? `De menor a mayor: ${vals.join(' < ')}. Mira primero las decenas.`
				: `De mayor a menor: ${vals.join(' > ')}. Mira primero las decenas.`;
		}
		case 'line': {
			const list = Array.from({ length: p.at }, (_, i) => p.from + p.step * (i + 1));
			return `Desde el ${p.from}, contamos ${ticks(p.at)} de ${p.step} en ${p.step}: ${list.join(', ')}. Es el ${c}.`;
		}
		case 'neighbour':
			return p.dir === 'after'
				? `Justo después del ${p.n} va el ${c}, porque ${p.n} + 1 = ${c}.`
				: `Justo antes del ${p.n} va el ${c}, porque ${p.n} − 1 = ${c}.`;
		case 'between':
			return `${p.a}, ${c}, ${p.a + 2}: entre el ${p.a} y el ${p.a + 2} está el ${c}.`;
	}
}

/** A number line by ones that shows lo to hi (at most 10 apart) and the numbers in between, marked. */
const lineAround = (lo: number, hi: number): CompareDemo => {
	return { type: 'line', from: lineStart(lo, hi), step: 1, marks: Array.from({ length: hi - lo + 1 }, (_, i) => lo + i) };
};

function refuerzoFor(p: CompareProblem): CompareStep {
	switch (p.type) {
		case 'compare':
			return {
				kind: 'explore',
				text: `Mira el ${p.a} y el ${p.b} con bloques. ${TENS_FIRST}`,
				widget: { type: 'pair', a: p.a, b: p.b, signs: p.signs }
			};
		case 'order':
			return {
				kind: 'explore',
				text: 'En la recta, los números van de menor a mayor: cuanto más a la derecha, más grande.',
				widget: { type: 'line', from: 0, step: 10, marks: [...p.items].sort((x, y) => x - y) }
			};
		case 'line':
			return {
				kind: 'explore',
				text: `En esta recta, cada rayita suma ${p.step}. Mira cómo crecen los números hacia la derecha.`,
				widget: { type: 'line', from: p.from, step: p.step, marks: [answerOf(p)] }
			};
		case 'neighbour': {
			const [lo, hi] = [Math.min(p.n, answerOf(p)), Math.max(p.n, answerOf(p))];
			return {
				kind: 'explore',
				text: `En la recta, el ${lo} va justo antes del ${hi} y el ${hi} va justo después del ${lo}.`,
				widget: lineAround(lo, hi)
			};
		}
		case 'between':
			return {
				kind: 'explore',
				text: `En la recta, el ${p.a + 1} está entre el ${p.a} y el ${p.a + 2}.`,
				widget: lineAround(p.a, p.a + 2)
			};
	}
}

/** Comparing and ordering numbers to 99 (N3). No written work. */
export const compare: Activity<CompareProblem, CompareDemo, null> = {
	id: 'compare',
	mistakes: COMPARE_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(Object.entries(p).sort(([a], [b]) => a.localeCompare(b))),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseCompare(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as CompareMistake, support),
	worked: workedCompare,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Lee bien qué te pide cada pregunta.'
};
