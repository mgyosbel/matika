import { decimalMulDiv, type DecimalMulDivDemo } from '$lib/activities/decimal-mul-div/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Unit } from '$lib/engine/types';
import type { DecimalMulDivKind, DecimalMulDivOp, DecimalMulDivProblem } from '$lib/math/decimal-mul-div';
import { defineUnit } from './unit';

const pCalc = (
	kind: DecimalMulDivKind,
	op: DecimalMulDivOp,
	a100: number,
	b100: number,
	choices: number[],
	correct: number,
	showHelper?: boolean
): DecimalMulDivProblem => ({
	kind,
	op,
	a100,
	b100,
	choices,
	correct,
	showHelper
});

const pWord = (
	kind: DecimalMulDivKind,
	op: DecimalMulDivOp,
	a100: number,
	b100: number,
	context: string,
	unit: string,
	choices: number[],
	correct: number
): DecimalMulDivProblem => ({
	kind,
	op,
	a100,
	b100,
	context,
	unit,
	choices,
	correct
});

const CHECK_IN_POOL: DecimalMulDivProblem[] = [
	pCalc('power10', '×', 240, 1000, [2400, 24, 24000], 0),
	pCalc('power10', '×', 35, 10000, [350, 3500, 35000], 1),
	pCalc('power10', ':', 4800, 1000, [48000, 48, 480], 2),
	pCalc('power10', ':', 7500, 10000, [75, 750, 7], 0),
	pCalc('mul', '×', 240, 300, [72, 720, 7200], 1),
	pCalc('mul', '×', 150, 40, [600, 6, 60], 2),
	pCalc('div-whole', ':', 720, 300, [240, 24, 2400], 0),
	pCalc('div-whole', ':', 500, 200, [25, 250, 2500], 1),
	pCalc('div-dec', ':', 600, 50, [300, 120, 1200], 2),
	pCalc('div-dec', ':', 400, 25, [1600, 100, 160], 0),
	pWord('mul', '×', 120, 400, 'Cada cuaderno cuesta 1,20\u00a0€. ¿Cuánto cuestan 4 cuadernos?', '€', [480, 48, 4800], 0),
	pWord('div-dec', ':', 300, 50, 'Tienes 3\u00a0l de zumo y llenas vasos de 0,5\u00a0l. ¿Cuántos vasos llenas?', '', [150, 600, 60], 1)
];

/** Unit F11: Multiplicar y dividir decimales (4 Lessons fading support: explore → guided → independent → paper). */
export function unitF11(_seed = 0): Unit<DecimalMulDivProblem, DecimalMulDivDemo> {
	return {
		id: 'f11',
		title: 'Multiplicar y dividir decimales',
		lessons: [
			{
				id: 'f11-l1',
				title: 'Por 10, 100 y 1000',
				steps: [
					{
						kind: 'explore',
						text: 'Al multiplicar por 10, 100 o 1000, la coma se mueve hacia la derecha tantos lugares como ceros tenga el número.',
						widget: { kind: 'power10', op: '×', a100: 245, b100: 1000, caption: '2,45 × 10 = 24,5' }
					},
					{
						kind: 'explore',
						text: 'Al dividir entre 10, 100 o 1000, la coma se mueve hacia la izquierda tantos lugares como ceros tenga el número.',
						widget: { kind: 'power10', op: ':', a100: 4800, b100: 10000, caption: '48 : 100 = 0,48' }
					},
					{
						kind: 'practice',
						text: 'Mueve la coma un lugar a la derecha.',
						problem: pCalc('power10', '×', 340, 1000, [3400, 34, 34000], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Ahora mueve la coma dos lugares a la derecha.',
						problem: pCalc('power10', '×', 12, 10000, [1200, 120, 12000], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Divide entre 10 sin ayuda.',
						problem: pCalc('power10', ':', 5600, 1000, [560, 56, 56000], 0),
						support: 'independent'
					}
				]
			},
			{
				id: 'f11-l2',
				title: 'Multiplicar decimales',
				steps: [
					{
						kind: 'explore',
						text: 'Para multiplicar un decimal por un entero, multiplicamos sin coma y luego dejamos el mismo número de cifras decimales.',
						widget: { kind: 'mul', op: '×', a100: 240, b100: 300, caption: '2,4 × 3 = 7,2' }
					},
					{
						kind: 'explore',
						text: 'Con dos decimales, sumamos las cifras decimales de los dos factores.',
						widget: { kind: 'mul', op: '×', a100: 150, b100: 40, caption: '1,5 × 0,4 = 0,6' }
					},
					{
						kind: 'practice',
						text: 'Multiplica 24 × 3 y coloca la coma.',
						problem: pCalc('mul', '×', 240, 300, [720, 7200, 72], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Calcula el producto de dos decimales.',
						problem: pCalc('mul', '×', 150, 40, [60, 600, 6], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Ahora sin ayuda.',
						problem: pCalc('mul', '×', 250, 60, [150, 1500, 15], 0),
						support: 'independent'
					}
				]
			},
			{
				id: 'f11-l3',
				title: 'Dividir entre un entero',
				steps: [
					{
						kind: 'explore',
						text: 'Al dividir un número decimal entre un entero, escribimos la coma en el cociente justo al llegar a las décimas.',
						widget: { kind: 'div-whole', op: ':', a100: 720, b100: 300, caption: '7,2 : 3 = 2,4' }
					},
					{
						kind: 'explore',
						text: 'Si sobra resto, podemos añadir una coma y un cero para continuar dividiendo de forma exacta.',
						widget: { kind: 'div-whole', op: ':', a100: 500, b100: 200, caption: '5 : 2 = 2,5' }
					},
					{
						kind: 'practice',
						text: 'Divide y coloca la coma en el cociente.',
						problem: pCalc('div-whole', ':', 720, 300, [240, 24, 2400], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Calcula el cociente decimal exacto.',
						problem: pCalc('div-whole', ':', 500, 200, [250, 25, 2500], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Divide en tu cuaderno y elige la respuesta correcta.',
						problem: pCalc('div-whole', ':', 960, 400, [240, 24, 2400], 0),
						support: 'paper'
					}
				]
			},
			{
				id: 'f11-l4',
				title: 'Dividir entre décimas y cuartos',
				steps: [
					{
						kind: 'explore',
						text: 'Para dividir entre 0,5 o 0,2, multiplicamos los dos números por 10. Así el divisor es un entero y el resultado no cambia.',
						widget: { kind: 'div-dec', op: ':', a100: 600, b100: 50, caption: '6 : 0,5 = 60 : 5 = 12' }
					},
					{
						kind: 'explore',
						text: 'Para dividir entre 0,25, multiplicamos los dos números por 100.',
						widget: { kind: 'div-dec', op: ':', a100: 400, b100: 25, caption: '4 : 0,25 = 400 : 25 = 16' }
					},
					{
						kind: 'practice',
						text: 'Usa el truco de multiplicar por 10.',
						problem: pCalc('div-dec', ':', 600, 50, [1200, 300, 120], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Multiplica dividendo y divisor por 10.',
						problem: pCalc('div-dec', ':', 300, 20, [1500, 60, 150], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Resuelve en tu cuaderno multiplicando los dos números por 100.',
						problem: pCalc('div-dec', ':', 400, 25, [1600, 100, 160], 0),
						support: 'paper'
					}
				]
			}
		]
	};
}

export const checkInF11 = (seed = 0): DecimalMulDivProblem[] =>
	checkInProblems(decimalMulDiv, (s) => CHECK_IN_POOL[Math.abs(s) % CHECK_IN_POOL.length], seed, 8);

export const f11 = defineUnit({ activity: decimalMulDiv, unit: unitF11, checkIn: checkInF11 });
