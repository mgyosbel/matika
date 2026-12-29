import type { Activity, Step, Support } from '$lib/engine/types';
import {
	COMBINED_MISTAKES,
	diagnoseFirst,
	diagnoseValue,
	evaluate,
	firstOp,
	opName,
	simulate,
	stepsOf,
	storyExpr,
	storyParts,
	type CombinedMistake,
	type CombStory
} from '$lib/math/combined';

/**
 * A Practice Step. pick: tap the operation that goes first. step: tap it, then write its value. eval: the value
 * of the whole expression (on guided, the operation that goes first is underlined). story: choose the expression
 * that tells a story, always out of the same two (without and with brackets).
 */
export type CombinedProblem =
	| { task: 'pick'; expr: string }
	| { task: 'step'; expr: string }
	| { task: 'eval'; expr: string }
	| { task: 'story'; story: CombStory };

/** Demo Widget: an expression worked out line by line, each with its next operation underlined; a story above it if any. */
export type CombinedDemo = { expr: string; story?: CombStory; steps?: boolean };
export type CombinedStep = Step<CombinedProblem, CombinedDemo>;

export function answerOf(p: CombinedProblem): number {
	switch (p.task) {
		case 'pick':
			return firstOp(p.expr);
		case 'step':
			return stepsOf(p.expr)[0].value;
		case 'eval':
			return evaluate(p.expr);
		case 'story':
			return storyParts(p.story).right;
	}
}

const RULE = 'Primero los paréntesis, luego las multiplicaciones y divisiones, y por último las sumas y restas.';
/** The same rule with the signs, for the guided instructions. */
const RULE_SIGNS = 'Primero los paréntesis, luego × y :, por último + y −.';

const ORDER_HINT: Record<CombinedMistake, string> = {
	'combined:brackets-ignored': 'Lo que está entre paréntesis se hace primero.',
	'combined:left-to-right': 'Las multiplicaciones y divisiones se hacen antes que las sumas y restas, aunque estén más a la derecha.',
	'combined:right-to-left': 'Si las operaciones son del mismo nivel, se hacen en orden, de izquierda a derecha.',
	'combined:wrong-first': RULE,
	'combined:slip': `Hazlo paso a paso, en este orden. ${RULE} Revisa cada cuenta.`,
	'combined:story-brackets': RULE
};

/** Why the operation that goes first does. */
export function whyFirst(expr: string): string {
	const first = firstOp(expr);
	if (simulate(expr, 'brackets-ignored').first !== first) return 'está entre paréntesis';
	if (simulate(expr, 'left-to-right').first !== first) return 'las multiplicaciones y divisiones van antes que las sumas y restas';
	return 'es la primera empezando por la izquierda';
}

/** Why a story's expression is written as it is, true for the story alone and with no numbers. */
export function storyWhy(s: CombStory): string {
	switch (s.type) {
		case 'groups-plus':
			return 'Las bolsas son grupos iguales, así que se multiplican, y las canicas sueltas se suman después. La multiplicación ya va antes que la suma, sin paréntesis';
		case 'two-groups':
			return 'Primero juntamos las filas de las dos cajas y después multiplicamos por los huevos de cada fila. Para que la suma vaya primero, va entre paréntesis';
		case 'share-after':
			return 'Se reparten todos los cromos, los que tenía y los que le regalan. Para que la suma vaya antes que la división, va entre paréntesis';
		case 'eat-packs':
			return 'Primero vemos cuántas galletas nos comemos, los paquetes por las galletas de cada uno, y luego las restamos. La multiplicación ya va antes que la resta, sin paréntesis';
	}
}

/** Hints never give the answer; only a guided eval Step, which shows the underline, refers to it. */
export function hintFor(p: CombinedProblem, mistake: CombinedMistake, support: Support): string {
	if (p.task === 'story') return `${storyWhy(p.story)}.`;
	if (p.task === 'step' && mistake === 'combined:slip') return 'Has elegido bien la operación. Revisa su cuenta.';
	const h = ORDER_HINT[mistake];
	return p.task === 'eval' && support === 'guided' ? `${h} Empieza por la operación subrayada.` : h;
}

/** The right steps in words, ending at the value: «Primero 3 + 2 = 5, queda 8 − 5. Después 8 − 5 = 3.» */
export function chain(expr: string): string {
	return stepsOf(expr)
		.map((s, i, all) => `${i === 0 ? 'Primero' : 'Después'} ${s.calc} = ${s.value}${i < all.length - 1 ? `, queda ${s.after}` : ''}.`)
		.join(' ');
}

export function workedFor(p: CombinedProblem): string {
	switch (p.task) {
		case 'pick':
			return `Primero va ${opName(p.expr, firstOp(p.expr))}, porque ${whyFirst(p.expr)}.`;
		case 'step': {
			const s = stepsOf(p.expr)[0];
			return `Primero va ${opName(p.expr, s.op)}, porque ${whyFirst(p.expr)}: ${s.calc} = ${s.value}.`;
		}
		case 'eval':
			return `${chain(p.expr)} Así que ${p.expr} = ${evaluate(p.expr)}.`;
		case 'story':
			return `${storyWhy(p.story)}: ${storyExpr(p.story)}.`;
	}
}

const exprOf = (p: CombinedProblem) => (p.task === 'story' ? storyExpr(p.story) : p.expr);

/**
 * Combined operations (X15): the order of operations with brackets, step by step. The only written work is the
 * operation picked on a step Step; it is asked for before the value is checked.
 */
export const combined: Activity<CombinedProblem, CombinedDemo, number | null> = {
	id: 'combined',
	mistakes: COMBINED_MISTAKES,
	initialWork: () => null,
	key: (p) => (p.task === 'story' ? `story:${p.story.type}:${p.story.a}:${p.story.b}:${p.story.c}:${p.story.flip ? 1 : 0}` : `${p.task}:${p.expr}`),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer, work }) => {
		switch (p.task) {
			case 'pick':
				return diagnoseFirst(p.expr, answer);
			case 'step':
				return work !== null && work !== firstOp(p.expr) ? diagnoseFirst(p.expr, work) : 'combined:slip';
			case 'eval':
				return diagnoseValue(p.expr, answer);
			case 'story':
				return 'combined:story-brackets';
		}
	},
	hint: (p, mistake, support) => hintFor(p, mistake as CombinedMistake, support),
	worked: workedFor,
	prompt: (p, { work }) => (p.task === 'step' && work === null ? 'Primero toca la operación que va primero.' : null),
	refuerzo: (p) => ({
		kind: 'explore',
		text:
			p.task === 'story'
				? `Vamos a verlo despacio. ${storyWhy(p.story)}. Después se hace la cuenta paso a paso, subrayando la operación que va primero.`
				: `Vamos a hacerlo paso a paso. En cada línea, la operación subrayada es la que va primero. ${RULE}`,
		widget: { expr: exprOf(p), story: p.task === 'story' ? p.story : undefined, steps: true }
	}),
	checkInText: 'Resuelve cada operación combinada.'
};

export const PICK_TEXT: Record<Support, string> = {
	guided: `${RULE_SIGNS} Toca la operación que va primero.`,
	independent: 'Toca la operación que va primero.',
	paper: 'Copia la expresión en tu cuaderno y subraya la operación que va primero. Tócala aquí.'
};
export const STEP_TEXT: Record<Support, string> = {
	guided: `${RULE_SIGNS} Toca la operación que va primero y escribe cuánto da.`,
	independent: 'Toca la operación que va primero y escribe cuánto da.',
	paper: 'En tu cuaderno, subraya la operación que va primero y hazla. Tócala aquí y escribe cuánto da.'
};
export const EVAL_TEXT: Record<Support, string> = {
	guided: 'Empieza por la operación subrayada y sigue paso a paso. ¿Cuánto da?',
	independent: 'Hazlo paso a paso. ¿Cuánto da?',
	paper: 'Hazlo paso a paso en tu cuaderno, una línea por operación. Escribe el resultado.'
};
export const STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema. Piensa qué hay que hacer primero: ¿hacen falta paréntesis?',
	independent: 'Elige la cuenta que resuelve el problema.',
	paper: 'Escribe en tu cuaderno la cuenta y resuélvela. Elige aquí la cuenta.'
};
