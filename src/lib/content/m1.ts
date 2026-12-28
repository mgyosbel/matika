import { measure, type MeasureDemo, type MeasureStep } from '$lib/activities/measure/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateCapacity,
	generateCapacityCount,
	generateCompare,
	generateCount,
	generateOrder,
	generateUnitSize,
	generateWeigh,
	generateWhichRight,
	type Ask,
	type Dim,
	type MeasureProblem
} from '$lib/math/measure';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: MeasureProblem): MeasureStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: MeasureDemo): MeasureStep => ({ kind: 'explore', text, widget });

const COMPARE_TEXT: Record<Dim, Record<Support, string>> = {
	length: {
		guided: 'Empiezan en la misma raya. Mira cuál llega más lejos.',
		independent: 'Compara.',
		paper: 'Dibuja en tu cuaderno dos rayas que empiecen en el mismo sitio, una para cada cosa. Luego responde.'
	},
	height: {
		guided: 'Están en el mismo suelo. Mira cuál llega más arriba.',
		independent: 'Compara.',
		paper: 'Dibuja en tu cuaderno los dos sobre la misma raya de suelo. Luego responde.'
	}
};
const compare = (seed: number, support: Support, dim: Dim, ask: Ask) => step(COMPARE_TEXT[dim][support], support, generateCompare(seed, dim, ask));

const UNALIGNED_TEXT: Record<Support, string> = {
	guided: '¡Cuidado! No empiezan en el mismo sitio. Cuenta los cuadritos de cada uno.',
	independent: '¡Cuidado! Mira dónde empieza cada uno.',
	paper: 'Copia los dos en tu cuaderno, empezando en la misma raya. Luego responde.'
};
const unaligned = (seed: number, support: Support, ask: Ask) => step(UNALIGNED_TEXT[support], support, generateCompare(seed, 'length', ask, true));

const ORDER_TEXT: Record<Support, string> = {
	guided: 'Empiezan en la misma raya. Mira dónde acaba cada uno.',
	independent: 'Ordénalos en tu cabeza del más corto al más largo.',
	paper: 'Dibuja en tu cuaderno los tres, uno debajo de otro, empezando en la misma raya. Luego responde.'
};
const order = (seed: number, support: Support, ask: Ask | 'middle') => step(ORDER_TEXT[support], support, generateOrder(seed, ask));

const COUNT_TEXT: Record<Support, string> = {
	guided: 'Las unidades van una detrás de otra, sin huecos. Debajo de cada una ves por cuál vas.',
	independent: 'Cuenta las unidades.',
	paper: 'Dibuja en tu cuaderno las unidades, una detrás de otra y sin huecos, y cuéntalas.'
};
const count = (seed: number, support: Support, max = 10) => step(COUNT_TEXT[support], support, generateCount(seed, max));

const RIGHT_TEXT: Record<Support, string> = {
	guided: 'Lucía y Hugo miden lo mismo. Mira si alguien deja huecos o monta unas unidades encima de otras.',
	independent: 'Lucía y Hugo miden lo mismo. Mira cómo pone cada uno las unidades.',
	paper: 'Lucía y Hugo miden lo mismo. Mira cómo pone cada uno las unidades.'
};
const right = (seed: number, support: Support) => step(RIGHT_TEXT[support], support, generateWhichRight(seed));

const UNIT_TEXT: Record<Support, string> = {
	guided: 'Miden lo mismo con cubitos y con clips. Cada clip ocupa lo mismo que 2 cubitos.',
	independent: 'Miden lo mismo con cubitos y con clips.',
	paper: 'Miden lo mismo con cubitos y con clips.'
};
const unitSize = (seed: number, support: Support, ask: Ask) => step(UNIT_TEXT[support], support, generateUnitSize(seed, ask));

const WEIGH_TEXT: Record<Support, string> = {
	guided: 'El lado de la balanza que baja es el que pesa más. El que sube pesa menos.',
	independent: 'Mira la balanza.',
	paper: 'Dibuja la balanza en tu cuaderno y escribe «más» debajo de lo que pesa más. Luego responde.'
};
const weigh = (seed: number, support: Support, ask: Ask, bigLight = false) => step(WEIGH_TEXT[support], support, generateWeigh(seed, ask, bigLight));

const CAPACITY_TEXT: Record<Support, string> = {
	guided: 'Vaciamos cada uno en vasos iguales. Cabe más en el que llena más vasos.',
	independent: 'Cuenta los vasos que llena cada uno.',
	paper: 'Escribe en tu cuaderno cuántos vasos llena cada uno. Luego responde.'
};
const capacity = (seed: number, support: Support, ask: Ask) => step(CAPACITY_TEXT[support], support, generateCapacity(seed, ask));

const GLASSES_TEXT: Record<Support, string> = {
	guided: 'Vaciamos el agua en vasos iguales. Cuenta los vasos.',
	independent: 'Cuenta los vasos.',
	paper: 'Cuenta los vasos.'
};
const glasses = (seed: number, support: Support) => step(GLASSES_TEXT[support], support, generateCapacityCount(seed));

/** Unit M1 · Medir y comparar. Comparing and ordering lengths, measuring with non-standard units, then weight on a balanza and capacity in vasos. */
export function unitM1(seed = Date.now()): Unit<MeasureProblem, MeasureDemo> {
	return {
		id: 'm1',
		title: 'Medir y comparar',
		lessons: [
			{
				id: 'm1-l1',
				title: 'Más largo, más corto',
				steps: [
					explore('¿Qué es más largo? La cinta acaba más a la derecha, pero empieza más tarde. Toca «Alinear» para que empiecen en la misma raya.', {
						type: 'align',
						things: ['lapiz', 'cinta'],
						sizes: [8, 5],
						starts: [0, 6]
					}),
					compare(seed + 1, 'guided', 'length', 'more'),
					compare(seed + 2, 'guided', 'height', 'more'),
					order(seed + 3, 'guided', 'more'),
					unaligned(seed + 4, 'guided', 'more'),
					compare(seed + 5, 'independent', 'height', 'less'),
					compare(seed + 6, 'independent', 'length', 'less'),
					order(seed + 7, 'independent', 'less'),
					order(seed + 8, 'independent', 'middle'),
					unaligned(seed + 9, 'independent', 'more'),
					unaligned(seed + 10, 'independent', 'less'),
					order(seed + 11, 'paper', 'more')
				]
			},
			{
				id: 'm1-l2',
				title: 'Medir con clips y palmos',
				steps: [
					explore('Medimos el lápiz con clips. Toca «Otro» y pon los clips uno detrás de otro, sin huecos y sin montarlos.', {
						type: 'lay',
						thing: 'lapiz',
						unit: 'clip',
						size: 4
					}),
					count(seed + 20, 'guided', 6),
					count(seed + 21, 'guided'),
					right(seed + 22, 'guided'),
					unitSize(seed + 23, 'guided', 'more'),
					count(seed + 24, 'independent'),
					count(seed + 25, 'independent'),
					right(seed + 26, 'independent'),
					unitSize(seed + 27, 'independent', 'less'),
					right(seed + 28, 'independent'),
					count(seed + 29, 'independent'),
					count(seed + 30, 'paper')
				]
			},
			{
				id: 'm1-l3',
				title: 'Pesa más, pesa menos',
				steps: [
					explore('Ponemos un globo y una manzana en la balanza. ¿Qué pesará más? Toca «Pesar».', { type: 'balance', things: ['globo', 'manzana'] }),
					weigh(seed + 40, 'guided', 'more'),
					weigh(seed + 41, 'guided', 'less'),
					weigh(seed + 42, 'guided', 'more', true),
					weigh(seed + 43, 'independent', 'more'),
					weigh(seed + 44, 'independent', 'less', true),
					weigh(seed + 45, 'independent', 'less'),
					weigh(seed + 46, 'independent', 'more', true),
					weigh(seed + 47, 'paper', 'more')
				]
			},
			{
				id: 'm1-l4',
				title: 'Cabe más, cabe menos',
				steps: [
					explore('¿Cuánta agua cabe en la jarra? La vaciamos en vasos iguales. Toca «Otro vaso».', { type: 'pour', thing: 'jarra', glasses: 5 }),
					glasses(seed + 50, 'guided'),
					capacity(seed + 51, 'guided', 'more'),
					capacity(seed + 52, 'guided', 'less'),
					glasses(seed + 53, 'independent'),
					capacity(seed + 54, 'independent', 'more'),
					capacity(seed + 55, 'independent', 'less'),
					capacity(seed + 56, 'independent', 'more'),
					capacity(seed + 57, 'paper', 'less')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => MeasureProblem)[] = [
	(s) => generateCompare(s, s % 2 ? 'length' : 'height', s % 3 ? 'more' : 'less'),
	(s) => generateOrder(s, s % 2 ? 'more' : 'less'),
	(s) => generateCompare(s, 'length', s % 2 ? 'more' : 'less', true),
	(s) => generateCount(s),
	(s) => generateWhichRight(s),
	(s) => generateWeigh(s, s % 2 ? 'more' : 'less', true),
	(s) => generateCapacity(s, s % 2 ? 'more' : 'less'),
	(s) => generateUnitSize(s, s % 2 ? 'more' : 'less')
];

/** Fresh problems for the M1 Unit Check-in (UI: Reto): one of each problem kind. */
export function checkInM1(seed = Date.now()): MeasureProblem[] {
	return checkInProblems(measure, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const m1 = defineUnit({ activity: measure, unit: unitM1, checkIn: checkInM1 });
