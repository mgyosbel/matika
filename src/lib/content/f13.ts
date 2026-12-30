import { proportionality, type ProportionalityDemo } from '$lib/activities/proportionality/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Unit } from '$lib/engine/types';
import type { ProportionalityProblem } from '$lib/math/proportionality';
import { defineUnit } from './unit';

const pTable = (
	labelA: string,
	labelB: string,
	rowA: number[],
	rowB: number[],
	missingIndex: number,
	choices: number[],
	correct: number
): ProportionalityProblem => ({
	type: 'table',
	labelA,
	labelB,
	rowA,
	rowB,
	missingIndex,
	choices,
	correct
});

const pUnitRate = (
	item: string,
	unit: string,
	givenQty: number,
	givenTotal: number,
	targetQty: number,
	choices: number[],
	correct: number
): ProportionalityProblem => ({
	type: 'unit-rate',
	item,
	unit,
	givenQty,
	givenTotal,
	targetQty,
	choices,
	correct
});

const pRule = (
	context: string,
	labelA: string,
	labelB: string,
	givenQty: number,
	givenTotal: number,
	targetQty: number,
	unit: string,
	choices: number[],
	correct: number
): ProportionalityProblem => ({
	type: 'rule-of-three',
	context,
	labelA,
	labelB,
	givenQty,
	givenTotal,
	targetQty,
	unit,
	choices,
	correct
});

const CHECK_IN_POOL: ProportionalityProblem[] = [
	pTable('Cajas', 'Lápices', [1, 2, 4], [3, 6, 12], 2, [12, 8, 9], 0),
	pTable('Bolsas', 'Canicas', [1, 3, 5], [4, 12, 20], 2, [16, 20, 14], 1),
	pTable('Paquetes', 'Chromos', [2, 4, 6], [10, 20, 30], 2, [22, 25, 30], 2),
	pTable('Mesas', 'Sillas', [6, 3, 1], [24, 12, 4], 1, [12, 18, 8], 0),
	pUnitRate('cuadernos', '€', 4, 12, 1, [3, 4, 8], 0),
	pUnitRate('bolígrafos', '€', 3, 6, 5, [2, 10, 8], 1),
	pUnitRate('kilos de manzanas', '€', 2, 5, 4, [2.5, 7, 10], 2),
	pUnitRate('botellas', '€', 5, 10, 3, [6, 2, 8], 0),
	pRule('Si 3 entradas cuestan 15\u00a0€, ¿cuánto cuestan 5 entradas?', 'Entradas', 'Euros', 3, 15, 5, '€', [25, 17, 5], 0),
	pRule('Un coche recorre 120\u00a0km en 2 horas. ¿Cuánto recorre en 3 horas?', 'Horas', 'km', 2, 120, 3, 'km', [60, 180, 121], 1),
	pRule('Con 2 huevos hacemos 6 tortitas. ¿Cuántas tortitas salen con 5 huevos?', 'Huevos', 'Tortitas', 2, 6, 5, '', [9, 3, 15], 2),
	pRule('Si 4 libros cuestan 10\u00a0€, ¿cuánto cuestan 2 libros?', 'Libros', 'Euros', 4, 10, 2, '€', [5, 8, 2.5], 0)
];

/** Unit F13: Proporcionalidad (4 Lessons fading support: explore → guided → independent → paper). */
export function unitF13(_seed = 0): Unit<ProportionalityProblem, ProportionalityDemo> {
	return {
		id: 'f13',
		title: 'Proporcionalidad',
		lessons: [
			{
				id: 'f13-l1',
				title: 'Tablas de proporcionalidad',
				steps: [
					{
						kind: 'explore',
						text: 'Dos cantidades son proporcionales cuando al multiplicar una por 2, la otra también se multiplica por 2.',
						widget: {
							kind: 'table',
							labelA: 'Cajas',
							labelB: 'Lápices',
							rowA: [1, 2, 4],
							rowB: [3, 6, 12],
							missingIndex: 1,
							factorLabel: '×2',
							caption: '1 caja tiene 3 lápices; el doble de cajas (2) tiene el doble (6).'
						}
					},
					{
						kind: 'explore',
						text: 'También funciona al revés: si dividimos la primera fila entre 2, dividimos la segunda entre 2.',
						widget: {
							kind: 'table',
							labelA: 'Mesas',
							labelB: 'Sillas',
							rowA: [6, 3, 1],
							rowB: [24, 12, 4],
							missingIndex: 1,
							factorLabel: ':2',
							caption: 'La mitad de mesas (3) tiene la mitad de sillas (12).'
						}
					},
					{
						kind: 'practice',
						text: 'Si duplicamos las cajas, duplicamos los lápices.',
						problem: pTable('Cajas', 'Lápices', [1, 2, 4], [3, 6, 12], 2, [12, 8, 9], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Fíjate en la relación entre las filas: no sumes, multiplica.',
						problem: pTable('Bolsas', 'Canicas', [1, 3, 5], [4, 12, 20], 2, [16, 20, 14], 1),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Completa el hueco de la tabla sin ayuda.',
						problem: pTable('Paquetes', 'Chromos', [2, 4, 6], [10, 20, 30], 2, [22, 25, 30], 2),
						support: 'independent'
					}
				]
			},
			{
				id: 'f13-l2',
				title: 'Reducción a la unidad',
				steps: [
					{
						kind: 'explore',
						text: 'Para reducir a la unidad, primero dividimos para saber cuánto vale 1, y después multiplicamos.',
						widget: {
							kind: 'bars',
							labelA: 'cuadernos',
							labelB: 'Euros',
							givenQty: 4,
							givenTotal: 12,
							targetQty: 7,
							unit: '€',
							showUnitRate: true,
							caption: '1 cuaderno cuesta 12 : 4 = 3\u00a0€. Entonces 7 cuestan 3 × 7 = 21\u00a0€.'
						}
					},
					{
						kind: 'practice',
						text: 'Primero halla el precio de 1 cuaderno.',
						problem: pUnitRate('cuadernos', '€', 4, 12, 1, [3, 4, 8], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Calcula cuánto cuesta 1 bolígrafo y luego multiplica por 5.',
						problem: pUnitRate('bolígrafos', '€', 3, 6, 5, [2, 10, 8], 1),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'A veces el precio de 1 es un decimal sencillo como 2,5\u00a0€.',
						problem: pUnitRate('kilos de manzanas', '€', 2, 5, 4, [2.5, 7, 10], 2),
						support: 'independent'
					}
				]
			},
			{
				id: 'f13-l3',
				title: 'Regla de tres simple',
				steps: [
					{
						kind: 'explore',
						text: 'La regla de tres nos permite pasar de una pareja conocida a otra desconocida manteniendo la misma proporción.',
						widget: {
							kind: 'bars',
							labelA: 'entradas',
							labelB: 'Euros',
							givenQty: 3,
							givenTotal: 15,
							targetQty: 5,
							unit: '€',
							showUnitRate: true,
							caption: '15 : 3 = 5\u00a0€ por entrada. 5 × 5 = 25\u00a0€.'
						}
					},
					{
						kind: 'practice',
						text: 'Usa la reducción a la unidad para resolverlo.',
						problem: pRule('Si 3 entradas cuestan 15\u00a0€, ¿cuánto cuestan 5 entradas?', 'Entradas', 'Euros', 3, 15, 5, '€', [25, 17, 5], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Calcula cuántos kilómetros hace en 1 hora y luego en 3.',
						problem: pRule('Un coche recorre 120\u00a0km en 2 horas. ¿Cuánto recorre en 3 horas?', 'Horas', 'km', 2, 120, 3, 'km', [60, 180, 121], 1),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: 'Sin ayuda: aplica la regla de tres.',
						problem: pRule('Con 2 huevos hacemos 6 tortitas. ¿Cuántas tortitas salen con 5 huevos?', 'Huevos', 'Tortitas', 2, 6, 5, '', [9, 3, 15], 2),
						support: 'independent'
					}
				]
			},
			{
				id: 'f13-l4',
				title: 'Problemas de proporcionalidad',
				steps: [
					{
						kind: 'explore',
						text: 'Cuando nos dan un problema, podemos dibujar una tabla o usar barras para ver la proporción con claridad.',
						widget: {
							kind: 'table',
							labelA: 'Libros',
							labelB: 'Euros',
							rowA: [4, 2, 1],
							rowB: [10, 5, 2.5],
							missingIndex: 1,
							factorLabel: ':2',
							caption: 'La mitad de libros (2) cuesta la mitad (5\u00a0€).'
						}
					},
					{
						kind: 'practice',
						text: 'Piensa si la cantidad sube o baja.',
						problem: pRule('Si 4 libros cuestan 10\u00a0€, ¿cuánto cuestan 2 libros?', 'Libros', 'Euros', 4, 10, 2, '€', [5, 8, 2.5], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Resuelve este problema por tu cuenta.',
						problem: pUnitRate('botellas', '€', 5, 10, 3, [6, 2, 8], 0),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: 'En tu cuaderno, dibuja la tabla proporcional y resuelve el problema.',
						problem: pRule('En 4 cajas hay 24 galletas. ¿Cuántas galletas hay en 6 cajas?', 'Cajas', 'Galletas', 4, 24, 6, '', [26, 6, 36], 2),
						support: 'paper'
					}
				]
			}
		]
	};
}

export const checkInF13 = (seed = 0): ProportionalityProblem[] =>
	checkInProblems(proportionality, (s) => CHECK_IN_POOL[Math.abs(s) % CHECK_IN_POOL.length], seed, 8);

export const f13 = defineUnit({ activity: proportionality, unit: unitF13, checkIn: checkInF13 });
