import { fractionOf, type FractionOfDemo, type FractionOfStep } from '$lib/activities/fraction-of/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateNonUnit,
	generateUnit,
	generateWord,
	type FractionContext,
	type FractionOfDen,
	type FractionOfProblem,
	type GenerateOpts
} from '$lib/math/fraction-of';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: FractionOfProblem): FractionOfStep => ({
	kind: 'practice',
	text,
	support,
	problem
});
const explore = (text: string, widget?: FractionOfDemo): FractionOfStep => ({ kind: 'explore', text, widget });

const UNIT_TEXT: Record<Support, string> = {
	guided: 'Mira las partes iguales.',
	independent: 'Calcula la fracción.',
	paper: 'Calcula en tu cuaderno.'
};
const NON_UNIT_TEXT: Record<Support, string> = {
	guided: 'Primero divide; luego multiplica.',
	independent: 'Calcula la fracción.',
	paper: 'Resuelve en tu cuaderno.'
};
const WORD_TEXT: Record<Support, string> = {
	guided: 'Lee el problema y mira la barra.',
	independent: 'Lee el problema y calcula.',
	paper: 'Resuelve el problema en tu cuaderno.'
};

/**
 * Unit F4 · Fracción de una cantidad: exact proper fractions of whole numbers (unit first,
 * then non-unit, then Spanish word problems) using Spain's colon `:` division notation.
 */
export function unitF4(seed = Date.now()): Unit<FractionOfProblem, FractionOfDemo> {
	const unit = (s: number, support: Support, opts?: GenerateOpts) => step(UNIT_TEXT[support], support, generateUnit(seed + s, opts));
	const nonUnit = (s: number, support: Support, opts?: GenerateOpts) => step(NON_UNIT_TEXT[support], support, generateNonUnit(seed + s, opts));
	const word = (s: number, support: Support, opts?: GenerateOpts & { context?: FractionContext; kind?: 'unit' | 'non-unit' }) =>
		step(WORD_TEXT[support], support, generateWord(seed + s, opts));

	const EASY_DENS: readonly FractionOfDen[] = [2, 3, 4, 5];
	const NON_UNIT_EASY: readonly FractionOfDen[] = [3, 4, 5];

	return {
		id: 'f4',
		title: 'Fracción de una cantidad',
		lessons: [
			{
				id: 'f4-l1',
				title: 'Una parte de una cantidad',
				steps: [
					explore('Para hallar un cuarto de 20, repartimos 20 en 4 partes iguales: 20 : 4 = 5.', {
						kind: 'bar',
						bar: { num: 1, den: 4, total: 20, showSteps: true }
					}),
					explore('Un quinto de 15 se calcula igual: dividimos 15 entre el denominador (5). 15 : 5 = 3.', {
						kind: 'bar',
						bar: { num: 1, den: 5, total: 15, showSteps: true }
					}),
					unit(1, 'guided', { dens: [2, 4], maxTotal: 24 }),
					unit(2, 'guided', { dens: [3, 5], maxTotal: 30 }),
					unit(3, 'guided', { dens: EASY_DENS, maxTotal: 30 }),
					unit(4, 'independent', { dens: [2, 3, 4, 5], maxTotal: 40 }),
					unit(5, 'independent', { dens: [6, 8, 10], maxTotal: 50 }),
					unit(6, 'independent', { maxTotal: 60 }),
					unit(7, 'paper', { dens: [4, 5, 6, 8], maxTotal: 50 })
				]
			},
			{
				id: 'f4-l2',
				title: 'Varias partes de una cantidad',
				steps: [
					explore('Para tres cuartos de 20: primero divide entre 4 (20 : 4 = 5) y luego multiplica por 3 (5 × 3 = 15).', {
						kind: 'bar',
						bar: { num: 3, den: 4, total: 20, showSteps: true }
					}),
					explore('Divide siempre entre el denominador para hallar 1 parte; después multiplica por el numerador.', {
						kind: 'compare',
						items: [
							{ num: 1, den: 5, total: 20, showSteps: true },
							{ num: 3, den: 5, total: 20, showSteps: true }
						]
					}),
					nonUnit(11, 'guided', { dens: [3, 4], maxTotal: 24 }),
					nonUnit(12, 'guided', { dens: [4, 5], maxTotal: 30 }),
					nonUnit(13, 'guided', { dens: NON_UNIT_EASY, maxTotal: 35 }),
					nonUnit(14, 'independent', { dens: [3, 4, 5], maxTotal: 40 }),
					nonUnit(15, 'independent', { dens: [6, 8, 10], maxTotal: 50 }),
					nonUnit(16, 'independent', { maxTotal: 60 }),
					nonUnit(17, 'paper', { dens: [4, 5, 6, 8], maxTotal: 48 })
				]
			},
			{
				id: 'f4-l3',
				title: 'Problemas con fracciones',
				steps: [
					explore('En un álbum hay 18 cromos. Marta pega dos tercios: 18 : 3 = 6 y 6 × 2 = 12 cromos.', {
						kind: 'bar',
						bar: { num: 2, den: 3, total: 18, context: 'cromo', showSteps: true }
					}),
					explore('Leo tiene 25 euros y gasta tres quintos: 25 : 5 = 5 y 5 × 3 = 15 euros.', {
						kind: 'bar',
						bar: { num: 3, den: 5, total: 25, context: 'euro', showSteps: true }
					}),
					word(21, 'guided', { context: 'cromo', kind: 'unit', dens: EASY_DENS, maxTotal: 24 }),
					word(22, 'guided', { context: 'canica', kind: 'non-unit', dens: NON_UNIT_EASY, maxTotal: 30 }),
					word(23, 'guided', { context: 'galleta', kind: 'non-unit', dens: NON_UNIT_EASY, maxTotal: 30 }),
					word(24, 'independent', { context: 'libro', kind: 'non-unit', dens: [3, 4, 5, 6], maxTotal: 42 }),
					word(25, 'independent', { context: 'euro', kind: 'non-unit', dens: [4, 5, 8, 10], maxTotal: 50 }),
					word(26, 'independent', { context: 'canica', kind: 'unit', dens: [6, 8, 10], maxTotal: 60 }),
					word(27, 'paper', { context: 'cromo', kind: 'non-unit', dens: [4, 5, 6, 8], maxTotal: 48 })
				]
			},
			{
				id: 'f4-l4',
				title: 'Repaso de fracción de una cantidad',
				steps: [
					explore('Dos pasos: divide entre el denominador y multiplica por el numerador. 24 : 6 = 4 y 4 × 2 = 8.', {
						kind: 'bar',
						bar: { num: 2, den: 6, total: 24, showSteps: true }
					}),
					explore('Cuando tomas todas las partes iguales, tienes la unidad completa: cuatro cuartos de 20 son 20.', {
						kind: 'bar',
						bar: { num: 4, den: 4, total: 20, showSteps: true, caption: 'La unidad completa: 20' }
					}),
					nonUnit(31, 'guided', { dens: [4, 5, 6], maxTotal: 36 }),
					word(32, 'guided', { context: 'galleta', kind: 'non-unit', dens: [3, 4, 5, 6], maxTotal: 36 }),
					unit(33, 'independent', { maxTotal: 50 }),
					nonUnit(34, 'independent', { dens: [3, 4, 5, 6, 8], maxTotal: 48 }),
					nonUnit(35, 'independent', { dens: [5, 6, 8, 10], maxTotal: 60 }),
					word(36, 'independent', { context: 'euro', kind: 'non-unit', maxTotal: 50 }),
					nonUnit(37, 'paper', { maxTotal: 60 }),
					word(38, 'paper', { context: 'libro', kind: 'non-unit', maxTotal: 48 })
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => FractionOfProblem)[] = [
	(s) => generateUnit(s, { dens: [2, 3, 4, 5], maxTotal: 40 }),
	(s) => generateUnit(s, { dens: [6, 8, 10], maxTotal: 60 }),
	(s) => generateNonUnit(s, { dens: [3, 4, 5], maxTotal: 40 }),
	(s) => generateNonUnit(s, { dens: [5, 6, 8], maxTotal: 48 }),
	(s) => generateNonUnit(s, { dens: [6, 8, 10], maxTotal: 60 }),
	(s) => generateWord(s, { context: 'cromo', kind: 'non-unit', maxTotal: 48 }),
	(s) => generateWord(s, { context: 'galleta', kind: 'unit', maxTotal: 40 }),
	(s) => generateWord(s, { context: 'euro', kind: 'non-unit', maxTotal: 50 })
];

/** Fresh problems for the F4 Unit Check-in (UI: Reto): 8 mixed problems without repeats. */
export function checkInF4(seed = Date.now()): FractionOfProblem[] {
	return checkInProblems(fractionOf, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const f4 = defineUnit({ activity: fractionOf, unit: unitF4, checkIn: checkInF4 });
