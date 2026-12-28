import { formatNumber as f, generateSubtraction, type SubtractionTemplate } from '$lib/math/subtraction';
import { subtraction, type SubtractionDemo, type SubtractionStep } from '$lib/activities/subtraction/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import type { SubtractionProblem } from '$lib/math/subtraction';
import { defineUnit } from './unit';

const TEXT: Record<Support, string> = {
	guided: 'Hazlo tú, paso a paso. Mira cada columna, empezando por las unidades.',
	independent: 'Resta tú solo. Tacha y apunta arriba si lo necesitas.',
	paper: 'Copia la resta en tu cuaderno, en columna, y resuélvela allí. Luego escribe el resultado.'
};

const practice = (template: SubtractionTemplate, seed: number, support: Support, place?: number): SubtractionStep => ({
	kind: 'practice',
	text: TEXT[support],
	support,
	problem: generateSubtraction(template, seed, place)
});

const story = (text: string, minuend: number, subtrahend: number, support: Support): SubtractionStep => ({
	kind: 'practice',
	text,
	support,
	problem: { minuend, subtrahend }
});

/** Unit S7a · Varias llevadas. Each Lesson fades support: blocks → demo → guided → independent → paper. */
export function unitS7a(seed = Date.now()): Unit<SubtractionProblem, SubtractionDemo> {
	return {
		id: 's7a',
		title: 'Varias llevadas',
		lessons: [
			{
				id: 's7a-l1',
				title: 'Con centenas',
				steps: [
					{
						kind: 'explore',
						text: 'Ahora hay centenas, en verde. Tenemos 452: 4 centenas, 5 decenas y 2 unidades. Quitamos 127.',
						widget: { type: 'blocks', minuend: 452, subtrahend: 127 }
					},
					{
						kind: 'explore',
						text: 'Tenemos 427 y quitamos 152. Esta vez faltan decenas: rompe una centena en 10 decenas.',
						widget: { type: 'blocks', minuend: 427, subtrahend: 152 }
					},
					{
						kind: 'explore',
						text: 'En el cuaderno: faltan unidades, así que tachamos las decenas y escribimos arriba cuántas quedan.',
						widget: { type: 'column-demo', minuend: 452, subtrahend: 127 }
					},
					{
						kind: 'explore',
						text: 'Y si faltan decenas, tachamos las centenas. Se tacha siempre la cifra de la izquierda.',
						widget: { type: 'column-demo', minuend: 427, subtrahend: 152 }
					},
					story('Ahora tú. ¿Hay bastantes unidades? Si no, tacha el 6.', 362, 145, 'guided'),
					practice('one-regrouping', seed + 1, 'guided', 1),
					practice('one-regrouping', seed + 2, 'guided'),
					practice('one-regrouping', seed + 3, 'independent'),
					story('Un libro tiene 254 páginas y ya has leído 128. ¿Cuántas te quedan?', 254, 128, 'independent'),
					practice('one-regrouping', seed + 4, 'independent'),
					practice('one-regrouping', seed + 5, 'paper'),
					practice('one-regrouping', seed + 6, 'paper')
				]
			},
			{
				id: 's7a-l2',
				title: 'Dos llevadas',
				steps: [
					{
						kind: 'explore',
						text: 'Tenemos 432 y quitamos 178. Faltan unidades y, después, también faltan decenas.',
						widget: { type: 'blocks', minuend: 432, subtrahend: 178 }
					},
					{
						kind: 'explore',
						text: 'En el cuaderno: el 3 de las decenas se queda en 2. Luego rompemos una centena: ese 2 recibe diez y vale 12, pero arriba solo escribimos el 2.',
						widget: { type: 'column-demo', minuend: 432, subtrahend: 178 }
					},
					{
						kind: 'explore',
						text: 'Otra: 543 − 267. Primero las unidades, luego las decenas.',
						widget: { type: 'column-demo', minuend: 543, subtrahend: 267 }
					},
					story('Ahora tú, paso a paso. Tacha cada cifra que rompas y escribe encima solo una cifra: la que queda. Si luego esa cifra recibe diez, no hace falta escribirlo.', 643, 275, 'guided'),
					practice('two-regroupings', seed + 11, 'guided'),
					practice('two-regroupings', seed + 12, 'guided'),
					story('Un álbum tiene 432 cromos y ya tienes 178. ¿Cuántos te faltan?', 432, 178, 'independent'),
					practice('two-regroupings', seed + 13, 'independent'),
					practice('two-regroupings', seed + 14, 'independent'),
					practice('one-regrouping', seed + 15, 'independent'),
					practice('two-regroupings', seed + 16, 'paper'),
					practice('two-regroupings', seed + 17, 'paper')
				]
			},
			{
				id: 's7a-l3',
				title: 'Cuatro cifras',
				steps: [
					{
						kind: 'explore',
						text: `Con millares se hace igual, columna a columna. Mira ${f(6452)} − ${f(2718)}.`,
						widget: { type: 'column-demo', minuend: 6452, subtrahend: 2718 }
					},
					{
						kind: 'explore',
						text: `Ahora ${f(5324)} − ${f(1186)}: dos llevadas seguidas.`,
						widget: { type: 'column-demo', minuend: 5324, subtrahend: 1186 }
					},
					story('Ahora tú, paso a paso. ¡Aquí hay que romper en tres columnas!', 4231, 1452, 'guided'),
					practice('four-digits', seed + 21, 'guided'),
					practice('four-digits', seed + 22, 'guided'),
					story(
						`En la biblioteca del cole hay ${f(3452)} libros y se prestan ${f(1278)}. ¿Cuántos quedan en las estanterías?`,
						3452,
						1278,
						'independent'
					),
					practice('four-digits', seed + 23, 'independent'),
					practice('four-digits', seed + 24, 'independent'),
					practice('four-digits', seed + 25, 'paper'),
					practice('four-digits', seed + 26, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const CHECK_IN_TEMPLATES: SubtractionTemplate[] = ['one-regrouping', 'two-regroupings', 'four-digits'];

/** Fresh problems for the S7a Unit Check-in (UI: Reto): answer only, cycling through the three S7a templates. */
export function checkInS7a(seed = Date.now()): SubtractionProblem[] {
	return checkInProblems(
		subtraction,
		(s) => generateSubtraction(CHECK_IN_TEMPLATES[(((s - seed) % 3) + 3) % 3], s),
		seed,
		CHECK_IN_SIZE
	);
}

export const s7a = defineUnit({ activity: subtraction, unit: unitS7a, checkIn: checkInS7a, tracked: true });
