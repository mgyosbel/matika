import { compareFractionsActivity, type CompareFractionDemo, type CompareFractionStep } from '$lib/activities/compare-fractions/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Dir } from '$lib/math/compare';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateCompareFraction,
	generateOrderFraction,
	generatePickFraction,
	type CompareFractionProblem,
	type CompareRule,
	type OrderRule,
	type PickAsk
} from '$lib/math/compare-fractions';
import type { FractionDen } from '$lib/math/fractions';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: CompareFractionProblem): CompareFractionStep => ({
	kind: 'practice',
	text,
	support,
	problem
});
const explore = (text: string, widget?: CompareFractionDemo): CompareFractionStep => ({ kind: 'explore', text, widget });

const PICK_TEXT: Record<Support, string> = {
	guided: 'Compara las barras.',
	independent: 'Elige la fracción.',
	paper: 'Dibújalas en tu cuaderno y elige.'
};
const COMPARE_TEXT: Record<Support, string> = {
	guided: 'Elige el signo.',
	independent: 'Compara las fracciones.',
	paper: 'Copia y escribe el signo en tu cuaderno.'
};
const ORDER_TEXT: Record<Support, string> = {
	guided: 'Tócalas en orden.',
	independent: 'Ordénalas tocándolas.',
	paper: 'Ordénalas en tu cuaderno y tócalas.'
};

/**
 * Unit F3 · Comparar fracciones: comparing pairs with `<`, `=`, `>` and ordering 3 fractions
 * with the same denominator or the same numerator.
 */
export function unitF3(seed = Date.now()): Unit<CompareFractionProblem, CompareFractionDemo> {
	const pick = (s: number, support: Support, opts?: { rule?: OrderRule; ask?: PickAsk; dens?: readonly FractionDen[]; maxNum?: number }) =>
		step(PICK_TEXT[support], support, generatePickFraction(seed + s, opts));
	const cmp = (s: number, support: Support, opts?: { rule?: CompareRule; dens?: readonly FractionDen[]; maxNum?: number; allowWholeEqual?: boolean }) =>
		step(COMPARE_TEXT[support], support, generateCompareFraction(seed + s, opts));
	const ord = (s: number, support: Support, opts?: { rule?: OrderRule; dir?: Dir; dens?: readonly FractionDen[]; maxNum?: number }) =>
		step(ORDER_TEXT[support], support, generateOrderFraction(seed + s, opts));

	return {
		id: 'f3',
		title: 'Comparar fracciones',
		lessons: [
			{
				id: 'f3-l1',
				title: 'Igual denominador',
				steps: [
					explore('Mismo denominador: las partes son iguales. Es mayor la que tiene más pintadas.', {
						kind: 'rule',
						rule: 'same-den',
						a: { num: 3, den: 8 },
						b: { num: 5, den: 8 },
						caption: '3 partes son menos que 5 partes'
					}),
					explore('Si se pintan todas las partes, se llena la barra entera: es la unidad completa.', {
						kind: 'rule',
						rule: 'whole',
						a: { num: 3, den: 3 },
						b: { num: 5, den: 5 },
						caption: 'Las dos valen 1 unidad completa'
					}),
					pick(1, 'guided', { rule: 'same-den', ask: 'bigger', dens: [4, 5, 6] }),
					pick(2, 'guided', { rule: 'same-den', ask: 'smaller', dens: [5, 6, 8] }),
					cmp(3, 'guided', { rule: 'same-den', dens: [4, 6, 8] }),
					cmp(4, 'guided', { rule: 'equal', allowWholeEqual: false, dens: [4, 5, 6] }),
					pick(5, 'independent', { rule: 'same-den', dens: [6, 7, 8, 9] }),
					cmp(6, 'independent', { rule: 'same-den', dens: [5, 7, 8, 9] }),
					cmp(7, 'independent', { rule: 'same-den', dens: [6, 8, 9, 10] }),
					cmp(8, 'paper', { rule: 'same-den', dens: [8, 10] })
				]
			},
			{
				id: 'f3-l2',
				title: 'Igual numerador',
				steps: [
					explore('Mismo numerador: cuantas más partes iguales, más pequeño es cada trozo.', {
						kind: 'rule',
						rule: 'same-num',
						a: { num: 1, den: 4 },
						b: { num: 1, den: 6 },
						caption: 'Un cuarto es mayor que un sexto'
					}),
					explore('Con numerador mayor que 1 pasa igual: menos trozos significa trozos más grandes.', {
						kind: 'rule',
						rule: 'same-num',
						a: { num: 2, den: 3 },
						b: { num: 2, den: 5 },
						caption: 'Dos tercios es mayor que dos quintos'
					}),
					pick(11, 'guided', { rule: 'same-num', ask: 'bigger', maxNum: 1, dens: [2, 3, 4, 5, 6] }),
					pick(12, 'guided', { rule: 'same-num', ask: 'smaller', maxNum: 2, dens: [3, 4, 5, 6, 8] }),
					cmp(13, 'guided', { rule: 'same-num', maxNum: 1, dens: [2, 3, 4, 6, 8] }),
					cmp(14, 'guided', { rule: 'same-num', maxNum: 3, dens: [3, 4, 5, 6, 8] }),
					pick(15, 'independent', { rule: 'same-num', maxNum: 3, dens: [3, 4, 5, 6, 8, 10] }),
					cmp(16, 'independent', { rule: 'same-num', maxNum: 1, dens: [3, 4, 5, 7, 8, 9, 10] }),
					cmp(17, 'independent', { rule: 'same-num', maxNum: 4, dens: [4, 5, 6, 7, 8, 9, 10] }),
					cmp(18, 'paper', { rule: 'same-num', maxNum: 3, dens: [3, 4, 5, 6, 8] })
				]
			},
			{
				id: 'f3-l3',
				title: 'Signos e igualdad',
				steps: [
					explore('La abertura del signo mira siempre hacia la fracción mayor.', {
						kind: 'rule',
						rule: 'signs',
						a: { num: 2, den: 5 },
						b: { num: 4, den: 5 },
						caption: '2 quintos < 4 quintos'
					}),
					explore('Si las dos barras ocupan exactamente lo mismo, usamos el signo igual.', {
						kind: 'bars',
						items: [
							{ num: 4, den: 4 },
							{ num: 6, den: 6 }
						],
						compareSign: true,
						caption: 'Cuatro cuartos y seis sextos son la unidad'
					}),
					cmp(21, 'guided', { rule: 'same-den', dens: [4, 5, 6, 8] }),
					cmp(22, 'guided', { rule: 'same-num', maxNum: 3, dens: [3, 4, 5, 6, 8] }),
					cmp(23, 'guided', { rule: 'equal', allowWholeEqual: true, dens: [3, 4, 5, 6] }),
					cmp(24, 'independent', { rule: 'same-den', dens: [5, 6, 7, 8, 9, 10] }),
					cmp(25, 'independent', { rule: 'same-num', maxNum: 4, dens: [4, 5, 6, 7, 8, 9, 10] }),
					cmp(26, 'independent', { rule: 'equal', allowWholeEqual: true, dens: [2, 3, 4, 5, 6, 8, 10] }),
					cmp(27, 'independent', { rule: 'same-num', maxNum: 3, dens: [3, 5, 6, 7, 8, 9] }),
					cmp(28, 'paper', { rule: 'same-num', maxNum: 3, dens: [3, 4, 6, 8, 10] })
				]
			},
			{
				id: 'f3-l4',
				title: 'Ordenar fracciones',
				steps: [
					explore('Mismo denominador: ordenamos mirando cuántas partes están pintadas.', {
						kind: 'bars',
						items: [
							{ num: 2, den: 8 },
							{ num: 7, den: 8 },
							{ num: 4, den: 8 }
						],
						orderDir: 'up',
						caption: 'De menor a mayor'
					}),
					explore('Mismo numerador: cuanto mayor es el denominador, más pequeña es la fracción.', {
						kind: 'bars',
						items: [
							{ num: 1, den: 2 },
							{ num: 1, den: 6 },
							{ num: 1, den: 4 }
						],
						orderDir: 'up',
						caption: 'De menor a mayor'
					}),
					ord(31, 'guided', { rule: 'same-den', dir: 'up', dens: [5, 6, 8] }),
					ord(32, 'guided', { rule: 'same-num', dir: 'up', maxNum: 2, dens: [2, 3, 4, 5, 6, 8] }),
					ord(33, 'guided', { rule: 'same-num', dir: 'down', maxNum: 2, dens: [2, 3, 4, 5, 6, 8] }),
					ord(34, 'independent', { rule: 'same-den', dir: 'down', dens: [5, 6, 7, 8, 9, 10] }),
					ord(35, 'independent', { rule: 'same-num', dir: 'up', maxNum: 3, dens: [3, 4, 5, 6, 7, 8, 9, 10] }),
					ord(36, 'independent', { rule: 'same-den', dir: 'up', dens: [6, 7, 8, 9, 10] }),
					ord(37, 'independent', { rule: 'same-num', dir: 'down', maxNum: 3, dens: [3, 4, 5, 6, 7, 8, 9, 10] }),
					ord(38, 'paper', { rule: 'same-num', dir: 'up', maxNum: 2, dens: [2, 3, 4, 5, 6, 8] })
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => CompareFractionProblem)[] = [
	(s) => generatePickFraction(s, { rule: 'same-den' }),
	(s) => generatePickFraction(s, { rule: 'same-num' }),
	(s) => generateCompareFraction(s, { rule: 'same-den' }),
	(s) => generateCompareFraction(s, { rule: 'same-num', maxNum: 1 }),
	(s) => generateCompareFraction(s, { rule: 'same-num', maxNum: 4 }),
	(s) => generateCompareFraction(s, { rule: 'equal' }),
	(s) => generateOrderFraction(s, { rule: 'same-den' }),
	(s) => generateOrderFraction(s, { rule: 'same-num' })
];

/** Fresh problems for the F3 Unit Check-in (UI: Reto): all types and rules without repeats. */
export function checkInF3(seed = Date.now()): CompareFractionProblem[] {
	return checkInProblems(compareFractionsActivity, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const f3 = defineUnit({ activity: compareFractionsActivity, unit: unitF3, checkIn: checkInF3 });
