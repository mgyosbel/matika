import {
	longDivision,
	type LongDivDemo,
	type LongDivStep
} from '$lib/activities/long-division/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateX9Exact2,
	generateX9Exact3,
	generateX9Remainder,
	generateX9Story,
	generateX9ZeroQuotient,
	type LongDivProblem
} from '$lib/math/long-division';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: LongDivProblem): LongDivStep => ({
	kind: 'practice',
	text,
	support,
	problem
});

const explore = (text: string, widget?: LongDivDemo): LongDivStep => ({
	kind: 'explore',
	text,
	widget
});

const EXACT_TEXT: Record<Support, string> = {
	guided:
		'División exacta en galera: divide, multiplica, resta y baja la cifra siguiente. Escribe el cociente.',
	independent: 'División exacta: resuelve y escribe el cociente.',
	paper: 'Copia la galera en tu cuaderno, resuélvela con resta escrita y apunta el cociente.'
};

const REM_TEXT: Record<Support, string> = {
	guided:
		'Resuelve en galera y comprueba que el resto es menor que el divisor. Escribe cociente y resto.',
	independent: 'Resuelve y escribe cociente y resto.',
	paper: 'Copia la galera en tu cuaderno, resuélvela y apunta cociente y resto.'
};

const ZERO_TEXT: Record<Support, string> = {
	guided:
		'Si al bajar una cifra el número es menor que el divisor, escribe 0 al cociente y baja la siguiente cifra.',
	independent: 'Ojo con los ceros al cociente. Resuelve.',
	paper: 'Copia la galera en tu cuaderno (sin olvidar el 0 al cociente) y apunta el resultado.'
};

const STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema y reparte en galera.',
	independent: 'Lee el problema y resuélvelo.',
	paper: 'Resuelve el problema con la galera en tu cuaderno.'
};

/** Unit X9 · Dividir entre una cifra (ADR 0005: full galera layout with written subtraction). */
export function unitX9(seed = Date.now()): Unit<LongDivProblem, LongDivDemo> {
	const exact2 = (s: number, support: Support) =>
		step(EXACT_TEXT[support], support, generateX9Exact2(seed + s));
	const exact3 = (s: number, support: Support, requireArc = false) =>
		step(EXACT_TEXT[support], support, generateX9Exact3(seed + s, requireArc));
	const rem = (s: number, support: Support, digits: 2 | 3 = 3) =>
		step(REM_TEXT[support], support, generateX9Remainder(seed + s, digits));
	const zero = (s: number, support: Support) => {
		const p = generateX9ZeroQuotient(seed + s);
		return step(p.askExactOnly ? ZERO_TEXT[support] : REM_TEXT[support], support, p);
	};
	const story = (s: number, support: Support) => {
		const p = generateX9Story(seed + s);
		return step(p.story ?? STORY_TEXT[support], support, p);
	};

	return {
		id: 'x9',
		title: 'Dividir entre una cifra',
		lessons: [
			{
				id: 'x9-l1',
				title: 'La galera paso a paso',
				steps: [
					explore(
						'En la galera escribimos el dividendo a la izquierda y el divisor a la derecha. 84 : 4: 8 entre 4 es 2, 2 × 4 = 8, restamos 8 − 8 = 0, bajamos el 4: 4 entre 4 es 1, 1 × 4 = 4, resto 0. Prueba: 21 × 4 + 0 = 84.',
						{ type: 'galera', dividend: 84, divisor: 4, showArc: false }
					),
					exact2(1, 'guided'),
					exact2(2, 'guided'),
					exact2(3, 'independent'),
					exact2(4, 'independent'),
					exact2(5, 'paper')
				]
			},
			{
				id: 'x9-l2',
				title: 'Tres cifras y el arco',
				steps: [
					explore(
						'144 : 4: la primera cifra (1) es menor que 4, así que ponemos el arco sobre 14. 14 entre 4 es 3, 3 × 4 = 12, restamos 14 − 12 = 2, bajamos el 4: 24 entre 4 es 6, resto 0. Prueba: 36 × 4 + 0 = 144.',
						{ type: 'galera', dividend: 144, divisor: 4, showArc: true }
					),
					exact3(11, 'guided', true),
					exact3(12, 'guided', false),
					exact3(13, 'independent', true),
					exact3(14, 'independent', false),
					exact3(15, 'paper', true)
				]
			},
			{
				id: 'x9-l3',
				title: 'Divisiones con resto',
				steps: [
					explore(
						'No todas las divisiones son exactas. El resto siempre es menor que el divisor. En 257 : 6 sale cociente 42 y resto 5. Prueba: 42 × 6 + 5 = 257.',
						{ type: 'galera', dividend: 257, divisor: 6, showArc: true }
					),
					rem(21, 'guided', 2),
					rem(22, 'guided', 3),
					rem(23, 'independent', 3),
					rem(24, 'independent', 3),
					rem(25, 'paper', 3)
				]
			},
			{
				id: 'x9-l4',
				title: 'Cero al cociente',
				steps: [
					explore(
						'618 : 3: 6 entre 3 es 2 y sobra 0. Bajamos el 1: como 1 es menor que 3, escribimos 0 al cociente y bajamos el 8 directamente (sin escribir − 0). 18 entre 3 es 6. Prueba: 206 × 3 + 0 = 618.',
						{ type: 'galera', dividend: 618, divisor: 3, showArc: false }
					),
					zero(31, 'guided'),
					zero(32, 'guided'),
					zero(33, 'independent'),
					zero(34, 'independent'),
					zero(35, 'paper')
				]
			},
			{
				id: 'x9-l5',
				title: 'Problemas',
				steps: [
					explore(
						'Cuando repartimos en partes iguales o hacemos grupos iguales, dividimos en galera y comprobamos con la prueba: cociente × divisor + resto = dividendo.'
					),
					story(41, 'guided'),
					story(42, 'independent'),
					story(43, 'independent'),
					story(44, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => LongDivProblem)[] = [
	(s) => generateX9Exact2(s),
	(s) => generateX9Exact3(s, true),
	(s) => generateX9Remainder(s, 2),
	(s) => generateX9Remainder(s, 3),
	(s) => generateX9ZeroQuotient(s),
	(s) => generateX9Exact3(s, false),
	(s) => generateX9Story(s),
	(s) => generateX9Remainder(s, 3)
];

/** Fresh problems for the X9 Unit Check-in (UI: Reto). */
export function checkInX9(seed = Date.now()): LongDivProblem[] {
	return checkInProblems(longDivision, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x9 = defineUnit({ activity: longDivision, unit: unitX9, checkIn: checkInX9 });
