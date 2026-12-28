import type { Activity, Step, Support } from '$lib/engine/types';
import {
	answerOf,
	diagnoseEquality,
	EQUALITY_MISTAKES,
	equationText,
	sides,
	sideText,
	sideValue,
	type EqProblem,
	type EqualityMistake,
	type Side
} from '$lib/math/equality';

/** Demo Widget: a balanza with a side of an equality on each pan; it stays level only when both are worth the same. */
export type EqDemo = { left: Side; right: Side };

export type EqStep = Step<EqProblem, EqDemo>;

const hasBlank = (s: Side) => s.a === null || (s.op !== undefined && s.b === null);

/** The side with the blank, and the other one. */
function split(p: EqProblem): { blank: Side; other: Side } {
	const [l, r] = sides(p);
	return hasBlank(l) ? { blank: l, other: r } : { blank: r, other: l };
}

/** How to find the blank, true for every form: what is missing, or what to work out first. */
function strategy(p: EqProblem): string {
	const { blank, other } = split(p);
	if (other.op) return `Calcula primero ${sideText(other)}. Luego busca qué número hace que ${sideText(blank)} valga lo mismo.`;
	const n = other.a as number;
	if (blank.op === '+') return `¿Cuánto le falta a ${blank.a ?? blank.b} para llegar a ${n}?`;
	if (blank.a === null) return `Al número que falta le quitamos ${blank.b} y quedan ${n}, así que es más grande que ${n}: suma ${n} + ${blank.b}.`;
	return `A ${blank.a} le quitamos un número y quedan ${n}: resta ${blank.a} − ${n}.`;
}

const IGUAL = 'El = significa «igual a», no «el resultado es»: los dos lados tienen que valer lo mismo.';

function hintFor(p: EqProblem, mistake: EqualityMistake, support: Support): string {
	if (p.type === 'true-false') {
		const text =
			mistake === 'equality:answer-is'
				? `${IGUAL} Calcula cuánto vale cada lado y compáralos.`
				: 'Calcula cuánto vale cada lado del =. Si valen lo mismo, es verdadera; si no, es falsa.';
		return support === 'guided' ? `${text} Mira la balanza: solo está recta si los dos lados valen lo mismo.` : text;
	}
	const text =
		mistake === 'equality:answer-is'
			? `${IGUAL} ${strategy(p)}`
			: mistake === 'equality:add-all'
				? `No sumes todos los números. ${strategy(p)}`
				: mistake === 'equality:off-by-one'
					? 'Casi. Pon tu número en el hueco y calcula los dos lados: tienen que valer lo mismo.'
					: strategy(p);
	return support === 'guided' ? `${text} La balanza está recta: los dos platillos valen lo mismo.` : text;
}

/** A side and what it is worth: «5 + 3, que vale 8», or just «8». */
const described = (s: Side) => (s.op ? `${sideText(s)}, que vale ${sideValue(s)}` : sideText(s));

function workedEq(p: EqProblem): string {
	const [l, r] = sides(p);
	if (p.type === 'true-false') {
		const head = `A un lado del = hay ${described(l)}; al otro, ${described(r)}.`;
		return sideValue(l) === sideValue(r)
			? `${head} Valen lo mismo, así que ${equationText(p)} es verdadera.`
			: `${head} No valen lo mismo, así que es falsa.`;
	}
	const x = answerOf(p);
	const { blank, other } = split(p);
	const n = sideValue(other);
	const calc = other.op
		? `${sideText(other)} = ${n}.`
		: blank.op === '+'
			? `${n} − ${blank.a ?? blank.b} = ${x}.`
			: blank.a === null
				? `${n} + ${blank.b} = ${x}.`
				: `${blank.a} − ${n} = ${x}.`;
	const head = p.type === 'story' ? `Lo escribimos así: ${equationText(p)}. ` : '';
	return `${head}${calc} El número que falta es el ${x}: ${equationText(p, String(x))}, los dos lados valen ${n}.`;
}

/**
 * The equals sign as a balance (P2): true-or-false equalities, and the missing number on either side of the =,
 * in sums, subtractions and missing-start stories. A true-or-false answer is 1 (verdadera) or 0 (falsa).
 */
export const equality: Activity<EqProblem, EqDemo, null> = {
	id: 'equality',
	mistakes: EQUALITY_MISTAKES,
	initialWork: () => null,
	key: (p) => (p.type === 'story' ? `story:${p.join}:${p.change}:${p.end}` : `${p.type}:${equationText(p)}`),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseEquality(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as EqualityMistake, support),
	worked: workedEq,
	checkInText: 'Piensa y responde.'
};
