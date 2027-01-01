import type { Activity, Step, Support } from '$lib/engine/types';
import {
	answerOf,
	bagText,
	ballsText,
	CHANCE_MISTAKES,
	CLASS_WORDS,
	COLOURS,
	diagnoseChance,
	EVENTS,
	IMPOSIBLE,
	PLURAL,
	POSIBLE,
	SEGURO,
	type Balls,
	type ChanceMistake,
	type ChanceProblem,
	type Colour
} from '$lib/math/chance';

/** Demo Widget: a bag of balls, with what is in it written below. */
export type ChanceDemo = { balls: Balls };

export type ChanceStep = Step<ChanceProblem, ChanceDemo>;

/** What the Learner is asked, shown in the Widget (the Check-in shows only a general instruction). */
export function questionOf(p: ChanceProblem): string {
	switch (p.type) {
		case 'event':
			return EVENTS[p.event].text;
		case 'bag':
			return `Sacar una bola ${p.target}.`;
		case 'compare':
			return `¿Qué es ${p.ask === 'more' ? 'más' : 'menos'} probable sacar?`;
		case 'design':
			return `Dibuja una bolsa con ${p.size} bolas en la que sacar una bola ${p.target} sea ${p.want}. ¿Cuántas bolas ${PLURAL[p.target]} has dibujado?`;
	}
}

const RULES = {
	[SEGURO]: 'Seguro: pasará siempre.',
	[POSIBLE]: 'Posible: puede pasar o puede no pasar.',
	[IMPOSIBLE]: 'Imposible: no puede pasar nunca.'
};

const otherBalls = (b: Balls, t: Colour): Balls => ({ ...b, [t]: 0 });

function hintFor(p: ChanceProblem, mistake: ChanceMistake): string {
	const c = answerOf(p);
	switch (p.type) {
		case 'event':
			if (c === POSIBLE && mistake === 'chance:posible-as-seguro') return 'Seguro es lo que pasa siempre. Esto puede pasar, pero también puede no pasar.';
			if (c === POSIBLE && mistake === 'chance:unlikely-as-imposible') return 'Aunque no pase siempre, puede pasar: entonces no es imposible.';
			if (c === SEGURO) return 'Piensa: ¿puede no pasar? Si pasará siempre, es seguro.';
			if (c === IMPOSIBLE) return 'Piensa: ¿puede pasar alguna vez? Si no puede pasar nunca, es imposible.';
			return RULES[POSIBLE];
		case 'bag': {
			const t = p.target;
			if (c === POSIBLE && mistake === 'chance:posible-as-seguro')
				return `No todas las bolas son ${PLURAL[t]}: también hay ${bagText(otherBalls(p.balls, t))}. Podría salir otra, así que no es seguro.`;
			if (c === POSIBLE && mistake === 'chance:unlikely-as-imposible')
				return `En la bolsa hay ${ballsText(t, p.balls[t])}. Si hay alguna, puede salir: no es imposible.`;
			if (c === SEGURO) return `Mira las bolas de la bolsa: ¿hay alguna que no sea ${t}?`;
			if (c === IMPOSIBLE) return `¿Hay alguna bola ${t} en la bolsa? Si no hay ninguna, no puede salir.`;
			return `En la bolsa hay bolas ${PLURAL[t]} y también de otros colores.`;
		}
		case 'compare': {
			const [a, b] = p.pair;
			const word = p.ask === 'more' ? 'más' : 'menos';
			return `Cuenta las bolas de cada color: hay ${ballsText(a, p.balls[a])} y ${ballsText(b, p.balls[b])}. Es ${word} probable el color del que hay ${word} bolas.`;
		}
		case 'design':
			return p.want === 'imposible'
				? `Si dibujas alguna bola ${p.target}, podría salir. Para que sea imposible, no puede haber ninguna.`
				: `Si alguna bola no es ${p.target}, podría salir esa. Para que sea seguro, todas tienen que ser ${PLURAL[p.target]}.`;
	}
}

export function workedChance(p: ChanceProblem): string {
	const c = answerOf(p);
	switch (p.type) {
		case 'event':
			return `${EVENTS[p.event].why} Es ${CLASS_WORDS[c]}.`;
		case 'bag': {
			const t = p.target;
			if (c === SEGURO) return `Todas las bolas de la bolsa son ${PLURAL[t]}: siempre saldrá una bola ${t}. Es seguro.`;
			if (c === IMPOSIBLE) return `En la bolsa hay ${bagText(p.balls)}, y ninguna bola ${t}: no puede salir. Es imposible.`;
			return `En la bolsa hay ${bagText(p.balls)}. Puede salir una bola ${t}, pero también otra. Es posible.`;
		}
		case 'compare': {
			const [a, b] = p.pair;
			const pick = COLOURS[c];
			const word = p.ask === 'more' ? 'más' : 'menos';
			return `Hay ${ballsText(a, p.balls[a])} y ${ballsText(b, p.balls[b])}. Hay ${word} bolas ${PLURAL[pick]}, así que es ${word} probable sacar una bola ${pick}.`;
		}
		case 'design':
			return p.want === 'imposible'
				? `Para que sea imposible sacar una bola ${p.target}, no dibujes ninguna: 0 bolas ${PLURAL[p.target]}, y las ${p.size} bolas de otros colores.`
				: `Para que sea seguro sacar una bola ${p.target}, las ${p.size} bolas tienen que ser ${PLURAL[p.target]}.`;
	}
}

function refuerzoFor(p: ChanceProblem): ChanceStep {
	switch (p.type) {
		case 'event':
			return { kind: 'explore', text: `${RULES[SEGURO]} ${RULES[POSIBLE]} ${RULES[IMPOSIBLE]}` };
		case 'bag':
			return { kind: 'explore', text: `En esta bolsa hay ${bagText(p.balls)}. ${workedChance(p)}`, widget: { balls: p.balls } };
		case 'compare':
			return {
				kind: 'explore',
				text: `Cuenta las bolas de cada color. Cuantas más bolas hay de un color, más probable es sacarlo.`,
				widget: { balls: p.balls }
			};
		case 'design': {
			const other = COLOURS.find((x) => x !== p.target)!;
			const balls = { roja: 0, azul: 0, verde: 0, [p.want === 'imposible' ? other : p.target]: p.size } as Balls;
			return {
				kind: 'explore',
				text: `En esta bolsa hay ${bagText(balls)}: sacar una bola ${p.target} es ${p.want}.`,
				widget: { balls }
			};
		}
	}
}

/** Seguro, posible, imposible (E4): classify events and draws from a bag, and compare which colour is more likely. */
export const chance: Activity<ChanceProblem, ChanceDemo, null> = {
	id: 'chance',
	mistakes: CHANCE_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseChance(p, answer),
	hint: (p, mistake, _support: Support) => hintFor(p, mistake as ChanceMistake),
	worked: workedChance,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Lee bien cada pregunta.'
};
