import type { Activity, Step, Support } from '$lib/engine/types';
import {
	answerOf,
	blankPart,
	diagnoseEquality,
	EQUALITY_MISTAKES,
	equationText,
	generateBlank,
	generateStory,
	generateTrueFalse,
	isTrue,
	sides,
	sideText,
	sideValue,
	type BlankForm,
	type EqProblem,
	type EqualityMistake,
	type Side,
	type TfForm
} from '$lib/math/equality';

/** Demo Widget: a balanza with a side of an equality on each pan; it stays level only when both are worth the same. */
export type EqDemo = { left: Side; right: Side };

export type EqStep = Step<EqProblem, EqDemo>;

/** How to find the blank, true for every form: what is missing, or what to work out first. */
function strategy(p: EqProblem): string {
	const { blank, other, kind, known } = blankPart(p);
	if (other.op) return `Calcula primero ${sideText(other)}. Luego busca qué número hace que ${sideText(blank)} valga lo mismo.`;
	const n = other.a as number;
	if (kind === 'solo') return `Los dos lados tienen que valer lo mismo: ${n}.`;
	if (kind === 'add') return `¿Cuánto le falta a ${known} para llegar a ${n}?`;
	if (kind === 'sub-start') return `Al número que falta le quitamos ${known} y quedan ${n}, así que es más grande que ${n}: suma ${n} + ${known}.`;
	return `A ${known} le quitamos un número y quedan ${n}: resta ${known} − ${n}.`;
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
	const { other, kind, known } = blankPart(p);
	const n = sideValue(other);
	const calc = other.op
		? `${sideText(other)} = ${n}.`
		: kind === 'solo'
			? `${n} = ${x}.`
			: kind === 'add'
				? `${n} − ${known} = ${x}.`
				: kind === 'sub-start'
					? `${n} + ${known} = ${x}.`
					: `${known} − ${n} = ${x}.`;
	const head = p.type === 'story' ? `Lo escribimos así: ${equationText(p)}. ` : '';
	return `${head}${calc} El número que falta es el ${x}: ${equationText(p, String(x))}, los dos lados valen ${n}.`;
}

const problemKey = (p: EqProblem) => (p.type === 'story' ? `story:${p.join}:${p.change}:${p.end}` : `${p.type}:${equationText(p)}`);

function seedFrom(p: EqProblem): number {
	let h = 17;
	for (const ch of problemKey(p)) h = (h * 31 + ch.charCodeAt(0)) | 0;
	return Math.abs(h) + 1;
}

function tfForm(p: EqProblem): TfForm {
	const [l, r] = sides(p);
	if (l.op && r.op) return 'both';
	if (l.op) return 'left';
	if (r.op) return 'right';
	return 'same';
}

function blankForm(p: EqProblem): BlankForm {
	const [l, r] = sides(p);
	if (l.op && r.op) return 'both';
	if (l.op) return l.op === '+' ? 'add' : l.a === null ? 'sub-start' : 'sub-change';
	return r.op === '+' ? 'add-right' : 'sub-right';
}

/** A guided version of the failed problem with new numbers, keeping the same form. */
function refuerzoFor(p: EqProblem): EqStep {
	const seed = seedFrom(p);
	const original = problemKey(p);
	if (p.type === 'true-false') {
		const form = tfForm(p);
		const truth = isTrue(p);
		let next = generateTrueFalse(seed, form, truth);
		if (problemKey(next) === original) next = generateTrueFalse(seed + 1, form, truth);
		return {
			kind: 'practice',
			text: 'Probemos con otros números. Mira la balanza: solo está recta si los dos lados valen lo mismo.',
			problem: next,
			support: 'guided'
		};
	}
	if (p.type === 'story') {
		let next = generateStory(seed, p.join);
		if (problemKey(next) === original) next = generateStory(seed + 1, p.join);
		return {
			kind: 'practice',
			text: 'Probemos con otra historia parecida. La igualdad y la balanza te ayudan.',
			problem: next,
			support: 'guided'
		};
	}
	const form = blankForm(p);
	let next = generateBlank(seed, form);
	if (problemKey(next) === original) next = generateBlank(seed + 1, form);
	return {
		kind: 'practice',
		text: 'Probemos con otros números. Mira la balanza: los dos lados tienen que valer lo mismo.',
		problem: next,
		support: 'guided'
	};
}

/**
 * The equals sign as a balance (P2): true-or-false equalities, and the missing number on either side of the =,
 * in sums, subtractions and missing-start stories. A true-or-false answer is 1 (verdadera) or 0 (falsa).
 */
export const equality: Activity<EqProblem, EqDemo, null> = {
	id: 'equality',
	mistakes: EQUALITY_MISTAKES,
	initialWork: () => null,
	key: problemKey,
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseEquality(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as EqualityMistake, support),
	worked: workedEq,
	refuerzo: refuerzoFor,
	checkInText: 'Piensa y responde.'
};
