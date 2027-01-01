import { powersOfTen, type PowersDemo, type PowersStep } from '$lib/activities/powers-of-ten/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { formatNumber } from '$lib/math/format';
import { generateDivide, generateMultiple, generateShift, generateStory, generateTimes, type Op, type PowersProblem } from '$lib/math/powers-of-ten';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: PowersProblem): PowersStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: PowersDemo): PowersStep => ({ kind: 'explore', text, widget });
const chart = (n: number, k: number, op: Op): PowersDemo => ({ type: 'chart', n, k, op });

const TIMES_TEXT: Record<Support, string> = {
	guided: 'Mueve cada cifra a la izquierda, un lugar por cada cero. ¿Cuánto es?',
	independent: 'Piensa cuántos lugares se mueven las cifras. ¿Cuánto es?',
	paper: 'Dibuja una tabla de valores en tu cuaderno, escribe el número y mueve sus cifras. ¿Cuánto es?'
};
const DIVIDE_TEXT: Record<Support, string> = {
	guided: 'Mueve cada cifra a la derecha, un lugar por cada cero. ¿Cuánto es?',
	independent: 'Piensa cuántos lugares se mueven las cifras. ¿Cuánto es?',
	paper: 'Dibuja una tabla de valores en tu cuaderno, escribe el número y mueve sus cifras. ¿Cuánto es?'
};
const SHIFT_TEXT: Record<Support, string> = {
	guided: 'Mira la tabla de valores. ¿Hacia dónde y cuántos lugares se mueven las cifras?',
	independent: 'Elige cómo se mueven las cifras.',
	paper: 'Elige cómo se mueven las cifras.'
};
const MULTIPLE_TEXT: Record<Support, string> = {
	guided: 'Primero la tabla de multiplicar; luego mueve las cifras. ¿Cuánto es?',
	independent: 'Piensa en decenas, centenas o unidades de millar. ¿Cuánto es?',
	paper: 'Resuélvela de cabeza y escribe en tu cuaderno cómo lo has pensado.'
};
const STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema. ¿Hay que multiplicar o dividir? Piensa en cómo se mueven las cifras.',
	independent: 'Lee el problema y resuélvelo.',
	paper: 'Escribe la operación del problema en tu cuaderno y resuélvela.'
};

/** Unit X11 · Por 10, 100 y 1000. × 10^k → : 10^k (whole numbers only) → whole tens and hundreds → problems. */
export function unitX11(seed = Date.now()): Unit<PowersProblem, PowersDemo> {
	const times = (s: number, k: number, support: Support, big = false) => step(TIMES_TEXT[support], support, generateTimes(seed + s, k, big));
	const divide = (s: number, k: number, support: Support, big = false) => step(DIVIDE_TEXT[support], support, generateDivide(seed + s, k, big));
	const shift = (s: number, op: Op, support: Support) => step(SHIFT_TEXT[support], support, generateShift(seed + s, op));
	const multiple = (s: number, k: number, support: Support) => step(MULTIPLE_TEXT[support], support, generateMultiple(seed + s, k));
	const story = (s: number, i: number, support: Support) => step(STORY_TEXT[support], support, generateStory(seed + s, i));

	return {
		id: 'x11',
		title: 'Por 10, 100 y 1000',
		lessons: [
			{
				id: 'x11-l1',
				title: 'Por 10, 100 y 1000',
				steps: [
					explore(
						'En la tabla de valores, cada lugar vale 10 veces más que el de su derecha. 34 × 10: el 3 pasa de las decenas a las centenas, y el 4, de las unidades a las decenas. Cada cifra se mueve 1 lugar a la izquierda. Las unidades se quedan vacías: escribimos un 0. ¡Son 340!',
						chart(34, 1, 'times')
					),
					explore(
						'34 × 100: cada cifra se mueve 2 lugares a la izquierda. Las decenas y las unidades se quedan vacías: escribimos 2 ceros. ¡Son 3400!',
						chart(34, 2, 'times')
					),
					explore(
						`34 × 1000: 3 lugares a la izquierda. ¡Son ${formatNumber(34000)}! Por eso parece que «añadimos ceros»: en realidad, las cifras se mueven y los huecos se llenan con ceros.`,
						chart(34, 3, 'times')
					),
					shift(1, 'times', 'guided'),
					times(2, 1, 'guided'),
					times(3, 2, 'guided'),
					times(4, 3, 'guided'),
					shift(5, 'times', 'independent'),
					times(6, 2, 'independent', true),
					times(7, 1, 'independent'),
					times(8, 3, 'independent', true),
					times(9, 2, 'paper'),
					times(10, 3, 'paper', true)
				]
			},
			{
				id: 'x11-l2',
				title: 'Entre 10, 100 y 1000',
				steps: [
					explore(
						'Al dividir entre 10, cada cifra se mueve 1 lugar a la derecha. 340 : 10: el 3 pasa de las centenas a las decenas, y el 4, de las decenas a las unidades. El 0 de las unidades se va. ¡Son 34!',
						chart(340, 1, 'divide')
					),
					explore(
						'3400 : 100: 2 lugares a la derecha. ¡Son 34! De momento solo dividimos así números que acaban en ceros suficientes. Si no, alguna cifra saldría de las unidades: eso son los decimales, que veremos más adelante.',
						chart(3400, 2, 'divide')
					),
					explore(
						`Cuidado con el espacio: en ${formatNumber(45000)}, el espacio pequeño no es un cero, solo separa las unidades de millar de las centenas. ${formatNumber(45000)} : 1000: 3 lugares a la derecha. ¡Son 45!`,
						chart(45000, 3, 'divide')
					),
					shift(20, 'divide', 'guided'),
					divide(21, 1, 'guided'),
					divide(22, 2, 'guided'),
					divide(23, 3, 'guided', true),
					shift(24, 'divide', 'independent'),
					divide(25, 2, 'independent', true),
					divide(26, 3, 'independent'),
					divide(27, 1, 'independent', true),
					divide(28, 2, 'paper'),
					divide(29, 3, 'paper', true)
				]
			},
			{
				id: 'x11-l3',
				title: 'Por decenas, centenas y unidades de millar',
				steps: [
					explore('3 × 40: 40 son 4 decenas. 3 × 4 = 12, así que son 12 decenas: el 12 se mueve 1 lugar a la izquierda. ¡Son 120!', chart(12, 1, 'times')),
					explore(
						'6 × 300: 300 son 3 centenas. 6 × 3 = 18, así que son 18 centenas: el 18 se mueve 2 lugares a la izquierda. ¡Son 1800!',
						chart(18, 2, 'times')
					),
					multiple(30, 1, 'guided'),
					multiple(31, 2, 'guided'),
					multiple(32, 3, 'guided'),
					multiple(33, 2, 'independent'),
					multiple(34, 3, 'independent'),
					multiple(35, 1, 'independent'),
					multiple(36, 2, 'independent'),
					multiple(37, 2, 'paper'),
					multiple(38, 3, 'paper')
				]
			},
			{
				id: 'x11-l4',
				title: 'Problemas',
				steps: [
					explore(
						'Un billete de 10\u00a0€ vale lo mismo que 10 monedas de 1\u00a0€, y uno de 100\u00a0€, lo mismo que 10 billetes de 10\u00a0€. Con las medidas pasa igual: 1 m = 100 cm. Si se repite 10, 100 o 1000 veces lo mismo, multiplicamos. Si repartimos en 10, 100 o 1000 partes iguales, dividimos.'
					),
					story(50, 2, 'guided'),
					story(51, 0, 'guided'),
					story(58, 5, 'guided'),
					story(52, 1, 'independent'),
					story(53, 3, 'independent'),
					story(54, 4, 'independent'),
					story(55, 0, 'independent'),
					story(59, 6, 'independent'),
					story(56, 3, 'paper'),
					story(57, 1, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => PowersProblem)[] = [
	(s) => generateTimes(s, 1 + (s % 3)),
	(s) => generateDivide(s, 1 + (s % 3)),
	(s) => generateTimes(s, 2 + (s % 2), true),
	(s) => generateDivide(s, 2 + (s % 2), true),
	(s) => generateMultiple(s, 1 + (s % 3)),
	(s) => generateShift(s),
	(s) => generateMultiple(s, 2),
	(s) => generateStory(s)
];

/** Fresh problems for the X11 Unit Check-in (UI: Reto): × and : by 10, 100 and 1000, whole tens and hundreds, a shift and a story. */
export function checkInX11(seed = Date.now()): PowersProblem[] {
	return checkInProblems(powersOfTen, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x11 = defineUnit({ activity: powersOfTen, unit: unitX11, checkIn: checkInX11 });
