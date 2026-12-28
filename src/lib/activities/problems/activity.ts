import type { Activity, Step, Support } from '$lib/engine/types';
import { opSign } from '$lib/math/format';
import {
	answerOfStory,
	answerSentence,
	barModel,
	diagnoseSolve,
	generateStory,
	opOf,
	PROBLEMS_MISTAKES,
	storyParts,
	type ProblemsMistake,
	type Story,
	type StoryType
} from '$lib/math/problems';
import { between, rng } from '$lib/math/random';
import {
	diagnoseTwoStep,
	generateTwoStep,
	midOf,
	midSentence,
	twoStepAnswer,
	twoStepOps,
	twoStepParts,
	twoStepSentence,
	type TwoStep,
	type TwoStepType
} from '$lib/math/two-step';

/**
 * A Practice Step on one story. question: pick what the story asks among 3 questions (`order[i]` 0 is the
 * question, 1 and 2 ask for x and y). model: pick the story's bar model of 2 (`right` is its index). label:
 * type the story number missing from a bar label. solve: answer the story in a sentence.
 */
export type ProblemsProblem =
	| { task: 'question'; story: Story; order: number[] }
	| { task: 'model'; story: Story; right: number }
	| { task: 'label'; story: Story; blank: 'x' | 'y' }
	| { task: 'solve'; story: Story };

/**
 * A Practice Step on a two-step story (S10). hidden: pick the question to answer first among 3 (`order[i]` 0 is
 * the hidden question, 1 the story's question, 2 one it already answers). steps: answer step 1 (the work) and
 * then step 2 (the answer). whole: answer the whole story in one entry.
 */
export type TwoStepProblem =
	| { task: 'hidden'; story: TwoStep; order: number[] }
	| { task: 'steps'; story: TwoStep }
	| { task: 'whole'; story: TwoStep };

export type AnyProblemsProblem = ProblemsProblem | TwoStepProblem;

/** Demo Widget: a story with its question picked out, and its bar model when `bars` is set (`reveal` fills in the ?). */
export type ProblemsDemo = { story: Story; bars: boolean; reveal?: boolean };

/** Demo Widget of a two-step story: its two bar models when `bars` is set; `reveal` fills in both results. */
export type TwoStepDemo = { two: TwoStep; bars: boolean; reveal?: boolean };

export type AnyProblemsDemo = ProblemsDemo | TwoStepDemo;

export type ProblemsStep = Step<ProblemsProblem, ProblemsDemo>;
export type TwoStepStep = Step<TwoStepProblem, TwoStepDemo>;

export const isTwoStep = (p: AnyProblemsProblem): p is TwoStepProblem => p.task === 'hidden' || p.task === 'steps' || p.task === 'whole';

/** The value the Learner enters: an option index or a number (on a steps Step, the answer of step 2). */
export function answerOf(p: AnyProblemsProblem): number {
	switch (p.task) {
		case 'hidden':
			return p.order.indexOf(0);
		case 'steps':
		case 'whole':
			return twoStepAnswer(p.story);
		case 'question':
			return p.order.indexOf(0);
		case 'model':
			return p.right;
		case 'label':
			return p.story[p.blank];
		case 'solve':
			return answerOfStory(p.story);
	}
}

/** The options of a question Step, in order. */
export const questionOptions = (p: Extract<ProblemsProblem, { task: 'question' }>) => {
	const t = storyParts(p.story);
	return p.order.map((o) => (o === 0 ? t.question : t.known[o - 1]));
};

/** The options of a hidden Step, in order. */
export const hiddenOptions = (p: Extract<TwoStepProblem, { task: 'hidden' }>) => {
	const t = twoStepParts(p.story);
	return p.order.map((o) => [t.hidden, t.question, t.known][o]);
};

/** The two bar models of a model Step, in order. */
export const modelOptions = (p: Extract<ProblemsProblem, { task: 'model' }>) =>
	p.right === 0 ? [barModel(p.story, 'right'), barModel(p.story, 'wrong')] : [barModel(p.story, 'wrong'), barModel(p.story, 'right')];

export function generateProblem(seed: number, task: ProblemsProblem['task'], type: StoryType, ctx?: number): ProblemsProblem {
	const story = generateStory(seed, type, ctx);
	const r = rng(seed + 11);
	switch (task) {
		case 'question': {
			const order = [0, 1, 2];
			for (let i = 2; i > 0; i--) {
				const j = between(r, 0, i);
				[order[i], order[j]] = [order[j], order[i]];
			}
			return { task, story, order };
		}
		case 'model':
			return { task, story, right: between(r, 0, 1) };
		case 'label':
			return { task, story, blank: r() < 0.5 ? 'x' : 'y' };
		case 'solve':
			return { task, story };
	}
}

export function generateTwoStepProblem(seed: number, task: TwoStepProblem['task'], type: TwoStepType): TwoStepProblem {
	const story = generateTwoStep(seed, type);
	if (task !== 'hidden') return { task, story };
	const r = rng(seed + 11);
	const order = [0, 1, 2];
	for (let i = 2; i > 0; i--) {
		const j = between(r, 0, i);
		[order[i], order[j]] = [order[j], order[i]];
	}
	return { task, story, order };
}

/** Why the story adds or subtracts, in words: true for the story alone, never referring to a picture. */
function why(s: Story): string {
	const { x, y } = s;
	switch (s.type) {
		case 'join':
			return `Se juntan ${x} y ${y}: el total es más que ${x}, así que sumamos`;
		case 'separate':
			return `Al principio hay ${x} y se van ${y}: quedan menos de ${x}, así que restamos`;
		case 'part':
			return `El total es ${x} y ya tenemos ${y}: lo que falta es la otra parte, así que restamos`;
		case 'compare':
			return `Comparamos ${x} y ${y}: lo que hay de más es la diferencia, así que restamos`;
		case 'more':
			return `Son ${y} más que ${x}: es más que ${x}, así que sumamos`;
		case 'less':
			return `Son ${y} menos que ${x}: es menos que ${x}, así que restamos`;
	}
}

const sum = (s: Story) => `${s.x} ${opSign(opOf(s.type))} ${s.y}`;

const OF: Record<string, string> = { lunes: 'del lunes', martes: 'del martes', parque: 'del parque', plaza: 'de la plaza' };
/** «la de Pablo», «la del lunes», «la de la plaza». */
const barOf = (name: string) => `la ${OF[name] ?? `de ${name}`}`;

/** The story's bar model in words, as on the bars. */
function modelSay(s: Story): string {
	const { x, y } = s;
	const [a, b] = (storyParts(s).names ?? ['', '']).map(barOf);
	switch (s.type) {
		case 'join':
			return `Las partes son ${x} y ${y}, y el total, arriba, es lo que no sabemos (?).`;
		case 'separate':
			return `El total es ${x}: una parte es ${y}, lo que se va, y la otra es lo que queda, que no sabemos (?).`;
		case 'part':
			return `El total es ${x}: una parte es ${y}, lo que ya hay, y la otra es lo que falta, que no sabemos (?).`;
		case 'compare':
			return `Se comparan dos barras: ${a} mide ${x} y ${b}, ${y}. El trozo que sobra es la diferencia, que no sabemos (?).`;
		case 'more':
			return `Se comparan dos barras: ${a} mide ${x} y ${b} es más larga, ${y} más. Lo que mide no lo sabemos (?).`;
		case 'less':
			return `Se comparan dos barras: ${a} mide ${x} y ${b} es más corta, ${y} menos. Lo que mide no lo sabemos (?).`;
	}
}

/** Where the label's number sits in the story, in words. */
function labelSay(s: Story, role: 'x' | 'y'): string {
	const [kx, ky] = storyParts(s).known;
	return `El hueco responde a esta pregunta: «${role === 'x' ? kx : ky}». Búscalo en el problema.`;
}

/** Hints never refer to a picture on a solve Step, so they hold at every support level. */
function hintFor(p: ProblemsProblem, mistake: ProblemsMistake): string {
	const s = p.story;
	switch (p.task) {
		case 'question':
			return 'Esa pregunta ya tiene respuesta: su número está en el problema. La pregunta del problema es lo que todavía no sabemos.';
		case 'model':
			return `Esas barras no cuentan este problema. ${modelSay(s)}`;
		case 'label':
			return mistake === 'problems:wrong-label'
				? `Ese número va en otro sitio de las barras. ${labelSay(s, p.blank)}`
				: labelSay(s, p.blank);
		case 'solve':
			break;
	}
	switch (mistake) {
		case 'problems:keyword-trap':
			return `Cuidado: «más» no siempre es sumar. ${why(s)}: ${sum(s)}.`;
		case 'problems:added-all':
			return `No hay que sumar todos los números. ${why(s)}: ${sum(s)}.`;
		case 'problems:wrong-op':
			return `Piensa si el resultado es más o menos. ${why(s)}: ${sum(s)}.`;
		case 'problems:answered-part':
			return `Ese número ya está en el problema. Lee otra vez la pregunta: pide otro número. ${why(s)}.`;
		case 'problems:calculation':
			return `La cuenta es buena, ${sum(s)}, pero revisa el resultado: primero las unidades y luego las decenas.`;
	}
	return `Lee el problema despacio. ${why(s)}: ${sum(s)}.`;
}

function workedFor(p: ProblemsProblem): string {
	const s = p.story;
	const t = storyParts(s);
	switch (p.task) {
		case 'question':
			return `La pregunta es «${t.question}». Es lo que todavía no sabemos. Las otras ya tienen respuesta en el problema.`;
		case 'model':
			return modelSay(s);
		case 'label': {
			const [kx, ky] = t.known;
			return `«${p.blank === 'x' ? kx : ky}» El problema lo dice: ${s[p.blank]}. Ese número va en el hueco.`;
		}
		case 'solve':
			return `${why(s)}: ${sum(s)} = ${answerOfStory(s)}. ${answerSentence(s)}`;
	}
}

/** The calculation of one step, «23 + 14». */
const stepCalc = (s: TwoStep, step: 1 | 2) => {
	const [o1, o2] = twoStepOps(s.type);
	return step === 1 ? `${s.a} ${opSign(o1)} ${s.b}` : `${midOf(s)} ${opSign(o2)} ${s.c}`;
};
/** The calculation with its result, «23 + 14 = 37». */
const stepSum = (s: TwoStep, step: 1 | 2) => `${stepCalc(s, step)} = ${step === 1 ? midOf(s) : twoStepAnswer(s)}`;

/** Hints on a two-step story never refer to a picture, so they hold at every support level. */
function twoStepHint(p: TwoStepProblem, mistake: ProblemsMistake): string {
	const s = p.story;
	const t = twoStepParts(s);
	if (p.task === 'hidden')
		return mistake === 'problems:final-first'
			? 'Esa es la pregunta del final. Para contestarla, antes hay que saber otro número que el problema no dice.'
			: 'Esa pregunta ya tiene respuesta: su número está en el problema. Busca lo que hay que saber antes de contestar.';
	const step1 = `Primero: «${t.hidden}» ${t.why[0]}: ${stepCalc(s, 1)}.`;
	switch (mistake) {
		case 'problems:step-one-wrong':
			return `Revisa el paso 1. ${step1}`;
		case 'problems:step-one-only':
			return `Ese número contesta la primera pregunta, «${t.hidden}», pero el problema sigue. ${t.why[1]}.`;
		case 'problems:wrong-number':
			return `En el segundo paso no se usan los números del principio, sino el resultado del primero. ${step1}`;
		case 'problems:keyword-trap':
			return t.trap === 1
				? `Cuidado: «menos» no siempre es restar. ${t.why[0]}.`
				: `Cuidado: «más» no siempre es sumar. ${t.why[1]}.`;
		case 'problems:wrong-op-step':
			return `Uno de los pasos va al revés: piensa en cada uno si el resultado es más o menos. ${t.why[0]}. ${t.why[1]}.`;
		case 'problems:answered-part':
			return `Ese número ya está en el problema. Hay que hacer dos pasos. ${step1}`;
		case 'problems:calculation':
			return `Los pasos son buenos, pero revisa la cuenta del segundo: ${stepCalc(s, 2)}. Primero las unidades y luego las decenas.`;
	}
	return `Lee el problema despacio. Hay dos pasos. ${step1}`;
}

function twoStepWorked(p: TwoStepProblem): string {
	const s = p.story;
	const t = twoStepParts(s);
	if (p.task === 'hidden')
		return `Antes de contestar «${t.question}» hay que saber otra cosa: «${t.hidden}». Esa es la pregunta escondida.`;
	return `Paso 1: ${t.why[0]}: ${stepSum(s, 1)}. ${midSentence(s)} Paso 2: ${t.why[1]}: ${stepSum(s, 2)}. ${twoStepSentence(s)}`;
}

/** The bars of both steps in words. */
export function twoStepModelSay(s: TwoStep): string {
	const t = twoStepParts(s);
	return `Primero unas barras para «${t.hidden}», con ${s.a} y ${s.b}. Su resultado pasa a las segundas barras, con ${s.c}, y el signo ? va en lo que pregunta el problema.`;
}

/**
 * Word problems with bar models: one step (S9) or two (S10). They stay one Activity because S10 builds on S9:
 * the same bar models, story style and mistake ids (keyword-trap, answered-part, calculation) mean the same
 * thing in both, and a Learner's mistakes on word problems are tracked together. The `isTwoStep` switches are
 * the price; split the Activity if a third kind of story makes them grow. The only written work is the result of step 1
 * on a steps Step; it is checked before the answer.
 */
export const problems: Activity<AnyProblemsProblem, AnyProblemsDemo, number | null> = {
	id: 'problems',
	mistakes: PROBLEMS_MISTAKES,
	initialWork: () => null,
	key: (p) => {
		if (isTwoStep(p)) return `${p.task}:${p.story.type}:${p.story.a}:${p.story.b}:${p.story.c}`;
		const s = p.story;
		const base = `${p.task}:${s.type}:${s.ctx}:${s.x}:${s.y}`;
		return p.task === 'label' ? `${base}:${p.blank}` : base;
	},
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer, work }) => {
		switch (p.task) {
			case 'hidden':
				return p.order[answer] === 1 ? 'problems:final-first' : 'problems:known-question';
			case 'steps':
				return work !== null && work !== midOf(p.story) ? 'problems:step-one-wrong' : diagnoseTwoStep(p.story, answer);
			case 'whole':
				return diagnoseTwoStep(p.story, answer);
			case 'question':
				return 'problems:known-question';
			case 'model':
				return 'problems:wrong-model';
			case 'label':
				return answer === p.story[p.blank === 'x' ? 'y' : 'x'] ? 'problems:wrong-label' : 'problems:unknown';
			case 'solve':
				return diagnoseSolve(p.story, answer);
		}
	},
	hint: (p, mistake) => (isTwoStep(p) ? twoStepHint(p, mistake as ProblemsMistake) : hintFor(p, mistake as ProblemsMistake)),
	worked: (p) => (isTwoStep(p) ? twoStepWorked(p) : workedFor(p)),
	prompt: (p, { work }) => {
		if (p.task !== 'steps') return null;
		const t = twoStepParts(p.story);
		return work === null ? `Primero contesta el paso 1, la pregunta escondida: «${t.hidden}»` : null;
	},
	refuerzo: (p) =>
		isTwoStep(p)
			? p.task === 'hidden'
				? null
				: { kind: 'explore', text: `Vamos a verlo con barras. ${twoStepModelSay(p.story)}`, widget: { two: p.story, bars: true } }
			: p.task === 'solve'
			? { kind: 'explore', text: `Vamos a verlo con barras. ${modelSay(p.story)}`, widget: { story: p.story, bars: true } }
			: null,
	checkInText: 'Lee el problema y contesta.'
};

/** The Step text of a solve Step at each support level. */
export const SOLVE_TEXT: Record<Support, string> = {
	guided: 'Mira las barras: ¿sumamos o restamos? Escribe la respuesta.',
	independent: 'Piensa: ¿sumamos o restamos? Escribe la respuesta.',
	paper: 'Dibuja las barras en tu cuaderno, con los números y el signo ? en lo que no sabes. Resuelve y escribe la respuesta.'
};
