import { powers, sayQuestion, type PowerDemo, type PowerStep } from '$lib/activities/powers/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateCube,
	generateExponent,
	generateHigher,
	generateRead,
	generateSquare,
	generateTen,
	type PowerProblem
} from '$lib/math/powers';
import { defineUnit } from './unit';

const SUPPORT_TEXT: Record<PowerProblem['type'], Record<Support, string>> = {
	value: {
		guided: 'Multiplica la base por sí misma tantas veces como dice el exponente.',
		independent: 'Escribe el resultado.',
		paper: 'Escribe en tu cuaderno la multiplicación y resuélvela. Luego escribe el resultado.'
	},
	exponent: {
		guided: 'Cuenta cuántas veces se repite el factor.',
		independent: 'Escribe el exponente.',
		paper: 'Escribe en tu cuaderno la potencia. Luego escribe el exponente.'
	},
	read: {
		guided: 'Mira el número pequeño de arriba: es el exponente.',
		independent: 'Elige cómo se lee.',
		paper: 'Escribe en tu cuaderno cómo se lee. Luego elígelo.'
	}
};

const step = (support: Support, problem: PowerProblem): PowerStep => ({
	kind: 'practice',
	text: `${sayQuestion(problem)} ${SUPPORT_TEXT[problem.type][support]}`,
	support,
	problem
});
const explore = (text: string, widget?: PowerDemo): PowerStep => ({ kind: 'explore', text, widget });

/** Unit X14 · Potencias y cuadrados. Squares as dots → cubes as stacks → base, exponent and reading → powers of 10. */
/** The power a problem asks about, «b^e»: a Lesson asks each one once, whatever the problem kind. */
export const powerKey = (p: PowerProblem) => `${p.b}^${p.type === 'exponent' ? p.n : p.e}`;
const TRIES = 200;
const HIGHER = ['2^4', '2^5', '3^4'];
const TENS = ['10^2', '10^3', '10^4'];

export function unitX14(seed = Date.now()): Unit<PowerProblem, PowerDemo> {
	let used = new Set<string>();
	/** A fresh Lesson: no power used yet. */
	const lesson = (steps: () => PowerStep[]) => {
		used = new Set();
		return steps();
	};
	/** Tries new seeds until the power is new to the Lesson and not kept for a later Step (`keep`). */
	const fresh = (make: (s: number) => PowerProblem, s: number, keep: string[] = []) => {
		for (let k = 0; k < TRIES; k++) {
			const p = make(seed + s + k * 1000);
			if (!used.has(powerKey(p)) && !keep.includes(powerKey(p))) {
				used.add(powerKey(p));
				return p;
			}
		}
		throw new Error(`X14: no fresh power for Step ${s}`);
	};
	const square = (s: number, support: Support, lo?: number, hi?: number) => step(support, fresh((x) => generateSquare(x, lo, hi), s));
	const cube = (s: number, support: Support) => step(support, fresh(generateCube, s));
	const higher = (s: number, support: Support) => step(support, fresh(generateHigher, s));
	const ten = (s: number, support: Support, e?: number) => step(support, fresh((x) => generateTen(x, e), s));
	const exponent = (s: number, support: Support, keep?: string[]) => step(support, fresh((x) => generateExponent(x), s, keep));
	const read = (s: number, support: Support, e?: number, keep?: string[]) => step(support, fresh((x) => generateRead(x, e), s, keep));

	return {
		id: 'x14',
		title: 'Potencias y cuadrados',
		lessons: [
			{
				id: 'x14-l1',
				title: 'Cuadrados',
				steps: lesson(() => [
					explore('4 filas de 4 puntos forman un cuadrado: 4 × 4 = 16 puntos. Por eso 4 × 4 se llama «4 al cuadrado».', { type: 'square', b: 4 }),
					explore(
						'4 al cuadrado se escribe con un 4 y un 2 pequeño arriba, a la derecha. El 4 es la base y el 2 es el exponente: dice que el 4 se multiplica 2 veces.',
						{ type: 'expand', b: 4, e: 2 }
					),
					explore('3 filas de 3 puntos: 3 al cuadrado es 3 × 3 = 9.', { type: 'square', b: 3 }),
					square(1, 'guided', 2, 5),
					square(2, 'guided', 2, 5),
					square(3, 'guided', 6, 10),
					square(4, 'independent', 2, 6),
					square(5, 'independent', 6, 10),
					square(6, 'independent'),
					square(7, 'paper', 6, 10),
					square(8, 'paper')
				])
			},
			{
				id: 'x14-l2',
				title: 'Cubos',
				steps: lesson(() => [
					explore('Con cubos se puede hacer un cubo grande: 2 capas, y en cada capa 2 filas de 2 cubos. Son 2 × 2 × 2 = 8 cubos: «2 al cubo».', {
						type: 'cube',
						b: 2
					}),
					explore('3 al cubo: 3 capas de 3 × 3 = 9 cubos. 3 × 3 × 3 = 27. El exponente 3 dice que el 3 se multiplica 3 veces.', { type: 'cube', b: 3 }),
					cube(20, 'guided'),
					cube(21, 'guided'),
					square(22, 'guided'),
					cube(23, 'independent'),
					square(24, 'independent'),
					square(25, 'independent'),
					cube(26, 'paper'),
					square(27, 'paper')
				])
			},
			{
				id: 'x14-l3',
				title: 'Base y exponente',
				steps: lesson(() => [
					explore(
						'La base es el número que se multiplica. El exponente, el número pequeño de arriba, dice cuántas veces. Con un 2 se lee «al cuadrado», con un 3 «al cubo», con un 4 «a la cuarta» y con un 5 «a la quinta».',
						{ type: 'expand', b: 3, e: 4 }
					),
					explore('2 a la quinta es 2 × 2 × 2 × 2 × 2. Multiplica de dos en dos: 2, 4, 8, 16 y 32.', { type: 'expand', b: 2, e: 5 }),
					explore('Al revés: 5 × 5 × 5 tiene 3 factores iguales a 5, así que se escribe como potencia de base 5 y exponente 3, «5 al cubo».', {
						type: 'expand',
						b: 5,
						e: 3
					}),
					read(40, 'guided', undefined, HIGHER),
					exponent(41, 'guided', HIGHER),
					higher(42, 'guided'),
					read(43, 'independent', undefined, HIGHER),
					exponent(44, 'independent', HIGHER),
					higher(45, 'independent'),
					read(46, 'independent', undefined, HIGHER),
					exponent(47, 'paper', HIGHER),
					higher(48, 'paper')
				])
			},
			{
				id: 'x14-l4',
				title: 'Potencias de 10',
				steps: lesson(() => [
					explore('10 al cuadrado es 10 × 10 = 100: un 1 seguido de 2 ceros. 100 es una centena.', { type: 'expand', b: 10, e: 2 }),
					explore('10 al cubo es 10 × 10 × 10 = 1000: un 1 seguido de 3 ceros. 1000 es una unidad de millar. El exponente dice cuántos ceros hay.', {
						type: 'expand',
						b: 10,
						e: 3
					}),
					ten(60, 'guided', 2),
					ten(61, 'guided', 3),
					exponent(62, 'guided', TENS),
					read(63, 'independent', undefined, TENS),
					exponent(64, 'independent', TENS),
					square(65, 'independent'),
					cube(66, 'independent'),
					ten(67, 'paper', 4)
				])
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => PowerProblem)[] = [
	(s) => generateSquare(s),
	(s) => generateCube(s),
	(s) => generateExponent(s),
	(s) => generateRead(s),
	(s) => generateHigher(s),
	(s) => generateTen(s),
	(s) => generateSquare(s, 6, 10),
	(s) => generateExponent(s)
];

/** Fresh problems for the X14 Unit Check-in (UI: Reto): squares, cubes, writing a power, reading it, powers of 10. */
export function checkInX14(seed = Date.now()): PowerProblem[] {
	return checkInProblems(powers, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x14 = defineUnit({ activity: powers, unit: unitX14, checkIn: checkInX14 });
