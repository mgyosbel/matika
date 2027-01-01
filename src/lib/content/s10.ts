import { generateTwoStepProblem, problems, type TwoStepDemo, type TwoStepProblem, type TwoStepStep } from '$lib/activities/problems/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import type { TwoStep, TwoStepType } from '$lib/math/two-step';
import { defineUnit } from './unit';

const explore = (text: string, two: TwoStep, bars = true, reveal = false): TwoStepStep => ({
	kind: 'explore',
	text,
	widget: { two, bars, reveal } satisfies TwoStepDemo
});

const HIDDEN_TEXT: Record<Exclude<Support, 'paper'>, string> = {
	guided: 'Para contestar, antes hay que saber otra cosa. ¿Qué hay que averiguar primero?',
	independent: '¿Qué hay que averiguar primero?'
};
const STEPS_TEXT: Record<Exclude<Support, 'paper'>, string> = {
	guided: 'Mira las barras. Toca un hueco y escribe: primero el paso 1, luego el paso 2.',
	independent: 'Toca un hueco y escribe: primero el paso 1, luego el paso 2.'
};
const WHOLE_TEXT: Record<Exclude<Support, 'paper'>, string> = {
	guided: 'Mira las barras: haz los dos pasos y escribe la respuesta.',
	independent: 'Piensa los dos pasos y escribe la respuesta.'
};
const FIRST_PAPER = 'Escribe en tu cuaderno la pregunta escondida del problema. Luego elígela aquí.';
const PAPER = 'Dibuja en tu cuaderno las barras de los dos pasos, con el signo ? en lo que no sabes. Resuelve y escribe la respuesta.';

/** Unit S10 · Problemas de dos pasos. Find the hidden question → solve step 1 then step 2 → whole problems, which come only after the steps are taught. */
export function unitS10(seed = Date.now()): Unit<TwoStepProblem, TwoStepDemo> {
	const step = (text: string, support: Support, problem: TwoStepProblem): TwoStepStep => ({ kind: 'practice', text, support, problem });
	const hidden = (s: number, type: TwoStepType, support: 'guided' | 'independent') =>
		step(HIDDEN_TEXT[support], support, generateTwoStepProblem(seed + s, 'hidden', type));
	const steps = (s: number, type: TwoStepType, support: 'guided' | 'independent') =>
		step(STEPS_TEXT[support], support, generateTwoStepProblem(seed + s, 'steps', type));
	const whole = (s: number, type: TwoStepType, support: Support, text = support === 'paper' ? PAPER : WHOLE_TEXT[support]) =>
		step(text, support, generateTwoStepProblem(seed + s, 'whole', type));

	return {
		id: 's10',
		title: 'Problemas de dos pasos',
		lessons: [
			{
				id: 's10-l1',
				title: 'La pregunta escondida',
				steps: [
					explore(
						'Algunos problemas no se resuelven con una sola cuenta. Antes de contestar la pregunta hay que averiguar otra cosa: es la pregunta escondida.',
						{ type: 'join-separate', a: 23, b: 14, c: 8 },
						false
					),
					explore(
						'Aquí la pregunta escondida es: ¿cuántos cromos tiene Lucía después del regalo? Sin saberlo, no podemos saber cuántos tiene al final.',
						{ type: 'join-separate', a: 23, b: 14, c: 8 },
						false
					),
					hidden(1, 'join-separate', 'guided'),
					hidden(2, 'separate-join', 'guided'),
					hidden(3, 'join-compare', 'guided'),
					hidden(4, 'separate-separate', 'independent'),
					hidden(5, 'less-separate', 'independent'),
					hidden(6, 'more-join', 'independent'),
					hidden(7, 'separate-compare', 'independent'),
					step(FIRST_PAPER, 'paper', generateTwoStepProblem(seed + 8, 'hidden', 'join-separate')),
					step(FIRST_PAPER, 'paper', generateTwoStepProblem(seed + 9, 'hidden', 'separate-join'))
				]
			},
			{
				id: 's10-l2',
				title: 'Paso a paso',
				steps: [
					explore('Cada paso tiene sus barras. Paso 1: juntamos 23 y 14. El total es lo que no sabemos todavía: el signo ?', {
						type: 'join-separate',
						a: 23,
						b: 14,
						c: 8
					}),
					explore(
						'Paso 2: el resultado del paso 1, 37, pasa a las segundas barras. Le quitamos 8 y nos quedan 29.',
						{ type: 'join-separate', a: 23, b: 14, c: 8 },
						true,
						true
					),
					explore('Cuidado: «menos» no siempre es restar. Rocío hace 6 pulseras menos que Mario, así que Mario hace 6 más que Rocío: sumamos.', {
						type: 'less-separate',
						a: 25,
						b: 6,
						c: 12
					}),
					steps(10, 'join-separate', 'guided'),
					steps(11, 'separate-join', 'guided'),
					steps(12, 'less-separate', 'guided'),
					steps(13, 'separate-separate', 'independent'),
					steps(14, 'join-compare', 'independent'),
					steps(15, 'more-join', 'independent'),
					whole(16, 'separate-compare', 'paper'),
					whole(17, 'join-separate', 'paper')
				]
			},
			{
				id: 's10-l3',
				title: 'Resolver y contestar',
				steps: [
					explore(
						'Ahora una sola respuesta, la del final. El paso 1 lo hacemos de cabeza o en el cuaderno. Contestamos con una frase.',
						{ type: 'separate-compare', a: 52, b: 17, c: 21 },
						true,
						true
					),
					whole(20, 'separate-join', 'guided'),
					whole(21, 'join-compare', 'guided'),
					whole(22, 'less-separate', 'guided'),
					whole(23, 'separate-separate', 'independent'),
					whole(24, 'more-join', 'independent'),
					whole(25, 'separate-compare', 'independent'),
					whole(26, 'less-separate', 'independent'),
					whole(27, 'join-separate', 'paper'),
					whole(28, 'join-compare', 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: TwoStepType[] = [
	'join-separate',
	'separate-join',
	'separate-separate',
	'join-compare',
	'separate-compare',
	'less-separate',
	'more-join',
	'less-separate'
];

/** Fresh problems for the S10 Unit Check-in (UI: Reto): one story of each type, the «menos» trap twice. */
export function checkInS10(seed = Date.now()): TwoStepProblem[] {
	return checkInProblems<TwoStepProblem>(problems, (s, i) => generateTwoStepProblem(s, 'whole', MIX[i % MIX.length]), seed, CHECK_IN_SIZE);
}

export const s10 = defineUnit({ activity: problems, unit: unitS10, checkIn: checkInS10 });
