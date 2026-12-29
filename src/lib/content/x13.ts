import { divisibility, type DivisibilityDemo, type DivisibilityStep } from '$lib/activities/divisibility/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateCount,
	generatePickDivisors,
	generatePickMultiples,
	generatePickPrimes,
	generatePrime,
	generateRelation,
	generateRule,
	type DivisibilityProblem,
	type Rel
} from '$lib/math/divisibility';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: DivisibilityProblem): DivisibilityStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: DivisibilityDemo): DivisibilityStep => ({ kind: 'explore', text, widget });

const RELATION_TEXT: Record<Rel, Record<Support, string>> = {
	multiple: {
		guided: 'Piensa en la tabla del número pequeño: ¿está en ella el número grande?',
		independent: 'Responde sí o no.',
		paper: 'Haz la división en tu cuaderno y mira el resto. Luego responde.'
	},
	divisor: {
		guided: 'Divide el número grande entre el pequeño. Si el resto es 0, es divisor.',
		independent: 'Responde sí o no.',
		paper: 'Haz la división en tu cuaderno y mira el resto. Luego responde.'
	},
	divisible: {
		guided: 'Divide y mira el resto. Si es 0, es divisible.',
		independent: 'Responde sí o no.',
		paper: 'Haz la división en tu cuaderno y mira el resto. Luego responde.'
	}
};
const RULE_TEXT: Record<Support, string> = {
	guided: 'Usa la regla: para el 2, el 5 y el 10 mira la última cifra; para el 3, suma las cifras.',
	independent: 'Usa la regla y responde.',
	paper: 'Escribe en tu cuaderno qué cifras miras o cuánto suman. Luego responde.'
};
const PICK_MULTIPLES_TEXT: Record<Support, string> = {
	guided: 'Elige todos los números que están en la tabla. Puedes elegir varios.',
	independent: 'Elige todos los múltiplos.',
	paper: 'Escribe en tu cuaderno la tabla y elige todos los múltiplos.'
};
const PICK_DIVISORS_TEXT: Record<Support, string> = {
	guided: 'Elige todos los números que dividen al número sin que sobre nada. Puedes elegir varios.',
	independent: 'Elige todos los divisores.',
	paper: 'Escribe en tu cuaderno las parejas que multiplicadas dan el número. Luego elige todos los divisores.'
};
const PICK_PRIMES_TEXT: Record<Support, string> = {
	guided: 'Un primo solo tiene 2 divisores: el 1 y él mismo. Elige todos los primos.',
	independent: 'Elige todos los números primos.',
	paper: 'Busca en tu cuaderno los divisores de cada número. Luego elige todos los primos.'
};
const COUNT_TEXT: Record<Support, string> = {
	guided: 'Busca todas las parejas que multiplicadas dan el número, como los rectángulos de cuadrados.',
	independent: 'Cuenta todos sus divisores.',
	paper: 'Escribe en tu cuaderno todas las parejas y cuenta los divisores.'
};
const PRIME_TEXT: Record<Support, string> = {
	guided: '¿Tiene solo 2 divisores, o más? Prueba a dividirlo entre 2, 3, 4…',
	independent: 'Elige primo o compuesto.',
	paper: 'Busca en tu cuaderno sus divisores. Luego elige.'
};

/** Unit X13 · Múltiplos y divisores. Multiples as a table → divisors as exact division → divisibility rules → primes. */
export function unitX13(seed = Date.now()): Unit<DivisibilityProblem, DivisibilityDemo> {
	const relation = (s: number, rel: Rel, truth: boolean, support: Support, swapped = false) =>
		step(RELATION_TEXT[rel][support], support, generateRelation(seed + s, rel, truth, swapped));
	const rule = (s: number, d: 2 | 3 | 5 | 10, truth: boolean, support: Support, trap = false) =>
		step(RULE_TEXT[support], support, generateRule(seed + s, d, truth, trap));
	const multiples = (s: number, support: Support, n?: number) => step(PICK_MULTIPLES_TEXT[support], support, generatePickMultiples(seed + s, n));
	const divisors = (s: number, support: Support) => step(PICK_DIVISORS_TEXT[support], support, generatePickDivisors(seed + s));
	const primes = (s: number, support: Support, withOne = false) => step(PICK_PRIMES_TEXT[support], support, generatePickPrimes(seed + s, withOne));
	const count = (s: number, prime: boolean, support: Support) => step(COUNT_TEXT[support], support, generateCount(seed + s, prime));
	const prime = (s: number, kind: 'prime' | 'composite' | 'even', support: Support) => step(PRIME_TEXT[support], support, generatePrime(seed + s, kind));

	return {
		id: 'x13',
		title: 'Múltiplos y divisores',
		lessons: [
			{
				id: 'x13-l1',
				title: 'Múltiplos',
				steps: [
					explore('Los múltiplos de 4 son los números de la tabla del 4: 1 × 4 = 4, 2 × 4 = 8, 3 × 4 = 12… Aquí están los múltiplos de 4 hasta el 40.', {
						type: 'multiples',
						n: 4,
						upto: 40
					}),
					explore('¿Es 28 múltiplo de 4? Sí: 28 está en la tabla del 4, porque 7 × 4 = 28. ¿Y el 30? No: 7 × 4 = 28 y 8 × 4 = 32. El 30 se queda en medio.', {
						type: 'multiples',
						n: 4,
						upto: 40,
						mark: 28
					}),
					relation(1, 'multiple', true, 'guided'),
					relation(2, 'multiple', false, 'guided'),
					multiples(3, 'guided'),
					relation(4, 'multiple', false, 'independent'),
					relation(5, 'multiple', true, 'independent'),
					multiples(6, 'independent'),
					relation(7, 'multiple', true, 'independent', true),
					multiples(8, 'paper'),
					relation(9, 'multiple', false, 'paper')
				]
			},
			{
				id: 'x13-l2',
				title: 'Divisores',
				steps: [
					explore(
						'Recuerda el resto: 28 : 4 = 7, resto 0. La división es exacta, así que 4 es divisor de 28. En cambio, 30 : 4 = 7, resto 2: 4 no es divisor de 30.'
					),
					explore(
						'Un mismo hecho se dice de tres formas: 28 es múltiplo de 4, 4 es divisor de 28 y 28 es divisible entre 4. ¡Cuidado con el orden! 4 no es múltiplo de 28, y 28 no es divisor de 4.'
					),
					explore(
						'Para encontrar todos los divisores de 12, haz rectángulos con 12 cuadrados: 1 × 12, 2 × 6 y 3 × 4. Los divisores de 12 son 1, 2, 3, 4, 6 y 12.',
						{
							type: 'rects',
							n: 12
						}
					),
					relation(20, 'divisor', true, 'guided'),
					relation(21, 'divisor', false, 'guided'),
					relation(22, 'divisible', true, 'guided'),
					divisors(23, 'guided'),
					relation(24, 'divisor', true, 'independent', true),
					relation(25, 'divisible', false, 'independent'),
					relation(26, 'multiple', true, 'independent', true),
					divisors(27, 'independent'),
					divisors(28, 'paper'),
					relation(29, 'divisor', true, 'paper')
				]
			},
			{
				id: 'x13-l3',
				title: 'Reglas de divisibilidad',
				steps: [
					explore(
						'Para saber si un número es divisible entre 2, mira su última cifra: si es 0, 2, 4, 6 u 8, el número es par y es divisible entre 2. 74 acaba en 4: es divisible entre 2.',
						{
							type: 'rule',
							n: 74,
							d: 2
						}
					),
					explore('Entre 5: la última cifra es 0 o 5. Entre 10: la última cifra es 0. 85 acaba en 5: es divisible entre 5, pero no entre 10.', {
						type: 'rule',
						n: 85,
						d: 5
					}),
					explore(
						'Para el 3, la última cifra no sirve: suma todas las cifras. 57: 5 + 7 = 12, y 12 está en la tabla del 3, así que 57 es divisible entre 3. Y 13 acaba en 3, pero 1 + 3 = 4: 13 no es divisible entre 3.',
						{ type: 'rule', n: 57, d: 3 }
					),
					rule(40, 2, true, 'guided'),
					rule(41, 5, false, 'guided'),
					rule(42, 10, true, 'guided'),
					rule(43, 3, true, 'guided', true),
					rule(44, 3, false, 'independent', true),
					rule(45, 2, false, 'independent'),
					rule(46, 5, true, 'independent'),
					multiples(47, 'independent', 3),
					rule(48, 3, true, 'paper', true),
					rule(49, 10, false, 'paper')
				]
			},
			{
				id: 'x13-l4',
				title: 'Primos y compuestos',
				steps: [
					explore('Con 12 cuadrados se pueden hacer 3 rectángulos: 1 × 12, 2 × 6 y 3 × 4. El 12 tiene muchos divisores: es un número compuesto.', {
						type: 'rects',
						n: 12
					}),
					explore(
						'Con 7 cuadrados solo se puede hacer un rectángulo: 1 × 7. Sus únicos divisores son 1 y 7. Un número con solo 2 divisores, el 1 y él mismo, es un número primo.',
						{
							type: 'rects',
							n: 7
						}
					),
					explore('El 1 es especial: solo tiene 1 divisor, él mismo. Por eso el 1 no es primo ni compuesto. Y el 2 es el único número par que es primo.'),
					count(60, false, 'guided'),
					count(61, true, 'guided'),
					prime(62, 'prime', 'guided'),
					prime(63, 'even', 'guided'),
					prime(64, 'composite', 'independent'),
					count(65, false, 'independent'),
					prime(66, 'even', 'independent'),
					primes(67, 'independent', true),
					primes(68, 'paper'),
					count(69, false, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => DivisibilityProblem)[] = [
	(s) => generateRelation(s, 'multiple', s % 2 === 0),
	(s) => generateRelation(s, 'divisor', true, true),
	(s) => generatePickMultiples(s),
	(s) => generateRule(s, 3, s % 2 === 1, true),
	(s) => generatePickDivisors(s),
	(s) => generatePrime(s, 'even'),
	(s) => generatePickPrimes(s, true),
	(s) => generateCount(s, s % 2 === 0)
];

/** Fresh problems for the X13 Unit Check-in (UI: Reto): multiples, divisors both ways, the rule of 3, primes. */
export function checkInX13(seed = Date.now()): DivisibilityProblem[] {
	return checkInProblems(divisibility, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x13 = defineUnit({
	activity: divisibility,
	unit: unitX13,
	checkIn: checkInX13
});
