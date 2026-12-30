import { decimalAddSub, type DecimalAddSubDemo } from '$lib/activities/decimal-add-sub/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Unit } from '$lib/engine/types';
import type { DecimalAddSubOp, DecimalAddSubProblem } from '$lib/math/decimal-add-sub';
import { defineUnit } from './unit';

const pCalc = (op: DecimalAddSubOp, a100: number, b100: number, choices: number[], correct: number, showGrid?: boolean): DecimalAddSubProblem => ({
	op,
	a100,
	b100,
	choices,
	correct,
	showGrid
});

const pWord = (op: DecimalAddSubOp, a100: number, b100: number, context: string, unit: string, choices: number[], correct: number): DecimalAddSubProblem => ({
	op,
	a100,
	b100,
	context,
	unit,
	choices,
	correct
});

const CHECK_IN_POOL: DecimalAddSubProblem[] = [
	pCalc('+', 140, 25, [165, 39, 155], 0),
	pCalc('+', 230, 145, [375, 168, 365], 0),
	pCalc('+', 175, 65, [240, 230, 140], 0),
	pCalc('+', 380, 155, [535, 435, 525], 0),
	pCalc('−', 280, 130, [150, 160, 410], 0),
	pCalc('−', 350, 125, [225, 235, 475], 0),
	pCalc('−', 400, 165, [235, 245, 335], 0),
	pCalc('−', 520, 285, [235, 245, 335], 0),
	pWord('+', 125, 240, 'Un lápiz cuesta 1,25\u00a0€ y un cuaderno 2,4\u00a0€. ¿Cuánto cuestan juntos?', '€', [365, 149, 355], 0),
	pWord('−', 500, 175, 'Tienes 5\u00a0€ y pagas un bocadillo de 1,75\u00a0€. ¿Cuánto te sobra?', '€', [325, 335, 425], 0),
	pWord('+', 160, 85, 'Una cuerda mide 1,6\u00a0m y otra 0,85\u00a0m. ¿Cuánto miden unidas?', 'm', [245, 101, 235], 0),
	pWord('−', 250, 75, 'Una botella tiene 2,5\u00a0L de agua y bebes 0,75\u00a0L. ¿Cuánto queda?', 'L', [175, 185, 325], 0)
];

/** Unit F10: Sumar y restar decimales (4 Lessons fading support: explore → guided → independent → paper). */
export function unitF10(_seed = 0): Unit<DecimalAddSubProblem, DecimalAddSubDemo> {
	return {
		id: 'f10',
		title: 'Sumar y restar decimales',
		lessons: [
			{
				id: 'f10-l1',
				title: 'Alinear la coma',
				steps: [
					{
						kind: 'explore',
						text: 'Para sumar o restar decimales, lo primero es alinear siempre la coma debajo de la coma.',
						widget: { kind: 'column', op: '+', a100: 140, b100: 25, padZero: true, showResult: false, caption: '1,40 + 0,25' }
					},
					{
						kind: 'explore',
						text: 'Si un número no tiene centésimas, rellenamos con un 0 al final. Así es mucho más fácil no equivocarse.',
						widget: { kind: 'column', op: '+', a100: 140, b100: 25, padZero: true, showResult: true, caption: '1,40 + 0,25 = 1,65' }
					},
					{
						kind: 'practice',
						text: 'Observa el 0 que hemos añadido y calcula.',
						problem: pCalc('+', 130, 45, [175, 58, 165], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Alinea bien las comas antes de sumar.',
						problem: pCalc('+', 250, 125, [375, 150, 365], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Ahora sin la tabla de columnas.',
						problem: pCalc('+', 310, 48, [358, 79, 348], 0),
						support: 'independent'
					}
				]
			},
			{
				id: 'f10-l2',
				title: 'Sumar decimales',
				steps: [
					{
						kind: 'explore',
						text: 'Sumamos de derecha a izquierda. Si las centésimas o las décimas suman 10 o más, nos llevamos 1 a la columna de la izquierda.',
						widget: { kind: 'column', op: '+', a100: 175, b100: 65, padZero: false, showResult: true, caption: '1,75 + 0,65 = 2,40' }
					},
					{
						kind: 'practice',
						text: 'Suma primero las centésimas, luego las décimas y por último las unidades.',
						problem: pCalc('+', 145, 138, [283, 273, 183], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Recuerda llevarte 1 al cruzar la coma.',
						problem: pCalc('+', 260, 175, [435, 335, 425], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Calcula sin ayuda.',
						problem: pCalc('+', 385, 145, [530, 520, 430], 0),
						support: 'independent'
					}
				]
			},
			{
				id: 'f10-l3',
				title: 'Restar decimales',
				steps: [
					{
						kind: 'explore',
						text: 'Para restar decimales, alineamos la coma y rellenamos con ceros si hace falta. Pedimos prestado igual que en las restas normales.',
						widget: { kind: 'column', op: '−', a100: 300, b100: 145, padZero: true, showResult: true, caption: '3,00 − 1,45 = 1,55' }
					},
					{
						kind: 'practice',
						text: 'Resta columna por columna.',
						problem: pCalc('−', 285, 132, [153, 163, 417], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Rellena el 0 en las centésimas y pide prestado si hace falta.',
						problem: pCalc('−', 450, 175, [275, 285, 375], 0, true),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Resta con ceros sin ayuda.',
						problem: pCalc('−', 500, 235, [265, 275, 365], 0),
						support: 'independent'
					}
				]
			},
			{
				id: 'f10-l4',
				title: 'Problemas con decimales',
				steps: [
					{
						kind: 'explore',
						text: 'Con el dinero (€), la longitud (m), la capacidad (L) o el peso (kg) usamos siempre la coma decimal.',
						widget: { kind: 'column', op: '+', a100: 125, b100: 240, padZero: true, showResult: true, caption: '1,25\u00a0€ + 2,40\u00a0€ = 3,65\u00a0€' }
					},
					{
						kind: 'practice',
						text: 'Lee con atención y elige la respuesta correcta.',
						problem: pWord('+', 125, 240, 'Un lápiz cuesta 1,25\u00a0€ y un cuaderno 2,4\u00a0€. ¿Cuánto cuestan juntos?', '€', [365, 149, 355], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Resuelve el problema de la vuelta.',
						problem: pWord('−', 500, 175, 'Tienes 5\u00a0€ y pagas un bocadillo de 1,75\u00a0€. ¿Cuánto te sobra?', '€', [325, 335, 425], 0),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: 'Anota la operación en tu cuaderno alineando las comas antes de responder.',
						problem: pWord('+', 160, 85, 'Una cuerda mide 1,6\u00a0m y otra 0,85\u00a0m. ¿Cuánto miden unidas?', 'm', [245, 101, 235], 0),
						support: 'paper'
					},
					{
						kind: 'practice',
						text: 'Último problema en tu cuaderno.',
						problem: pWord('−', 250, 75, 'Una botella tiene 2,5\u00a0L de agua y bebes 0,75\u00a0L. ¿Cuánto queda?', 'L', [175, 185, 325], 0),
						support: 'paper'
					}
				]
			}
		]
	};
}

export const checkInF10 = (seed = 0): DecimalAddSubProblem[] =>
	checkInProblems(decimalAddSub, (s) => CHECK_IN_POOL[Math.abs(s) % CHECK_IN_POOL.length], seed, 8);

export const f10 = defineUnit({ activity: decimalAddSub, unit: unitF10, checkIn: checkInF10 });
