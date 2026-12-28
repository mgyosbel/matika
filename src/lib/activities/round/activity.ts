import {
	answerOf,
	decider,
	diagnoseRound,
	neighbours,
	roundTo,
	ROUND_MISTAKES,
	type Place,
	type RoundMistake,
	type RoundProblem
} from '$lib/math/rounding';
import type { Activity, Step, Support } from '$lib/engine/types';

/** Demo Widgets: a number on the number line between its two neighbours, and an estimate worked out. */
export type RoundDemo =
	| { type: 'line'; n: number; to: Place }
	| { type: 'estimate'; a: number; b: number; op: '+' | '-'; to: Place };

export type RoundStep = Step<RoundProblem, RoundDemo>;

/** «la decena», «la centena». */
export const placeName = (to: Place) => (to === 10 ? 'decena' : 'centena');
/** The place whose digit decides: «unidades» for a ten, «decenas» for a hundred. */
export const digitName = (to: Place) => (to === 10 ? 'unidades' : 'decenas');
export const opSign = (op: '+' | '-') => (op === '+' ? '+' : '−');
/** The estimate instruction, at every Support level and in the Reto: «Redondea cada número a la decena y calcula.» */
export const estimateAsk = (to: Place) => `Redondea cada número a la ${placeName(to)} y calcula.`;

const opVerb = (op: '+' | '-') => (op === '+' ? 'suma' : 'resta');

const RULE = 'Si es 5 o más, se redondea hacia arriba; si es menor que 5, hacia abajo.';

/** Why n rounds the way it does: «La cifra de las unidades es 7, que es 5 o más, así que se redondea hacia arriba». */
function reason(n: number, to: Place): string {
	const d = decider(n, to);
	const why =
		d === 5
			? ', y con un 5 se redondea hacia arriba'
			: d > 5
				? ', que es 5 o más, así que se redondea hacia arriba'
				: ', que es menor que 5, así que se redondea hacia abajo';
	return `La cifra de las ${digitName(to)} es ${d}${why}`;
}

export function workedRound(p: RoundProblem): string {
	if (p.type === 'round') {
		const [lo, hi] = neighbours(p.n, p.to);
		return `El ${p.n} está entre el ${lo} y el ${hi}. ${reason(p.n, p.to)}: ${p.n} → ${roundTo(p.n, p.to)}.`;
	}
	const [ra, rb] = [roundTo(p.a, p.to), roundTo(p.b, p.to)];
	const s = opSign(p.op);
	return `Redondeamos: ${p.a} → ${ra} y ${p.b} → ${rb}. Luego ${ra} ${s} ${rb} = ${answerOf(p)}. Así que ${p.a} ${s} ${p.b} es más o menos ${answerOf(p)}.`;
}

function hintFor(p: RoundProblem, mistake: RoundMistake, support: Support): string {
	if (p.type === 'round') {
		const dig = `Mira la cifra de las ${digitName(p.to)} del ${p.n}.`;
		const line = support === 'guided' ? ' En la recta, mira a qué extremo está más cerca.' : '';
		switch (mistake) {
			case 'round:half-down':
				return p.n % p.to === p.to / 2
					? `El ${p.n} está justo en medio. Cuando está justo en medio, se redondea hacia arriba.`
					: `La cifra de las ${digitName(p.to)} del ${p.n} es un 5. Con un 5, se redondea hacia arriba.`;
			case 'round:wrong-place':
				return `Te pido redondear a la ${placeName(p.to)} más cercana. ${dig} ${RULE}`;
			default:
				return `${dig} ${RULE}${line}`;
		}
	}
	const place = placeName(p.to);
	if (support === 'guided')
		return `Calcula con los números redondeados: ${roundTo(p.a, p.to)} ${opSign(p.op)} ${roundTo(p.b, p.to)}.`;
	if (mistake === 'round:estimate-rounding')
		return `Revisa cómo has redondeado cada número a la ${place}: mira la cifra de las ${digitName(p.to)}. ${RULE}`;
	return `Para estimar, primero redondea cada número a la ${place}. Luego ${opVerb(p.op)} los números redondeados.`;
}

function refuerzoFor(p: RoundProblem): RoundStep {
	const n = p.type === 'round' ? p.n : p.a;
	const [lo, hi] = neighbours(n, p.to);
	return {
		kind: 'explore',
		text: `El ${n} está entre el ${lo} y el ${hi}. ${reason(n, p.to)}: ${n} → ${roundTo(n, p.to)}.`,
		widget: { type: 'line', n, to: p.to }
	};
}

/** Rounding to the nearest ten or hundred and estimating with rounded numbers (N6). No written work. */
export const round: Activity<RoundProblem, RoundDemo, null> = {
	id: 'round',
	mistakes: ROUND_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(Object.entries(p).sort(([a], [b]) => a.localeCompare(b))),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseRound(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as RoundMistake, support),
	worked: workedRound,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Lee bien si te pido la decena o la centena.'
};
