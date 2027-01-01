import { estimateAsk, round, type RoundDemo, type RoundStep } from '$lib/activities/round/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateEstimate, generateRound, type RoundProblem } from '$lib/math/rounding';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: RoundProblem): RoundStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: RoundDemo): RoundStep => ({ kind: 'explore', text, widget });

const TEN = 'Redondea a la decena más cercana.';
const TEN_LINE = 'Mira la recta: ¿a qué decena está más cerca?';
const HUNDRED = 'Redondea a la centena más cercana. Mira la cifra de las decenas.';
const HUNDRED_LINE = 'Mira la recta: ¿a qué centena está más cerca?';
const EST_10 = estimateAsk(10);
const EST_100 = estimateAsk(100);
const GUIDED_10 = `${EST_10} Aquí ya te los redondeo yo.`;
const GUIDED_100 = `${EST_100} Aquí ya te los redondeo yo.`;
const PAPER_10 = `Escribe la operación en tu cuaderno. ${EST_10}`;
const PAPER_100 = `Escribe la operación en tu cuaderno. ${EST_100}`;

/** Unit N6 · Redondear y estimar. Round to the nearest ten and hundred on the number line, then estimate sums and differences. */
export function unitN6(seed = Date.now()): Unit<RoundProblem, RoundDemo> {
	return {
		id: 'n6',
		title: 'Redondear y estimar',
		lessons: [
			{
				id: 'n6-l1',
				title: 'Redondear a la decena',
				steps: [
					explore('El 347 está entre el 340 y el 350. Está más cerca del 350: redondeado a la decena, es 350.', { type: 'line', n: 347, to: 10 }),
					explore('El 342 está más cerca del 340. Mira las unidades: si son menos de 5, bajamos a la decena de antes.', { type: 'line', n: 342, to: 10 }),
					explore('El 345 está justo en medio. En el cole, cuando está justo en medio, redondeamos hacia arriba: al 350.', { type: 'line', n: 345, to: 10 }),
					step(TEN_LINE, 'guided', { type: 'round', n: 68, to: 10 }),
					step(TEN_LINE, 'guided', generateRound(seed + 1, 10)),
					step(TEN_LINE, 'guided', generateRound(seed + 2, 10, 'half')),
					step(TEN, 'independent', generateRound(seed + 3, 10)),
					step(TEN, 'independent', generateRound(seed + 4, 10)),
					step(TEN, 'independent', generateRound(seed + 5, 10, 'half')),
					step(TEN, 'independent', generateRound(seed + 6, 10)),
					step('Escribe el número en tu cuaderno y redondéalo a la decena.', 'paper', generateRound(seed + 7, 10))
				]
			},
			{
				id: 'n6-l2',
				title: 'Redondear a la centena',
				steps: [
					explore('El 372 está entre el 300 y el 400. Está más cerca del 400: redondeado a la centena, es 400.', { type: 'line', n: 372, to: 100 }),
					explore('Para la centena miramos las decenas. El 349 tiene 4 decenas, menos de 5: se redondea al 300, aunque tenga 9 unidades.', {
						type: 'line',
						n: 349,
						to: 100
					}),
					explore('El 350 está justo en medio. Como con las decenas, cuando está justo en medio, redondeamos hacia arriba: al 400.', {
						type: 'line',
						n: 350,
						to: 100
					}),
					step(HUNDRED_LINE, 'guided', { type: 'round', n: 628, to: 100 }),
					step(HUNDRED_LINE, 'guided', generateRound(seed + 10, 100, 'trap')),
					step(HUNDRED_LINE, 'guided', generateRound(seed + 11, 100, 'half')),
					step(HUNDRED, 'independent', generateRound(seed + 12, 100)),
					step(HUNDRED, 'independent', generateRound(seed + 13, 100, 'trap')),
					step(HUNDRED, 'independent', generateRound(seed + 14, 100, 'half')),
					step(HUNDRED, 'independent', generateRound(seed + 15, 100, 'trap')),
					step('Escribe el número en tu cuaderno y redondéalo a la centena.', 'paper', generateRound(seed + 16, 100))
				]
			},
			{
				id: 'n6-l3',
				title: 'Estimar con decenas',
				steps: [
					explore('Estimar es calcular más o menos. Redondeamos cada número a la decena y sumamos: 38 + 51 es más o menos 90.', {
						type: 'estimate',
						a: 38,
						b: 51,
						op: '+',
						to: 10
					}),
					explore('Con la resta, igual: 72 − 29 es más o menos 70 − 30 = 40. El signo ≈ se lee «más o menos».', {
						type: 'estimate',
						a: 72,
						b: 29,
						op: '-',
						to: 10
					}),
					step(GUIDED_10, 'guided', { type: 'estimate', a: 47, b: 32, op: '+', to: 10 }),
					step(GUIDED_10, 'guided', generateEstimate(seed + 20, '-', 10)),
					step(GUIDED_10, 'guided', generateEstimate(seed + 21, '+', 10)),
					step(EST_10, 'independent', generateEstimate(seed + 22, '+', 10)),
					step(EST_10, 'independent', generateEstimate(seed + 23, '-', 10)),
					step(EST_10, 'independent', generateEstimate(seed + 24, '+', 10)),
					step(EST_10, 'independent', generateEstimate(seed + 25, '-', 10)),
					step(PAPER_10, 'paper', generateEstimate(seed + 26, '+', 10))
				]
			},
			{
				id: 'n6-l4',
				title: 'Estimar con centenas',
				steps: [
					explore('Con números grandes redondeamos a la centena: 312 + 489 es más o menos 300 + 500 = 800.', {
						type: 'estimate',
						a: 312,
						b: 489,
						op: '+',
						to: 100
					}),
					explore('Estimar sirve para comprobar: si te sale 731 − 284 = 147, algo falla, porque más o menos da 400.', {
						type: 'estimate',
						a: 731,
						b: 284,
						op: '-',
						to: 100
					}),
					step(GUIDED_100, 'guided', { type: 'estimate', a: 418, b: 273, op: '+', to: 100 }),
					step(GUIDED_100, 'guided', generateEstimate(seed + 30, '-', 100)),
					step(GUIDED_100, 'guided', generateEstimate(seed + 31, '+', 100)),
					step(EST_100, 'independent', generateEstimate(seed + 32, '-', 100)),
					step(EST_100, 'independent', generateEstimate(seed + 33, '+', 100)),
					step(EST_100, 'independent', generateEstimate(seed + 34, '-', 100)),
					step(EST_100, 'independent', generateEstimate(seed + 35, '+', 100)),
					step(PAPER_100, 'paper', generateEstimate(seed + 36, '-', 100))
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => RoundProblem)[] = [
	(s) => generateRound(s, 10),
	(s) => generateRound(s, 100, 'trap'),
	(s) => generateEstimate(s, '+', 10),
	(s) => generateRound(s, s % 2 ? 10 : 100, 'half'),
	(s) => generateEstimate(s, '-', 100),
	(s) => generateRound(s, 100),
	(s) => generateEstimate(s, '-', 10),
	(s) => generateEstimate(s, '+', 100)
];

/** Fresh problems for the N6 Unit Check-in (UI: Reto): rounding to tens and hundreds, and estimating. */
export function checkInN6(seed = Date.now()): RoundProblem[] {
	return checkInProblems(round, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const n6 = defineUnit({ activity: round, unit: unitN6, checkIn: checkInN6 });
