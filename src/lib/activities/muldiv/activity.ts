import type { Activity, Step, Support } from '$lib/engine/types';
import {
	answerOfMulDiv,
	calcText,
	cap,
	diagnoseMulDiv,
	diagnoseOp,
	diagnoseTwo,
	generateMulDiv,
	generateTwo,
	MULDIV_MISTAKES,
	mulDivParts,
	mulDivSentence,
	OP_OPTIONS,
	opOfType,
	timesWord,
	twoAnswer,
	twoCalc,
	twoMid,
	twoMidSentence,
	twoParts,
	twoSentence,
	type MulDivMistake,
	type MulDivStory,
	type MulDivType,
	type TwoMulDiv,
	type TwoType
} from '$lib/math/muldiv';

/**
 * A Practice Step. op: pick the operation from the story and its bars (the four signs, always in the same order).
 * solve: answer a one-step story. steps: a two-step story, step 1 (the work) and then the answer. whole: a
 * two-step story in one entry.
 */
export type MulDivProblem =
	| { task: 'op'; story: MulDivStory }
	| { task: 'solve'; story: MulDivStory }
	| { task: 'steps'; story: TwoMulDiv }
	| { task: 'whole'; story: TwoMulDiv };

/** Demo Widget: a story and its bars, or a two-step story and both; `reveal` fills in the ?. */
export type MulDivDemo = { story: MulDivStory; reveal?: boolean } | { two: TwoMulDiv; reveal?: boolean };
export type MulDivStep = Step<MulDivProblem, MulDivDemo>;

export const isTwo = (p: MulDivProblem): p is Extract<MulDivProblem, { story: TwoMulDiv }> => p.task === 'steps' || p.task === 'whole';

export function answerOf(p: MulDivProblem): number {
	switch (p.task) {
		case 'op':
			return OP_OPTIONS.indexOf(opOfType(p.story.type));
		case 'solve':
			return answerOfMulDiv(p.story);
		case 'steps':
		case 'whole':
			return twoAnswer(p.story);
	}
}

/**
 * An operation Step never uses «el doble»: 2 × 4 is also 4 + 4, so + would be honestly right too. Its «veces»
 * stories are «el triple», «4 veces» or «5 veces».
 */
export const generateOne = (seed: number, task: 'op' | 'solve', type: MulDivType, times?: number): MulDivProblem => ({
	task,
	story: generateMulDiv(seed, type, undefined, times ?? (task === 'op' && type === 'times' ? 3 + (Math.abs(seed) % 3) : undefined))
});
export const generateTwoProblem = (seed: number, task: 'steps' | 'whole', type: TwoType): MulDivProblem => ({
	task,
	story: generateTwo(seed, type)
});

const OF: Record<string, string> = { martes: 'del martes', lunes: 'del lunes', parque: 'del parque', plaza: 'de la plaza' };
/** «la de Ana», «la del lunes», «la de la plaza». */
const barOf = (name: string) => `la ${OF[name] ?? `de ${name}`}`;

/** Why the story multiplies or divides, true for the story alone, never referring to a picture or giving the answer. */
export function why(s: MulDivStory): string {
	const { a, b } = s;
	switch (s.type) {
		case 'groups':
			return `Son ${a} grupos iguales de ${b}, así que multiplicamos`;
		case 'share':
			return `Repartimos ${a} en ${b} partes iguales, así que dividimos`;
		case 'group':
			return `Buscamos cuántos grupos de ${b} caben en ${a}, así que dividimos`;
		case 'times':
			return b <= 3
				? `«${cap(timesWord(b))}» es ${b} veces ${a}: ${b} grupos de ${a}, así que multiplicamos`
				: `${b} veces ${a} son ${b} grupos de ${a}, así que multiplicamos`;
		case 'half':
			return `La mitad es repartir ${a} en 2 partes iguales, así que dividimos`;
	}
}

/** The table the right answer comes from: n × b and a : b use the table of b, b veces a the table of a. */
const tableOf = (s: MulDivStory) => (s.type === 'times' ? s.a : s.b);

/** The bars of a story in words, as drawn, with the ? where the answer goes. */
export function modelSay(s: MulDivStory): string {
	const { a, b } = s;
	const [x, y] = (mulDivParts(s).names ?? ['', '']).map(barOf);
	switch (s.type) {
		case 'groups':
			return `Abajo, ${a} trozos iguales de ${b}. Arriba, el total, que es lo que no sabemos (?).`;
		case 'share':
			return `Arriba, el total: ${a}. Abajo, ${b} trozos iguales. Lo que mide cada trozo es lo que no sabemos (?).`;
		case 'group':
			return `Arriba, el total: ${a}. Abajo, trozos de ${b}. Cuántos trozos caben es lo que no sabemos (?).`;
		case 'times':
			return `La barra ${y.slice(3)} mide ${a}. ${cap(x)} son ${b} trozos como ella. Lo que mide en total es lo que no sabemos (?).`;
		case 'half':
			return `La barra ${x.slice(3)} mide ${a} y se parte en 2 trozos iguales. ${cap(y)} mide un trozo: es lo que no sabemos (?).`;
	}
}

/** What the bars show, for an operation Step (they are always on screen there). Never names the operation. */
function barsClue(s: MulDivStory): string {
	const { a, b } = s;
	const [x, y] = (mulDivParts(s).names ?? ['', '']).map(barOf);
	switch (s.type) {
		case 'groups':
			return `Mira las barras: hay ${a} trozos iguales de ${b} y buscamos el total.`;
		case 'share':
			return `Mira las barras: el total es ${a}, partido en ${b} trozos iguales, y buscamos lo que mide cada trozo.`;
		case 'group':
			return `Mira las barras: el total es ${a}, cada trozo mide ${b}, y buscamos cuántos trozos caben.`;
		case 'times':
			return `Mira las barras: ${x} son ${b} trozos iguales a ${y}, no ${b} más.`;
		case 'half':
			return `Mira las barras: ${x} se parte en 2 trozos iguales y ${y} mide uno.`;
	}
}

function opHint(s: MulDivStory, mistake: MulDivMistake): string {
	const lead: Partial<Record<MulDivMistake, string>> = {
		'muldiv:veces-plus': `«${cap(timesWord(s.b))}» no es sumar ${s.b}.`,
		'muldiv:added': 'Sumar no sirve aquí.',
		'muldiv:subtracted': 'Restar no sirve aquí.',
		'muldiv:swapped-op': opOfType(s.type) === '×' ? 'Buscamos algo más grande que cada trozo.' : 'Buscamos algo más pequeño que el total.'
	};
	return `${lead[mistake] ?? ''} ${barsClue(s)}`.trim();
}

function solveHint(s: MulDivStory, mistake: MulDivMistake): string {
	const w = `${why(s)}: ${calcText(s)}.`;
	switch (mistake) {
		case 'muldiv:veces-plus':
			return `«${cap(timesWord(s.b))}» no es sumar ${s.b}. ${w}`;
		case 'muldiv:swapped-op':
			return opOfType(s.type) === '×'
				? `Al juntar grupos iguales sale más que cada grupo. ${w}`
				: `Al repartir o hacer grupos sale menos que ${s.a}. ${w}`;
		case 'muldiv:added':
			return `Sumar los números no sirve aquí. ${w}`;
		case 'muldiv:subtracted':
			return `Restar no sirve aquí. ${w}`;
		case 'muldiv:divisor':
			return s.type === 'half'
				? `El 2 dice en cuántas partes se parte, no lo que mide cada una. ${w}`
				: `${s.b} es el número entre el que dividimos, no lo que pregunta el problema. ${w}`;
		case 'muldiv:answered-number':
			return `Ese número ya está en el problema. Lee otra vez la pregunta. ${why(s)}.`;
		case 'muldiv:table-fact':
			return `La operación es buena, ${calcText(s)}, pero revisa el resultado con la tabla del ${tableOf(s)}.`;
	}
	return `Lee el problema despacio. ${w}`;
}

function twoHint(s: TwoMulDiv, mistake: MulDivMistake): string {
	const t = twoParts(s);
	const step1 = `Primero: «${t.hidden}» ${t.why[0]}: ${twoCalc(s, 1)}.`;
	switch (mistake) {
		case 'muldiv:step-one-wrong':
			return `Revisa el paso 1. ${step1}`;
		case 'muldiv:step-one-only':
			return `Ese número contesta el paso 1, «${t.hidden}», pero el problema sigue. ${t.why[1]}.`;
		case 'muldiv:wrong-op-step':
			return `Uno de los pasos usa otra operación. ${t.why[0]}. ${t.why[1]}.`;
		case 'muldiv:answered-number':
			return `Ese número ya está en el problema. Hay que hacer dos pasos. ${step1}`;
	}
	return `Lee el problema despacio. Hay dos pasos. ${step1}`;
}

/** Hints never give the answer, and only an operation Step (whose bars are always shown) refers to the bars. */
export function hintFor(p: MulDivProblem, mistake: MulDivMistake): string {
	switch (p.task) {
		case 'op':
			return opHint(p.story, mistake);
		case 'solve':
			return solveHint(p.story, mistake);
		default:
			return twoHint(p.story, mistake);
	}
}

export function workedFor(p: MulDivProblem): string {
	if (isTwo(p)) {
		const s = p.story;
		const t = twoParts(s);
		return `Paso 1: ${t.why[0]}: ${twoCalc(s, 1)} = ${twoMid(s)}. ${twoMidSentence(s)} Paso 2: ${t.why[1]}: ${twoCalc(s, 2)} = ${twoAnswer(s)}. ${twoSentence(s)}`;
	}
	const s = p.story;
	if (p.task === 'op') return `${why(s)}. La operación es ${opOfType(s.type) === '×' ? 'la multiplicación' : 'la división'}: ${calcText(s)}.`;
	return `${why(s)}: ${calcText(s)} = ${answerOfMulDiv(s)}. ${mulDivSentence(s)}`;
}

/** The bars of both steps in words. */
export const twoModelSay = (s: TwoMulDiv) =>
	`Primero unas barras para «${twoParts(s).hidden}». Su resultado pasa a las segundas barras, y el signo ? va en lo que pregunta el problema.`;

/**
 * Word problems that multiply or divide, with bar models (X12). Its own Activity rather than an extension of S9's
 * problems: the stories, bars and mistakes are new, and S9's stay frozen. It reuses S9's two-box entry. The only
 * written work is the result of step 1 on a steps Step; it is checked before the answer.
 */
export const muldiv: Activity<MulDivProblem, MulDivDemo, number | null> = {
	id: 'muldiv',
	mistakes: MULDIV_MISTAKES,
	initialWork: () => null,
	key: (p) => (isTwo(p) ? `${p.task}:${p.story.type}:${p.story.a}:${p.story.b}:${p.story.c}` : `${p.task}:${p.story.type}:${p.story.ctx}:${p.story.a}:${p.story.b}`),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer, work }) => {
		switch (p.task) {
			case 'op':
				return diagnoseOp(p.story, OP_OPTIONS[answer] ?? '+');
			case 'solve':
				return diagnoseMulDiv(p.story, answer);
			case 'steps':
				return diagnoseTwo(p.story, answer, work);
			case 'whole':
				return diagnoseTwo(p.story, answer);
		}
	},
	hint: (p, mistake) => hintFor(p, mistake as MulDivMistake),
	worked: workedFor,
	prompt: (p, { work }) => (p.task === 'steps' && work === null ? `Primero contesta el paso 1: «${twoParts(p.story).hidden}»` : null),
	refuerzo: (p) =>
		isTwo(p)
			? { kind: 'explore', text: `Vamos a verlo con barras. ${twoModelSay(p.story)}`, widget: { two: p.story } }
			: { kind: 'explore', text: `Vamos a verlo con barras. ${modelSay(p.story)}`, widget: { story: p.story } },
	checkInText: 'Lee el problema y contesta.'
};

export const SOLVE_TEXT: Record<Support, string> = {
	guided: 'Mira las barras: ¿multiplicamos o dividimos? Escribe la respuesta.',
	independent: 'Piensa: ¿multiplicamos o dividimos? Escribe la respuesta.',
	paper: 'Dibuja las barras en tu cuaderno, con los números y el signo ? en lo que no sabes. Resuelve y escribe la respuesta.'
};
export const OP_TEXT: Record<Support, string> = {
	guided: 'Lee el problema y mira las barras. ¿Qué operación lo resuelve?',
	independent: '¿Qué operación resuelve el problema?',
	paper: 'Copia las barras en tu cuaderno. ¿Qué operación resuelve el problema?'
};
export const STEPS_TEXT: Record<Support, string> = {
	guided: 'Mira las barras. Contesta primero el paso 1 y luego el paso 2.',
	independent: 'Contesta primero el paso 1 y luego el paso 2.',
	paper: 'Dibuja las barras de los dos pasos en tu cuaderno. Escribe los dos resultados.'
};
export const WHOLE_TEXT: Record<Support, string> = {
	guided: 'Hay dos pasos. Piensa qué hay que saber primero. Escribe la respuesta.',
	independent: 'Hay dos pasos. Escribe la respuesta.',
	paper: 'Resuelve los dos pasos en tu cuaderno, con barras. Escribe la respuesta.'
};
