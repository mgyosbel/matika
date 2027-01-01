import { share, type ShareDemo, type ShareStep } from '$lib/activities/share/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateBare, generateDivide, generateMeaning, type BareAsk, type Divisor, type Meaning, type ShareProblem, type ThingsAsk } from '$lib/math/share';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: ShareProblem): ShareStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: ShareDemo): ShareStep => ({ kind: 'explore', text, widget });
const shared = (children: number, each: number, caption?: string): ShareDemo => ({
	picture: { mode: 'share', item: 'galleta', counts: Array.from({ length: children }, () => each), pile: 0 },
	caption
});
const bags = (n: number, size: number, caption?: string): ShareDemo => ({
	picture: { mode: 'group', item: 'huevo', counts: Array.from({ length: n }, () => size), pile: 0 },
	caption
});

const THINGS_TEXT: Record<Meaning, Record<ThingsAsk, Record<Support, string>>> = {
	share: {
		act: { guided: 'Reparte por turnos.', independent: 'Reparte.', paper: 'Dibuja el reparto en tu cuaderno.' },
		word: { guided: 'Es un reparto: reparte por turnos.', independent: 'Lee el problema.', paper: 'Resuélvelo en tu cuaderno.' }
	},
	group: {
		act: { guided: 'Llena grupos iguales.', independent: 'Haz los grupos.', paper: 'Dibuja los grupos en tu cuaderno.' },
		word: { guided: 'Es un agrupamiento: haz grupos iguales.', independent: 'Lee el problema.', paper: 'Resuélvelo en tu cuaderno.' }
	}
};
const BARE_TEXT: Record<BareAsk, Record<Support, string>> = {
	link: { guided: 'Usa la tabla.', independent: 'Usa la tabla.', paper: 'Escríbelo en tu cuaderno.' },
	div: { guided: 'Cuenta de tantos en tantos.', independent: 'Divide.', paper: 'Escribe la división en tu cuaderno.' }
};
const MEANING_TEXT: Record<Support, string> = {
	guided: '¿Qué sabemos y qué buscamos?',
	independent: 'Elige.',
	paper: 'Escríbelo en tu cuaderno.'
};

/** Unit X5 · Repartir: exact division as reparto and as agrupamiento, the sign «:», the tables and word problems. */
export function unitX5(seed = Date.now()): Unit<ShareProblem, ShareDemo> {
	const things = (s: number, support: Support, meaning: Meaning, ask: ThingsAsk, d?: Divisor) =>
		step(THINGS_TEXT[meaning][ask][support], support, generateDivide(seed + s, meaning, ask, d));
	const bare = (s: number, support: Support, ask: BareAsk, d?: Divisor) => step(BARE_TEXT[ask][support], support, generateBare(seed + s, ask, d));
	const meaning = (s: number, support: Support, m: Meaning) => step(MEANING_TEXT[support], support, generateMeaning(seed + s, m));

	return {
		id: 'x5',
		title: 'Repartir',
		lessons: [
			{
				id: 'x5-l1',
				title: 'Repartir a partes iguales',
				steps: [
					explore(
						'Repartir a partes iguales es dar a cada uno lo mismo. Repartimos 6 galletas entre 2 niños: una para ti, una para ti, y otra vez, hasta que no quede ninguna.',
						shared(2, 3)
					),
					explore(
						'A cada niño le tocan 3 galletas. Esto es un reparto: sabemos cuántos niños hay y buscamos cuánto le toca a cada uno.',
						shared(2, 3, '3 y 3')
					),
					things(1, 'guided', 'share', 'act', 2),
					things(2, 'guided', 'share', 'act', 5),
					things(3, 'guided', 'share', 'act'),
					things(4, 'independent', 'share', 'act'),
					things(5, 'independent', 'share', 'act'),
					things(6, 'independent', 'share', 'word'),
					things(7, 'independent', 'share', 'word'),
					things(8, 'paper', 'share', 'word')
				]
			},
			{
				id: 'x5-l2',
				title: 'Hacer grupos',
				steps: [
					explore('Tenemos 10 huevos y los metemos en cajas de 2. Llenamos una caja, otra, otra… Salen 5 cajas.', bags(5, 2, '5 cajas')),
					explore('Esto es un agrupamiento: sabemos cuánto va en cada caja y buscamos cuántas cajas salen.'),
					things(11, 'guided', 'group', 'act', 2),
					things(12, 'guided', 'group', 'act', 5),
					things(13, 'guided', 'group', 'act'),
					things(14, 'independent', 'group', 'act'),
					things(15, 'independent', 'group', 'word'),
					meaning(16, 'independent', 'share'),
					meaning(17, 'independent', 'group'),
					things(18, 'independent', 'group', 'word'),
					things(19, 'paper', 'group', 'word')
				]
			},
			{
				id: 'x5-l3',
				title: 'El signo de dividir',
				steps: [
					explore(
						'Repartir y hacer grupos es dividir. Dividir se escribe con dos puntos: 10 : 2 = 5 se lee «10 entre 2 es igual a 5».',
						bags(5, 2, '10 : 2 = 5')
					),
					explore('Las tablas ayudan a dividir. 15 : 5: ¿cuántas veces cabe el 5 en el 15? 5, 10, 15: 3 veces. 3 × 5 = 15, así que 15 : 5 = 3.', {
						caption: '15 : 5 = 3, porque 3 × 5 = 15'
					}),
					bare(21, 'guided', 'link', 2),
					bare(22, 'guided', 'link', 5),
					bare(23, 'guided', 'link', 10),
					bare(24, 'independent', 'div', 2),
					bare(25, 'independent', 'div', 5),
					bare(26, 'independent', 'div', 10),
					bare(27, 'independent', 'div'),
					bare(28, 'paper', 'div')
				]
			},
			{
				id: 'x5-l4',
				title: 'Problemas de repartir',
				steps: [
					explore('En un problema, piensa: ¿sé cuántos niños hay, o cuánto va en cada grupo? Las dos veces es una división.'),
					things(31, 'guided', 'share', 'word'),
					things(32, 'guided', 'group', 'word'),
					meaning(33, 'guided', 'share'),
					things(34, 'independent', 'share', 'word'),
					things(35, 'independent', 'group', 'word'),
					meaning(36, 'independent', 'group'),
					bare(37, 'independent', 'div'),
					things(38, 'paper', 'share', 'word'),
					things(39, 'paper', 'group', 'word')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => ShareProblem)[] = [
	(s) => generateBare(s, 'div', 2),
	(s) => generateBare(s, 'div', 5),
	(s) => generateBare(s, 'div', 10),
	(s) => generateDivide(s, 'share', 'word'),
	(s) => generateDivide(s, 'group', 'word'),
	(s) => generateMeaning(s, 'share'),
	(s) => generateMeaning(s, 'group'),
	(s) => generateDivide(s, 'share', 'act')
];

/** Fresh problems for the X5 Unit Check-in (UI: Reto): a division by 2, 5 and 10, both meanings in words, naming them, and a reparto to tap out. */
export function checkInX5(seed = Date.now()): ShareProblem[] {
	return checkInProblems(share, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x5 = defineUnit({ activity: share, unit: unitX5, checkIn: checkInX5 });
