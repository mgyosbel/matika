import { chance, type ChanceDemo, type ChanceStep } from '$lib/activities/chance/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateBag,
	generateCompare,
	generateDesign,
	generateEvent,
	EVENTS,
	IMPOSIBLE,
	POSIBLE,
	SEGURO,
	type ChanceProblem
} from '$lib/math/chance';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: ChanceProblem): ChanceStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: ChanceDemo): ChanceStep => ({ kind: 'explore', text, widget });

const EVENT_TEXT: Record<Support, string> = {
	guided: '¿Pasará siempre, puede pasar o no puede pasar nunca? ¿Es seguro, posible o imposible?',
	independent: '¿Es seguro, posible o imposible?',
	paper: 'Cópialo en tu cuaderno y escribe si es seguro, posible o imposible.'
};
const BAG_TEXT: Record<Support, string> = {
	guided: 'Sacamos una bola sin mirar. Mira de qué colores son las bolas. ¿Es seguro, posible o imposible?',
	independent: 'Sacamos una bola sin mirar. ¿Es seguro, posible o imposible?',
	paper: 'Sacamos una bola sin mirar. Escribe en tu cuaderno si es seguro, posible o imposible.'
};
const COMPARE_TEXT: Record<Support, string> = {
	guided: 'Sacamos una bola sin mirar. Cuenta las bolas de cada color.',
	independent: 'Sacamos una bola sin mirar.',
	paper: 'Sacamos una bola sin mirar. Escribe la respuesta en tu cuaderno.'
};

/** The events the L1 explore Steps answer: Practice never asks them again. */
export const EXPLORED = [1, 4, 10].map((i) => {
	if (!['Después del lunes llegará el martes.', 'Mañana lloverá.', 'Una vaca volará como un pájaro.'].includes(EVENTS[i].text)) throw new Error('EXPLORED is out of date');
	return i;
});

/** Unit E4 · Seguro, posible, imposible: everyday events, then a bag of balls, then which colour is more likely. */
export function unitE4(seed = Date.now()): Unit<ChanceProblem, ChanceDemo> {
	const event = (nth: number, support: Support, cls: number) => step(EVENT_TEXT[support], support, generateEvent(seed + cls, cls, nth, EXPLORED));
	const bag = (s: number, support: Support, kind: 'seguro' | 'posible' | 'imposible' | 'raro') =>
		step(BAG_TEXT[support], support, generateBag(seed + s, kind));
	const compare = (s: number, support: Support, ask: 'more' | 'less') => step(COMPARE_TEXT[support], support, generateCompare(seed + s, ask));

	return {
		id: 'e4',
		title: 'Seguro, posible, imposible',
		lessons: [
			{
				id: 'e4-l1',
				title: '¿Pasará?',
				steps: [
					explore('Es seguro lo que pasará siempre. Después del lunes llegará el martes: es seguro.'),
					explore('Es imposible lo que no puede pasar nunca. Una vaca no volará como un pájaro: es imposible.'),
					explore('Es posible lo que puede pasar o puede no pasar. Mañana puede llover o no: es posible.'),
					event(0, 'guided', SEGURO),
					event(0, 'guided', IMPOSIBLE),
					event(0, 'guided', POSIBLE),
					event(1, 'independent', POSIBLE),
					event(1, 'independent', SEGURO),
					event(1, 'independent', IMPOSIBLE),
					event(2, 'independent', POSIBLE),
					event(2, 'paper', IMPOSIBLE)
				]
			},
			{
				id: 'e4-l2',
				title: 'Bolas en una bolsa',
				steps: [
					explore('Todas las bolas son rojas. Si sacamos una sin mirar, saldrá roja seguro.', { balls: { roja: 5, azul: 0, verde: 0 } }),
					explore('En esta bolsa no hay ninguna bola azul: sacar una bola azul es imposible.', { balls: { roja: 3, azul: 0, verde: 2 } }),
					explore('Aquí hay bolas rojas y azules: sacar una bola roja es posible. Puede salir roja, o puede salir azul.', {
						balls: { roja: 3, azul: 2, verde: 0 }
					}),
					bag(10, 'guided', 'seguro'),
					bag(11, 'guided', 'posible'),
					bag(12, 'guided', 'imposible'),
					bag(13, 'independent', 'raro'),
					bag(14, 'independent', 'posible'),
					bag(15, 'independent', 'imposible'),
					bag(16, 'independent', 'seguro'),
					step('Dibújalo en tu cuaderno.', 'paper', { type: 'design', target: 'verde', size: 5, want: 'imposible' })
				]
			},
			{
				id: 'e4-l3',
				title: 'Más probable, menos probable',
				steps: [
					explore('Hay 6 bolas rojas y 1 bola azul. Las dos pueden salir, pero hay muchas más rojas: es más probable sacar una bola roja.', {
						balls: { roja: 6, azul: 1, verde: 0 }
					}),
					explore('Hay 2 bolas verdes y 5 bolas azules. Hay menos verdes: es menos probable sacar una bola verde.', {
						balls: { roja: 0, azul: 5, verde: 2 }
					}),
					compare(20, 'guided', 'more'),
					compare(21, 'guided', 'less'),
					compare(22, 'independent', 'more'),
					bag(23, 'independent', 'raro'),
					compare(24, 'independent', 'less'),
					compare(25, 'independent', 'more'),
					compare(26, 'paper', 'more'),
					step('Dibújalo en tu cuaderno.', 'paper', generateDesign(seed + 27, 'seguro'))
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => ChanceProblem)[] = [
	(s) => generateEvent(s, SEGURO),
	(s) => generateBag(s, 'posible'),
	(s) => generateCompare(s, 'more'),
	(s) => generateEvent(s, IMPOSIBLE),
	(s) => generateBag(s, 'imposible'),
	(s) => generateEvent(s, POSIBLE),
	(s) => generateBag(s, 'raro'),
	(s) => generateCompare(s, 'less')
];

/** Fresh problems for the E4 Unit Check-in (UI: Reto): events of every class, bags and a comparison each way. */
export function checkInE4(seed = Date.now()): ChanceProblem[] {
	return checkInProblems(chance, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const e4 = defineUnit({ activity: chance, unit: unitE4, checkIn: checkInE4 });
