import { longDivision, type LongDivDemo, type LongDivStep } from '$lib/activities/long-division/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateX10Easy,
	generateX10General,
	generateX10Mult10,
	generateX10Story,
	generateX10ZeroQuotient,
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
	guided: 'División exacta en galera: estima cuántas veces cabe el divisor, multiplica, resta y baja la cifra siguiente.',
	independent: 'División exacta: resuelve y escribe el cociente.',
	paper: 'Copia la galera en tu cuaderno, resuélvela con resta escrita y apunta el cociente.'
};

const REM_TEXT: Record<Support, string> = {
	guided: 'Resuelve en galera y comprueba que el resto es menor que el divisor. Escribe cociente y resto.',
	independent: 'Resuelve y escribe cociente y resto.',
	paper: 'Copia la galera en tu cuaderno, resuélvela y apunta cociente y resto.'
};

const ZERO_TEXT: Record<Support, string> = {
	guided: 'Si al bajar una cifra el número es menor que el divisor, escribe 0 al cociente y baja la siguiente cifra.',
	independent: 'Ojo con los ceros al cociente. Resuelve.',
	paper: 'Copia la galera en tu cuaderno (sin olvidar el 0 al cociente) y apunta el resultado.'
};

const STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema y reparte en galera.',
	independent: 'Lee el problema y resuélvelo.',
	paper: 'Resuelve el problema con la galera en tu cuaderno.'
};

/** Unit X10 · Dividir entre dos cifras (ADR 0005: full galera layout with written subtraction). */
export function unitX10(seed = Date.now()): Unit<LongDivProblem, LongDivDemo> {
	const mult10 = (s: number, support: Support, exactOnly?: boolean) => {
		const p = generateX10Mult10(seed + s, exactOnly);
		return step(p.askExactOnly ? EXACT_TEXT[support] : REM_TEXT[support], support, p);
	};
	const easy = (s: number, support: Support, exactOnly?: boolean) => {
		const p = generateX10Easy(seed + s, exactOnly);
		return step(p.askExactOnly ? EXACT_TEXT[support] : REM_TEXT[support], support, p);
	};
	const general = (s: number, support: Support, exactOnly?: boolean) => {
		const p = generateX10General(seed + s, exactOnly);
		return step(p.askExactOnly ? EXACT_TEXT[support] : REM_TEXT[support], support, p);
	};
	const zero = (s: number, support: Support) => {
		const p = generateX10ZeroQuotient(seed + s);
		return step(p.askExactOnly ? ZERO_TEXT[support] : REM_TEXT[support], support, p);
	};
	const story = (s: number, support: Support) => {
		const p = generateX10Story(seed + s);
		return step(p.story ?? STORY_TEXT[support], support, p);
	};

	return {
		id: 'x10',
		title: 'Dividir entre dos cifras',
		lessons: [
			{
				id: 'x10-l1',
				title: 'Entre múltiplos de 10',
				steps: [
					explore(
						'Para dividir entre 20, 30, 40… miramos las primeras cifras y pensamos cuántas veces cabe. 480 : 20: 48 entre 20 es 2, 2 × 20 = 40, restamos 8 y bajamos el 0: 80 entre 20 es 4, resto 0. Prueba: 24 × 20 + 0 = 480.',
						{ type: 'galera', dividend: 480, divisor: 20, showArc: true }
					),
					mult10(1, 'guided', true),
					mult10(2, 'guided', false),
					mult10(3, 'independent', true),
					mult10(4, 'independent', false),
					mult10(5, 'paper')
				]
			},
			{
				id: 'x10-l2',
				title: 'Divisores fáciles',
				steps: [
					explore(
						'Con divisores fáciles como 12, 21 o 31 redondeamos a la decena para estimar. 432 : 12: 43 entre 12 cabe a 3, 3 × 12 = 36, restamos 7 y bajamos el 2: 72 entre 12 es 6, resto 0. Prueba: 36 × 12 + 0 = 432.',
						{ type: 'galera', dividend: 432, divisor: 12, showArc: true }
					),
					easy(11, 'guided', true),
					easy(12, 'guided', false),
					easy(13, 'independent', true),
					easy(14, 'independent', false),
					easy(15, 'paper')
				]
			},
			{
				id: 'x10-l3',
				title: 'Cualquier divisor de dos cifras',
				steps: [
					explore(
						'Para cualquier divisor de dos cifras estimamos, multiplicamos y ajustamos si nos pasamos. 782 : 23: 78 entre 23 es 3, 3 × 23 = 69, restamos 9 y bajamos el 2: 92 entre 23 es 4, resto 0. Prueba: 34 × 23 + 0 = 782.',
						{ type: 'galera', dividend: 782, divisor: 23, showArc: true }
					),
					general(21, 'guided', true),
					general(22, 'guided', false),
					general(23, 'independent', true),
					general(24, 'independent', false),
					general(25, 'paper')
				]
			},
			{
				id: 'x10-l4',
				title: 'Cero al cociente',
				steps: [
					explore(
						'2424 : 12: 24 entre 12 es 2 y sobra 0. Bajamos el 2: como 2 es menor que 12, escribimos 0 al cociente y bajamos el 4 directamente (sin escribir − 0). 24 entre 12 es 2. Prueba: 202 × 12 + 0 = 2424.',
						{ type: 'galera', dividend: 2424, divisor: 12, showArc: true }
					),
					zero(31, 'guided'),
					zero(32, 'guided'),
					zero(33, 'independent'),
					zero(34, 'independent'),
					zero(35, 'paper')
				]
			},
			{
				id: 'x10-l5',
				title: 'Problemas',
				steps: [
					explore(
						'Cuando repartimos en grupos iguales de dos cifras, dividimos en galera y comprobamos con la prueba: cociente × divisor + resto = dividendo.'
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
	(s) => generateX10Mult10(s, true),
	(s) => generateX10Mult10(s, false),
	(s) => generateX10Easy(s, true),
	(s) => generateX10Easy(s, false),
	(s) => generateX10General(s, true),
	(s) => generateX10General(s, false),
	(s) => generateX10ZeroQuotient(s),
	(s) => generateX10Story(s)
];

/** Fresh problems for the X10 Unit Check-in (UI: Reto). */
export function checkInX10(seed = Date.now()): LongDivProblem[] {
	return checkInProblems(longDivision, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x10 = defineUnit({ activity: longDivision, unit: unitX10, checkIn: checkInX10 });
