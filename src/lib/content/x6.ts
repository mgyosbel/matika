import { share, type ShareDemo, type ShareStep } from '$lib/activities/share/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateCheck,
	generateLargest,
	generateNeeded,
	generateRemainder,
	generateRemBare,
	type Meaning,
	type RemDivisor,
	type RemFind,
	type ShareProblem,
	type ThingsAsk
} from '$lib/math/share';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: ShareProblem): ShareStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: ShareDemo): ShareStep => ({ kind: 'explore', text, widget });
const shared = (children: number, each: number, pile: number, caption?: string): ShareDemo => ({
	picture: { mode: 'share', item: 'galleta', counts: Array.from({ length: children }, () => each), pile },
	caption
});
const boxes = (counts: number[], pile: number, caption?: string): ShareDemo => ({ picture: { mode: 'group', item: 'huevo', counts, pile }, caption });

const REM_TEXT: Record<Meaning, Record<ThingsAsk, Record<Support, string>>> = {
	share: {
		act: { guided: 'Reparte por turnos. ¿Sobra algo?', independent: 'Reparte.', paper: 'Dibuja el reparto en tu cuaderno.' },
		word: { guided: 'Es un reparto: reparte por turnos.', independent: 'Lee el problema.', paper: 'Resuélvelo en tu cuaderno.' }
	},
	group: {
		act: { guided: 'Llena grupos iguales. ¿Sobra algo?', independent: 'Haz los grupos.', paper: 'Dibuja los grupos en tu cuaderno.' },
		word: { guided: 'Es un agrupamiento: haz grupos iguales.', independent: 'Lee el problema.', paper: 'Resuélvelo en tu cuaderno.' }
	}
};
const BARE_TEXT: Record<Support, string> = { guided: 'Usa la tabla.', independent: 'Divide.', paper: 'Escribe la división en tu cuaderno.' };
const NEEDED_TEXT: Record<Support, string> = {
	guided: 'Piensa en lo que sobra.',
	independent: 'Lee el problema.',
	paper: 'Resuélvelo en tu cuaderno.'
};
const CHECK_TEXT: Record<Support, string> = { guided: 'Comprueba la división.', independent: 'Comprueba.', paper: 'Haz la prueba en tu cuaderno.' };
const LARGEST_TEXT: Record<Support, string> = { guided: 'Piensa en el divisor.', independent: 'Piensa.', paper: 'Escríbelo en tu cuaderno.' };

/** Unit X6 · División con resto: what is left over, dividendo, divisor, cociente and resto, the check, the tables up to ×9 and word problems. */
export function unitX6(seed = Date.now()): Unit<ShareProblem, ShareDemo> {
	const things = (s: number, support: Support, meaning: Meaning, ask: ThingsAsk, find: RemFind, d?: RemDivisor) =>
		step(REM_TEXT[meaning][ask][support], support, generateRemainder(seed + s, meaning, ask, find, d));
	const bare = (s: number, support: Support, find: RemFind, d?: RemDivisor) => step(BARE_TEXT[support], support, generateRemBare(seed + s, find, d));
	const needed = (s: number, support: Support) => step(NEEDED_TEXT[support], support, generateNeeded(seed + s));
	const check = (s: number, support: Support) => step(CHECK_TEXT[support], support, generateCheck(seed + s));
	const largest = (s: number, support: Support) => step(LARGEST_TEXT[support], support, generateLargest(seed + s));

	return {
		id: 'x6',
		title: 'División con resto',
		lessons: [
			{
				id: 'x6-l1',
				title: 'Lo que sobra',
				steps: [
					explore(
						'Repartimos 7 galletas entre 2 niños: una para ti, una para ti, y otra vez. Cada niño tiene 3 y queda 1. Si se la damos a uno, no es justo: esa galleta sobra.',
						shared(2, 3, 1, '3 y 3, y sobra 1')
					),
					explore('Lo que sobra se llama resto. Se escribe así: 7 : 2 = 3 y sobra 1.', shared(2, 3, 1, '7 : 2 = 3 y sobra 1')),
					things(1, 'guided', 'share', 'act', 'quotient', 2),
					things(2, 'guided', 'share', 'act', 'remainder', 3),
					things(3, 'guided', 'group', 'act', 'quotient'),
					things(4, 'independent', 'share', 'act', 'remainder'),
					things(5, 'independent', 'group', 'act', 'remainder'),
					things(6, 'independent', 'share', 'word', 'quotient'),
					things(7, 'independent', 'group', 'word', 'remainder'),
					things(8, 'paper', 'share', 'word', 'remainder')
				]
			},
			{
				id: 'x6-l2',
				title: 'Dividendo, divisor, cociente y resto',
				steps: [
					explore(
						'En 17 : 5 = 3 y sobran 2, el 17 es el dividendo, lo que repartimos. El 5 es el divisor, entre cuántos. El 3 es el cociente, lo que le toca a cada uno. Y el 2 es el resto, lo que sobra.',
						shared(5, 3, 2, '17 : 5 = 3 y sobran 2')
					),
					explore('El resto siempre es menor que el divisor. Si sobraran 5 o más, llegaría para dar otra vuelta a los 5 niños.'),
					explore('Así se comprueba una división: cociente × divisor + resto = dividendo. 3 grupos de 5 y 2 más: 3 × 5 + 2 = 17. Está bien.', {
						caption: '3 × 5 + 2 = 17'
					}),
					largest(11, 'guided'),
					check(12, 'guided'),
					largest(13, 'independent'),
					check(14, 'independent'),
					bare(15, 'independent', 'remainder', 5),
					check(16, 'independent'),
					check(17, 'paper')
				]
			},
			{
				id: 'x6-l3',
				title: 'Dividir con las tablas',
				steps: [
					explore(
						'30 : 7. Busca en la tabla del 7 el número más grande que no pase de 30: 4 × 7 = 28, y 5 × 7 = 35 se pasa. El cociente es 4. Hasta 30 faltan 2: es el resto. 30 : 7 = 4 y sobran 2.',
						{ caption: '4 × 7 + 2 = 30' }
					),
					bare(21, 'guided', 'quotient', 3),
					bare(21, 'guided', 'remainder', 3),
					bare(22, 'guided', 'quotient', 6),
					bare(23, 'independent', 'quotient', 7),
					bare(24, 'independent', 'remainder', 8),
					bare(25, 'independent', 'quotient', 9),
					bare(26, 'independent', 'remainder', 4),
					bare(27, 'independent', 'quotient'),
					bare(28, 'paper', 'quotient')
				]
			},
			{
				id: 'x6-l4',
				title: 'Problemas con resto',
				steps: [
					explore(
						'En un problema, mira qué te preguntan: lo que le toca a cada uno, lo que sobra, o cuántas cajas hacen falta. Con 17 huevos en cajas de 5 se llenan 3 cajas y sobran 2 huevos. Para guardarlos todos hace falta otra caja: 4 cajas.',
						boxes([5, 5, 5, 2], 0, '3 + 1 = 4 cajas')
					),
					needed(31, 'guided'),
					things(32, 'guided', 'share', 'word', 'remainder'),
					needed(33, 'independent'),
					things(34, 'independent', 'group', 'word', 'quotient'),
					things(35, 'independent', 'share', 'word', 'remainder'),
					needed(36, 'independent'),
					needed(37, 'paper'),
					things(38, 'paper', 'group', 'word', 'remainder')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => ShareProblem)[] = [
	(s) => generateRemBare(s, 'quotient'),
	(s) => generateRemBare(s, 'remainder'),
	(s) => generateRemainder(s, 'share', 'word', 'quotient'),
	(s) => generateRemainder(s, 'group', 'word', 'remainder'),
	(s) => generateNeeded(s),
	(s) => generateCheck(s),
	(s) => generateLargest(s),
	(s) => generateRemainder(s, 'share', 'act', 'remainder')
];

/** Fresh problems for the X6 Unit Check-in (UI: Reto): cociente and resto with the tables, both meanings in words, containers needed, the check, the largest resto and a reparto to tap out. */
export function checkInX6(seed = Date.now()): ShareProblem[] {
	return checkInProblems(share, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x6 = defineUnit({ activity: share, unit: unitX6, checkIn: checkInX6, checkInText: 'Divide y busca lo que sobra.' });
