import type { Activity, Step } from '$lib/engine/types';
import { formatNumber } from '$lib/math/format';
import { PLACE_NAMES, placeCount } from '$lib/math/place-value';
import {
	answerOf,
	diagnosePowersOfTen,
	opOf,
	places,
	POWERS_OF_TEN_MISTAKES,
	separatorAsZero,
	shifted,
	shiftExample,
	SHIFT_OPTIONS,
	storyText,
	type Op,
	type PowersMistake,
	type PowersProblem
} from '$lib/math/powers-of-ten';

/** Demo Widget: n on the place-value chart, and below it n × 10^k or n : 10^k, its digits moved. */
export type PowersDemo = { type: 'chart'; n: number; k: number; op: Op };

export type PowersStep = Step<PowersProblem, PowersDemo>;

const f = formatNumber;
const pow = (k: number) => f(10 ** k);
const sign = (op: Op) => (op === 'times' ? '×' : ':');
const side = (op: Op) => (op === 'times' ? 'izquierda' : 'derecha');
const verb = (op: Op, k: number) => (op === 'times' ? `multiplicar por ${pow(k)}` : `dividir entre ${pow(k)}`);
/** The place the units reach (× 10^k), or that reaches the units (: 10^k). */
const moved = (op: Op, k: number) => (op === 'times' ? `las unidades pasan a ser ${PLACE_NAMES[k]}` : `las ${PLACE_NAMES[k]} pasan a ser unidades`);
/** What fills the places the digits leave empty on × 10^k. */
const zerosBelow = (k: number) => (k === 1 ? 'el hueco de las unidades se llena con un 0' : 'los huecos que quedan a la derecha se llenan con ceros');

/** The question in a line: «45 × 100 =», «3400 : 100 =», «3 × 40 =». */
export function questionOf(p: PowersProblem): string {
	switch (p.type) {
		case 'times':
		case 'divide':
			return `${f(p.n)} ${sign(p.type)} ${pow(p.k)} =`;
		case 'multiple':
			return `${p.b} × ${f(p.a * 10 ** p.k)} =`;
		case 'shift':
			return `Al ${verb(p.op, p.k)}, ¿cómo se mueven las cifras?`;
		case 'story':
			return storyText(p);
	}
}

/** The answer as said: a number, or for a shift its option. */
export const answerLabel = (p: PowersProblem) => (p.type === 'shift' ? SHIFT_OPTIONS.find((o) => o.value === answerOf(p))!.label : f(answerOf(p)));

/** The method for n × 10^k or n : 10^k, true for any such problem. */
const shiftHint = (op: Op, k: number) => `Al ${verb(op, k)}, cada cifra pasa ${places(k)} a la ${side(op)}: ${moved(op, k)}.`;

/** The space between thousands and hundreds, in the number given or in the answer. */
function separatorHint(p: PowersProblem): string {
	const o = opOf(p);
	if (o && o.op === 'divide' && separatorAsZero(o.n) !== null)
		return `El espacio pequeño de ${f(o.n)} no es un cero: solo separa las unidades de millar de las centenas para leerlo mejor. ${shiftHint(o.op, o.k)}`;
	return `El espacio pequeño entre las unidades de millar y las centenas no es un cero: solo ayuda a leer el número. Cuenta bien cuántas cifras tiene tu resultado.`;
}

function multipleHint(p: Extract<PowersProblem, { type: 'multiple' }>, mistake: PowersMistake): string {
	const { a, b, k } = p;
	const whole = `${f(a * 10 ** k)} ${a === 1 ? 'es' : 'son'} ${placeCount(a, k)}.`;
	switch (mistake) {
		case 'powers-of-ten:table-fact':
			return `Revisa la tabla: ${b} × ${a} = ${a * b}. Luego cada cifra pasa ${places(k)} a la izquierda.`;
		case 'powers-of-ten:separator-zero':
			return separatorHint(p);
		case 'powers-of-ten:wrong-zeros':
			return `Cuidado con los ceros: ${whole} Al multiplicar ${b} × ${a} te salen ${PLACE_NAMES[k]}, no unidades. Luego mueve cada cifra ${places(k)} a la izquierda.`;
	}
	return `${whole} Multiplica ${b} × ${a} y luego mueve cada cifra ${places(k)} a la izquierda.`;
}

/** Hints never refer to the chart, so they hold at every support level, and never give the answer. */
export function hintFor(p: PowersProblem, mistake: PowersMistake): string {
	if (p.type === 'multiple') return multipleHint(p, mistake);
	if (p.type === 'shift') {
		if (mistake === 'powers-of-ten:wrong-op')
			return p.op === 'times'
				? 'Al multiplicar, el número se hace más grande. ¿Hacia qué lado tienen que ir las cifras para valer más?'
				: 'Al dividir, el número se hace más pequeño. ¿Hacia qué lado tienen que ir las cifras para valer menos?';
		return `Cuenta cuántos ceros tiene el ${pow(p.k)}: cada cifra se mueve un lugar por cada cero.`;
	}
	const { op, n, k } = opOf(p)!;
	const story = p.type === 'story' ? `Aquí hay que ${op === 'times' ? 'multiplicar' : 'dividir'}: ${f(n)} ${sign(op)} ${pow(k)}. ` : '';
	switch (mistake) {
		case 'powers-of-ten:wrong-op':
			return op === 'times'
				? `${story}El signo × es multiplicar: tiene que salir un número más grande que ${f(n)}. ${shiftHint(op, k)}`
				: `${story}El signo : es dividir: tiene que salir un número más pequeño que ${f(n)}. ${shiftHint(op, k)}`;
		case 'powers-of-ten:separator-zero':
			return story + separatorHint(p);
		case 'powers-of-ten:zeros-in-front':
			return `${story}Un cero delante no cambia el número: 045 sigue siendo 45. ${shiftHint(op, k)} Después, ${zerosBelow(k)}.`;
		case 'powers-of-ten:wrong-zeros':
			return `${story}${shiftHint(op, k)} Cuenta bien los lugares.`;
	}
	return story + shiftHint(op, k);
}

function workedShift(op: Op, n: number, k: number): string {
	const c = shifted(op, n, k);
	const then = op === 'times' ? `Después, ${zerosBelow(k)}.` : k === 1 ? 'El 0 del final se va.' : `Los ${k} ceros del final se van.`;
	return `${f(n)} ${sign(op)} ${pow(k)}: cada cifra pasa ${places(k)} a la ${side(op)}, y ${moved(op, k)}. ${then} ¡Son ${f(c)}!`;
}

export function workedPowers(p: PowersProblem): string {
	switch (p.type) {
		case 'times':
		case 'divide':
			return workedShift(p.type, p.n, p.k);
		case 'multiple': {
			const { a, b, k } = p;
			return `${f(a * 10 ** k)} ${a === 1 ? 'es' : 'son'} ${placeCount(a, k)}. ${b} × ${a} = ${a * b}, así que ${b} × ${f(a * 10 ** k)} son ${a * b} ${PLACE_NAMES[k]}: cada cifra del ${a * b} pasa ${places(k)} a la izquierda. ¡Son ${f(answerOf(p))}!`;
		}
		case 'shift':
			return `Al ${verb(p.op, p.k)}, cada cifra se mueve un lugar por cada cero del ${pow(p.k)}, hacia la ${side(p.op)}: ${moved(p.op, p.k)}. ¡${answerLabel(p)}!`;
		case 'story':
			return `Hay que ${p.op === 'times' ? 'multiplicar' : 'dividir'}. ${workedShift(p.op, p.n, p.k)}`;
	}
}

/** The concrete Refuerzo: the move drawn on the place-value chart. */
export function refuerzoOf(p: PowersProblem): PowersStep {
	if (p.type === 'multiple') {
		const { a, b, k } = p;
		return {
			kind: 'explore',
			text: `Vamos a verlo en la tabla de valores. Primero la tabla: ${b} × ${a} = ${a * b}. Como son ${PLACE_NAMES[k]}, cada cifra del ${a * b} se mueve ${places(k)} a la izquierda. Mira dónde acaba cada cifra.`,
			widget: { type: 'chart', n: a * b, k, op: 'times' }
		};
	}
	const o = p.type === 'shift' ? { op: p.op, k: p.k, n: shiftExample(p.op, p.k) } : opOf(p)!;
	const example = p.type === 'shift' ? ` Por ejemplo, con el ${f(o.n)}.` : '';
	return {
		kind: 'explore',
		text: `Vamos a verlo en la tabla de valores.${example} Al ${verb(o.op, o.k)}, cada cifra se mueve ${places(o.k)} a la ${side(o.op)}. Mira dónde acaba cada cifra.`,
		widget: { type: 'chart', n: o.n, k: o.k, op: o.op }
	};
}

/** Multiplying and dividing by 10, 100 and 1000 (X11) as digits moving on the place-value chart. */
export const powersOfTen: Activity<PowersProblem, PowersDemo, null> = {
	id: 'powers-of-ten',
	mistakes: POWERS_OF_TEN_MISTAKES,
	initialWork: () => null,
	key: (p) => {
		switch (p.type) {
			case 'times':
			case 'divide':
				return `${p.type}:${p.n}:${p.k}`;
			case 'multiple':
				return `multiple:${p.b}x${p.a}:${p.k}`;
			case 'shift':
				return `shift:${p.op}:${p.k}`;
			case 'story':
				return `story:${p.story}:${p.n}:${p.k}`;
		}
	},
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnosePowersOfTen(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as PowersMistake),
	worked: workedPowers,
	refuerzo: refuerzoOf,
	checkInText: 'Piensa y responde.'
};
