import { generateProblem, problems, SOLVE_TEXT, type ProblemsDemo, type ProblemsProblem, type ProblemsStep } from '$lib/activities/problems/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import type { Story, StoryType } from '$lib/math/problems';
import { defineUnit } from './unit';

const explore = (text: string, story: Story, bars = true, reveal = false): ProblemsStep => ({
	kind: 'explore',
	text,
	widget: { story, bars, reveal } satisfies ProblemsDemo
});

const QUESTION_TEXT: Record<Exclude<Support, 'paper'>, string> = {
	guided: 'Lee el problema. ¿Qué pregunta? Busca lo que todavía no sabemos.',
	independent: '¿Qué pregunta el problema?'
};
const MODEL_TEXT: Record<Exclude<Support, 'paper'>, string> = {
	guided: '¿Qué barras cuentan este problema? Piensa dónde va lo que no sabemos.',
	independent: 'Elige las barras del problema.'
};
const LABEL_TEXT: Record<Exclude<Support, 'paper'>, string> = {
	guided: '¿Qué número va en el hueco? Búscalo en el problema.',
	independent: 'Completa el hueco de las barras.'
};
const FIRST_PAPER = 'Resuelve el problema en tu cuaderno: ¿sumamos o restamos? Escribe la respuesta.';

/** Unit S9 · Problemas. Find the question → choose the bar model → fill in its labels → solve and answer in a sentence. */
export function unitS9(seed = Date.now()): Unit<ProblemsProblem, ProblemsDemo> {
	const step = (text: string, support: Support, problem: ProblemsProblem): ProblemsStep => ({ kind: 'practice', text, support, problem });
	const question = (s: number, type: StoryType, support: 'guided' | 'independent') =>
		step(QUESTION_TEXT[support], support, generateProblem(seed + s, 'question', type));
	const model = (s: number, type: StoryType, support: 'guided' | 'independent') => step(MODEL_TEXT[support], support, generateProblem(seed + s, 'model', type));
	const label = (s: number, type: StoryType, support: 'guided' | 'independent') => step(LABEL_TEXT[support], support, generateProblem(seed + s, 'label', type));
	const solve = (s: number, type: StoryType, support: Support, text = SOLVE_TEXT[support]) => step(text, support, generateProblem(seed + s, 'solve', type));

	return {
		id: 's9',
		title: 'Problemas',
		lessons: [
			{
				id: 's9-l1',
				title: 'Leer el problema',
				steps: [
					explore(
						'Un problema cuenta una historia con números y termina con una pregunta. La pregunta es lo que todavía no sabemos.',
						{ type: 'join', ctx: 0, x: 23, y: 14 },
						false
					),
					explore(
						'Las otras frases nos dan los datos: los números que ya sabemos. Aquí sabemos cuántos gorriones hay y cuántos se van.',
						{ type: 'separate', ctx: 0, x: 38, y: 15 },
						false
					),
					question(1, 'join', 'guided'),
					question(2, 'separate', 'guided'),
					question(3, 'part', 'guided'),
					question(4, 'compare', 'independent'),
					question(5, 'more', 'independent'),
					question(6, 'less', 'independent'),
					solve(7, 'join', 'paper', FIRST_PAPER),
					solve(8, 'separate', 'paper', FIRST_PAPER)
				]
			},
			{
				id: 's9-l2',
				title: 'Modelos de barras',
				steps: [
					explore('Juntar: las dos partes van abajo y el total arriba, del mismo largo. El total es lo que no sabemos: lo marcamos con el signo ?', {
						type: 'join',
						ctx: 0,
						x: 23,
						y: 14
					}),
					explore('Quitar: el total va arriba. Abajo van lo que se va y lo que queda. Lo que queda es lo que no sabemos: lo marcamos con el signo ?', {
						type: 'separate',
						ctx: 0,
						x: 38,
						y: 15
					}),
					explore('Parte que falta: sabemos el total y una parte. La otra parte, la que falta, lleva el signo ?', { type: 'part', ctx: 0, x: 57, y: 34 }),
					explore('Comparar: una barra para cada uno, empezando a la vez. El trozo que una tiene de más que la otra es la diferencia.', {
						type: 'compare',
						ctx: 0,
						x: 26,
						y: 13
					}),
					explore('También se compara cuando sabemos cuántas más tiene uno. Carla tiene 12 más que Leo: su barra es la de Leo y 12 más.', {
						type: 'more',
						ctx: 0,
						x: 25,
						y: 12
					}),
					model(10, 'join', 'guided'),
					model(11, 'separate', 'guided'),
					model(12, 'compare', 'guided'),
					model(13, 'part', 'independent'),
					model(14, 'more', 'independent'),
					model(15, 'less', 'independent'),
					solve(16, 'join', 'paper'),
					solve(17, 'compare', 'paper')
				]
			},
			{
				id: 's9-l3',
				title: 'Completar las barras',
				steps: [
					explore('Cada número del problema va en su barra. El ? va donde está lo que no sabemos.', { type: 'part', ctx: 1, x: 45, y: 23 }),
					label(20, 'join', 'guided'),
					label(21, 'part', 'guided'),
					label(22, 'less', 'guided'),
					label(23, 'separate', 'independent'),
					label(24, 'compare', 'independent'),
					label(25, 'more', 'independent'),
					solve(26, 'separate', 'paper'),
					solve(27, 'more', 'paper')
				]
			},
			{
				id: 's9-l4',
				title: 'Resolver y contestar',
				steps: [
					explore('Con las barras se ve la cuenta. Si el ? es la barra larga entera, sumamos. Si el ? es un trozo, restamos.', {
						type: 'separate',
						ctx: 1,
						x: 47,
						y: 25
					}),
					explore('Cuidado: «más» no siempre es sumar. Para saber cuántos más, comparamos y restamos: la diferencia es un trozo.', {
						type: 'compare',
						ctx: 0,
						x: 26,
						y: 13
					}),
					explore(
						'Contestamos con una frase: el número y lo que cuenta. Pablo ha marcado 13 goles más que Sara.',
						{ type: 'compare', ctx: 0, x: 26, y: 13 },
						true,
						true
					),
					solve(30, 'join', 'guided'),
					solve(31, 'compare', 'guided'),
					solve(32, 'less', 'guided'),
					solve(33, 'separate', 'independent'),
					solve(34, 'part', 'independent'),
					solve(35, 'more', 'independent'),
					solve(36, 'compare', 'independent'),
					solve(37, 'part', 'paper'),
					solve(38, 'less', 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: StoryType[] = ['join', 'separate', 'part', 'compare', 'more', 'less', 'compare', 'part'];

/** Fresh problems for the S9 Unit Check-in (UI: Reto): one story of each type, the trap ones twice, answered in a sentence. */
export function checkInS9(seed = Date.now()): ProblemsProblem[] {
	return checkInProblems<ProblemsProblem>(problems, (s, i) => generateProblem(s, 'solve', MIX[i % MIX.length]), seed, CHECK_IN_SIZE);
}

export const s9 = defineUnit({ activity: problems, unit: unitS9, checkIn: checkInS9 });
