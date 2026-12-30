import { probability, type ProbabilityDemo, type ProbabilityStep } from '$lib/activities/probability/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateCompare, generateFraction, generateWord, type ProbabilityProblem } from '$lib/math/probability';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: ProbabilityProblem): ProbabilityStep => ({
	kind: 'practice',
	text,
	support,
	problem
});

const explore = (text: string, widget?: ProbabilityDemo): ProbabilityStep => ({
	kind: 'explore',
	text,
	widget
});

/** Unit E5 · Más o menos probable: compare likelihoods, simple probability as a fraction, and word problems. */
export function unitE5(seed = Date.now()): Unit<ProbabilityProblem, ProbabilityDemo> {
	return {
		id: 'e5',
		title: 'Más o menos probable',
		lessons: [
			{
				id: 'e5-l1',
				title: 'Comparar probabilidades',
				steps: [
					explore('En esta ruleta hay 4 sectores rojos y 2 azules. Es más probable que salga rojo.', {
						source: { kind: 'spinner', counts: { roja: 4, azul: 2, verde: 0, amarilla: 0 } }
					}),
					explore('En esta bolsa hay 3 canicas verdes y 3 amarillas. Es igual de probable sacar verde o amarilla.', {
						source: { kind: 'bag', counts: { roja: 0, azul: 0, verde: 3, amarilla: 3 } }
					}),
					step('Mira cuántos sectores hay de cada color.', 'guided', generateCompare(seed + 1, 'spinner', false)),
					step('Cuenta las canicas de cada color.', 'guided', generateCompare(seed + 2, 'bag', true)),
					step('¿Qué es más probable?', 'independent', generateCompare(seed + 3, 'spinner', false)),
					step('¿Qué es más probable?', 'independent', generateCompare(seed + 4, 'bag', false)),
					step('Cópialo y responde en tu cuaderno.', 'paper', generateCompare(seed + 5, 'spinner', true))
				]
			},
			{
				id: 'e5-l2',
				title: 'Probabilidad como fracción',
				steps: [
					explore('La probabilidad es una fracción: casos favorables arriba y total de casos abajo. Aquí hay 2 rojas de 6: 2/6.', {
						source: { kind: 'bag', counts: { roja: 2, azul: 4, verde: 0, amarilla: 0 } }
					}),
					explore('En un dado de 6 caras, hay 3 números pares (2, 4 y 6). La probabilidad de sacar par es 3/6.', {
						source: { kind: 'die', sides: 6, target: 'par' }
					}),
					step('Arriba los favorables, abajo el total.', 'guided', generateFraction(seed + 10, 'bag')),
					step('Cuenta los sectores favorables y el total.', 'guided', generateFraction(seed + 11, 'spinner')),
					step('Elige la fracción correcta.', 'independent', generateFraction(seed + 12, 'die')),
					step('Elige la fracción correcta.', 'independent', generateFraction(seed + 13, 'bag')),
					step('Escríbelo en tu cuaderno como fracción.', 'paper', generateFraction(seed + 14, 'spinner'))
				]
			},
			{
				id: 'e5-l3',
				title: 'Problemas de probabilidad',
				steps: [
					explore('Lee el problema, cuenta los casos favorables y el total, y elige la respuesta correcta.', {
						source: { kind: 'spinner', counts: { roja: 3, azul: 2, verde: 1, amarilla: 0 } }
					}),
					step('Compara las cantidades del problema.', 'guided', generateWord(seed + 20, 'compare')),
					step('Escribe favorables partido por total.', 'guided', generateWord(seed + 21, 'fraction')),
					step('Resuelve el problema.', 'independent', generateWord(seed + 22, 'compare')),
					step('Resuelve el problema.', 'independent', generateWord(seed + 23, 'fraction')),
					step('Resuelve en tu cuaderno.', 'paper', generateWord(seed + 24, 'fraction'))
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => ProbabilityProblem)[] = [
	(s) => generateCompare(s, 'spinner', false),
	(s) => generateCompare(s, 'bag', true),
	(s) => generateFraction(s, 'bag'),
	(s) => generateFraction(s, 'spinner'),
	(s) => generateFraction(s, 'die'),
	(s) => generateWord(s, 'compare'),
	(s) => generateWord(s, 'fraction'),
	(s) => generateCompare(s, 'bag', false)
];

/** Fresh problems for the E5 Unit Check-in (UI: Reto). */
export function checkInE5(seed = Date.now()): ProbabilityProblem[] {
	return checkInProblems(probability, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const e5 = defineUnit({ activity: probability, unit: unitE5, checkIn: checkInE5 });
