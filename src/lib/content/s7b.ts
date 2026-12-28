import { formatNumber as f, generateZeroSubtraction, type ZeroTemplate } from '$lib/math/subtraction';
import { subtraction, type SubtractionDemo, type SubtractionStep } from '$lib/activities/subtraction/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import type { SubtractionProblem } from '$lib/math/subtraction';
import { defineUnit } from './unit';

const TEXT: Record<Support, string> = {
	guided: 'Hazlo tú, paso a paso. Si a la izquierda hay un 0, sigue hasta una cifra que no sea 0.',
	independent: 'Resta tú solo. Tacha y apunta arriba si lo necesitas.',
	paper: 'Copia la resta en tu cuaderno, en columna, y resuélvela allí. Luego escribe el resultado.'
};

const practice = (template: ZeroTemplate, seed: number, support: Support): SubtractionStep => ({
	kind: 'practice',
	text: TEXT[support],
	support,
	problem: generateZeroSubtraction(template, seed)
});

const story = (text: string, minuend: number, subtrahend: number, support: Support): SubtractionStep => ({
	kind: 'practice',
	text,
	support,
	problem: { minuend, subtrahend }
});

/** Unit S7b · Llevar con ceros: Chained regrouping across one zero, then two. */
export function unitS7b(seed = Date.now()): Unit<SubtractionProblem, SubtractionDemo> {
	return {
		id: 's7b',
		title: 'Llevar con ceros',
		lessons: [
			{
				id: 's7b-l1',
				title: 'Un cero',
				steps: [
					{
						kind: 'explore',
						text: 'Tenemos 403: 4 centenas, 0 decenas y 3 unidades. Quitamos 158. Faltan unidades, pero no hay decenas: rompe una centena en 10 decenas y luego una decena en 10 unidades.',
						widget: { type: 'blocks', minuend: 403, subtrahend: 158 }
					},
					{
						kind: 'explore',
						text: 'En el cuaderno: el 0 no tiene nada que prestar. Tachamos el 4, que se queda en 3. Luego tachamos el 0: recibe diez y presta uno, así que arriba escribimos 9.',
						widget: { type: 'column-demo', minuend: 403, subtrahend: 158 }
					},
					{
						kind: 'explore',
						text: 'Otra: 602 − 275. El 6 se queda en 5 y el 0 en 9.',
						widget: { type: 'column-demo', minuend: 602, subtrahend: 275 }
					},
					story('Ahora tú, paso a paso. Tacha el 4 y el 0, y escribe encima una sola cifra en cada uno.', 403, 158, 'guided'),
					practice('one-zero', seed + 1, 'guided'),
					practice('one-zero', seed + 2, 'guided'),
					story('En una caja hay 305 lápices y se reparten 127. ¿Cuántos quedan?', 305, 127, 'independent'),
					practice('one-zero', seed + 3, 'independent'),
					practice('one-zero', seed + 4, 'independent'),
					practice('one-zero', seed + 5, 'paper'),
					practice('one-zero', seed + 6, 'paper')
				]
			},
			{
				id: 's7b-l2',
				title: 'Dos ceros',
				steps: [
					{
						kind: 'explore',
						text: `Ahora ${f(1000)} − 267. Hay dos ceros seguidos: rompemos el millar, luego una centena y luego una decena. Cada 0 se queda en 9.`,
						widget: { type: 'column-demo', minuend: 1000, subtrahend: 267 }
					},
					{
						kind: 'explore',
						text: `Otra: ${f(5004)} − ${f(1386)}. El 5 se queda en 4 y los dos ceros en 9.`,
						widget: { type: 'column-demo', minuend: 5004, subtrahend: 1386 }
					},
					story('Ahora tú, paso a paso. Tacha hasta llegar a una cifra que no sea 0.', 5004, 1386, 'guided'),
					practice('two-zeros', seed + 11, 'guided'),
					practice('two-zeros', seed + 12, 'guided'),
					story(`Una hucha tiene ${f(1000)} céntimos y gastas 267. ¿Cuántos te quedan?`, 1000, 267, 'independent'),
					practice('two-zeros', seed + 13, 'independent'),
					practice('two-zeros', seed + 14, 'independent'),
					practice('two-zeros', seed + 15, 'independent'),
					practice('two-zeros', seed + 16, 'paper'),
					practice('two-zeros', seed + 17, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

/** Fresh problems for the S7b Reto: half across one zero, half across two. */
export function checkInS7b(seed = Date.now()): SubtractionProblem[] {
	return checkInProblems(
		subtraction,
		(s) => generateZeroSubtraction(s % 2 ? 'two-zeros' : 'one-zero', s),
		seed,
		CHECK_IN_SIZE
	);
}

export const s7b = defineUnit({ activity: subtraction, unit: unitS7b, checkIn: checkInS7b, tracked: true });
