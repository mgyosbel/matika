import { combinations, type CombinationsDemo, type CombinationsStep } from '$lib/activities/combinations/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateCombinations, type CombinationsProblem } from '$lib/math/combinations';
import { defineUnit } from './unit';

const explore = (text: string, widget?: CombinationsDemo): CombinationsStep => ({ kind: 'explore', text, widget });
const step = (text: string, support: Support, problem: CombinationsProblem): CombinationsStep => ({
	kind: 'practice',
	text,
	support,
	problem
});

/**
 * Unit E7 · Contar posibilidades: lists, tables (rows × columns linking to X1), Rough.js tree diagrams,
 * and multiplication for pairs with clearly distinct roles (including ice-cream bottom vs top scoop).
 */
export function unitE7(seed = Date.now()): Unit<CombinationsProblem, CombinationsDemo> {
	return {
		id: 'e7',
		title: 'Contar posibilidades',
		lessons: [
			{
				id: 'e7-l1',
				title: 'Hacer listas',
				steps: [
					explore('Tenemos 2 camisetas y 3 pantalones. Podemos hacer todos los conjuntos probando cada camiseta con cada pantalón.', {
						kind: 'list',
						scenario: 'ropa',
						a: 2,
						b: 3
					}),
					explore('Al contar una lista, fíjate en que no falte ningún conjunto y en no contar ninguno dos veces.', {
						kind: 'list',
						scenario: 'ropa',
						a: 2,
						b: 2,
						dupIndex: 1,
						seed: seed + 1
					}),
					step('Construye todos los conjuntos posibles. Toca una camiseta y un pantalón cada vez.', 'guided', {
						type: 'build',
						scenario: 'ropa',
						a: 2,
						b: 3
					}),
					step('Haz todas las meriendas distintas eligiendo una bebida y una pieza.', 'guided', {
						type: 'build',
						scenario: 'merienda',
						a: 2,
						b: 2
					}),
					step('Construye todos los conjuntos posibles sin olvidar ninguno.', 'independent', {
						type: 'build',
						scenario: 'ropa',
						a: 3,
						b: 2
					}),
					step('Revisa la lista con cuidado: puede haber algún conjunto repetido.', 'independent', {
						type: 'count-list',
						scenario: 'ropa',
						a: 2,
						b: 3,
						dupIndex: 2,
						seed: seed + 5
					}),
					step('Revisa la lista con cuidado: cuenta cada menú distinto una sola vez.', 'independent', {
						type: 'count-list',
						scenario: 'menu',
						a: 2,
						b: 2,
						dupIndex: 0,
						seed: seed + 6
					}),
					step('Construye todas las meriendas distintas.', 'independent', {
						type: 'build',
						scenario: 'merienda',
						a: 2,
						b: 3
					}),
					step('Dibuja en tu cuaderno todos los conjuntos posibles y cuéntalos.', 'paper', {
						type: 'paper',
						scenario: 'ropa',
						a: 2,
						b: 4
					})
				]
			},
			{
				id: 'e7-l2',
				title: 'Tablas de posibilidades',
				steps: [
					explore('Podemos ordenar la lista en una tabla. Son 2 filas de 3 conjuntos, como los grupos iguales: 3 + 3 = 6.', {
						kind: 'table',
						scenario: 'ropa',
						a: 2,
						b: 3
					}),
					explore('Aquí hay 3 primeros platos y 2 postres: son 3 grupos de 2 menús, igual que 2 + 2 + 2 = 6.', { kind: 'table', scenario: 'menu', a: 3, b: 2 }),
					step('Mira las filas y las columnas. Cada fila es un grupo igual.', 'guided', {
						type: 'table',
						scenario: 'ropa',
						a: 2,
						b: 3
					}),
					step('Cuenta los menús en la tabla por filas.', 'guided', {
						type: 'table',
						scenario: 'menu',
						a: 3,
						b: 2
					}),
					step('Usa la tabla para contar todos los conjuntos.', 'independent', {
						type: 'table',
						scenario: 'ropa',
						a: 2,
						b: 4
					}),
					step('Usa la tabla para contar todas las meriendas.', 'independent', {
						type: 'table',
						scenario: 'merienda',
						a: 3,
						b: 3
					}),
					step('Usa la tabla para contar todos los menús.', 'independent', {
						type: 'table',
						scenario: 'menu',
						a: 3,
						b: 4
					}),
					step('Usa la tabla para contar todos los conjuntos.', 'independent', {
						type: 'table',
						scenario: 'ropa',
						a: 4,
						b: 2
					}),
					step('Dibuja una tabla de 3 filas y 3 columnas en tu cuaderno para contarlas.', 'paper', {
						type: 'paper',
						scenario: 'merienda',
						a: 3,
						b: 3
					})
				]
			},
			{
				id: 'e7-l3',
				title: 'Diagrama de árbol',
				steps: [
					explore('En un diagrama de árbol, de cada camiseta salen 3 ramas, una por pantalón. Cuenta las hojas de todas las ramas: 3 + 3 = 6.', {
						kind: 'tree',
						scenario: 'ropa',
						a: 2,
						b: 3
					}),
					explore('Cada primer plato abre 2 ramas de postre. Hay 3 ramas grandes con 2 hojas cada una: 6 menús.', {
						kind: 'tree',
						scenario: 'menu',
						a: 3,
						b: 2
					}),
					step('Sigue cada rama hasta las hojas y cuéntalas todas.', 'guided', {
						type: 'tree',
						scenario: 'ropa',
						a: 2,
						b: 3
					}),
					step('Cuenta las hojas de las dos ramas principales.', 'guided', {
						type: 'tree',
						scenario: 'merienda',
						a: 2,
						b: 4
					}),
					step('Cuenta todas las posibilidades en el diagrama de árbol.', 'independent', {
						type: 'tree',
						scenario: 'menu',
						a: 3,
						b: 3
					}),
					step('Cuenta todas las posibilidades en el diagrama de árbol.', 'independent', {
						type: 'tree',
						scenario: 'ropa',
						a: 3,
						b: 2
					}),
					step('Cuenta todas las hojas del árbol sin olvidar ninguna rama.', 'independent', {
						type: 'tree',
						scenario: 'menu',
						a: 3,
						b: 4
					}),
					step('Cuenta todas las meriendas del árbol.', 'independent', {
						type: 'tree',
						scenario: 'merienda',
						a: 2,
						b: 3
					}),
					step('Dibuja un diagrama de árbol en tu cuaderno para contar todos los conjuntos.', 'paper', {
						type: 'paper',
						scenario: 'ropa',
						a: 2,
						b: 4
					})
				]
			},
			{
				id: 'e7-l4',
				title: 'Multiplicar, menús y helados',
				steps: [
					explore('Para no dibujar todas las parejas, multiplicamos: 3 primeros platos por 4 postres son 3 × 4 = 12 menús.', {
						kind: 'multiply',
						scenario: 'menu',
						a: 3,
						b: 4
					}),
					explore(
						'En un cucurucho de dos bolas importa el orden: fresa abajo y chocolate arriba es distinto de chocolate abajo y fresa arriba. Además, se puede repetir sabor.',
						{ kind: 'table', scenario: 'helado', a: 2, b: 2, highlightSwap: true }
					),
					step('Calcula cuántos menús distintos hay multiplicando los dos grupos.', 'guided', {
						type: 'multiply',
						scenario: 'menu',
						a: 3,
						b: 4
					}),
					step('Recuerda: en el cucurucho importa qué sabor va abajo y cuál va arriba, y se puede repetir.', 'guided', {
						type: 'multiply',
						scenario: 'helado',
						a: 2,
						b: 2
					}),
					step('Calcula cuántos cucuruchos distintos se pueden hacer con 3 sabores.', 'independent', {
						type: 'multiply',
						scenario: 'helado',
						a: 3,
						b: 3
					}),
					step('Calcula cuántos conjuntos distintos hay.', 'independent', {
						type: 'multiply',
						scenario: 'ropa',
						a: 4,
						b: 3
					}),
					step('Calcula cuántos menús distintos se pueden preparar.', 'independent', {
						type: 'multiply',
						scenario: 'menu',
						a: 4,
						b: 5
					}),
					step('Calcula cuántas meriendas distintas hay.', 'independent', {
						type: 'multiply',
						scenario: 'merienda',
						a: 4,
						b: 6
					}),
					step('Calcula cuántos cucuruchos distintos se pueden hacer con 4 sabores.', 'independent', {
						type: 'multiply',
						scenario: 'helado',
						a: 4,
						b: 4
					}),
					step('Resuélvelo en tu cuaderno: haz una tabla, un árbol o multiplica.', 'paper', {
						type: 'paper',
						scenario: 'helado',
						a: 3,
						b: 3
					})
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => CombinationsProblem)[] = [
	(s) => generateCombinations(s, 'table'),
	(s) => generateCombinations(s, 'tree'),
	(s) => generateCombinations(s, 'multiply'),
	(s) => generateCombinations(s, 'count-list'),
	(s) => generateCombinations(s, 'table'),
	(s) => generateCombinations(s, 'tree'),
	(s) => generateCombinations(s, 'multiply'),
	(s) => ({ type: 'multiply', scenario: 'helado', a: 2 + (Math.abs(s) % 2), b: 2 + (Math.abs(s) % 2) })
];

/** Fresh problems for the E7 Unit Check-in (UI: Reto). */
export function checkInE7(seed = Date.now()): CombinationsProblem[] {
	return checkInProblems(combinations, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const e7 = defineUnit({ activity: combinations, unit: unitE7, checkIn: checkInE7 });
