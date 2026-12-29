import { fractions, type FractionDemo, type FractionStep } from '$lib/activities/fractions/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateBuild,
	generatePick,
	generateRead,
	generateTerm,
	generateWrite,
	type FractionDen,
	type FractionProblem,
	type FractionRepr,
	type FractionShape
} from '$lib/math/fractions';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: FractionProblem): FractionStep => ({
	kind: 'practice',
	text,
	support,
	problem
});
const explore = (text: string, widget?: FractionDemo): FractionStep => ({ kind: 'explore', text, widget });

const TERM_TEXT: Record<Support, string> = {
	guided: 'Mira arriba y abajo.',
	independent: 'Elige el número.',
	paper: 'Cópiala en tu cuaderno y señala el término.'
};
const READ_TEXT: Record<Support, string> = {
	guided: 'Lee primero arriba.',
	independent: 'Elige la opción.',
	paper: 'Escríbela con letra en tu cuaderno.'
};
const WRITE_TEXT: Record<Support, string> = {
	guided: 'Toca arriba o abajo.',
	independent: 'Escribe la fracción.',
	paper: 'Dibuja y escribe la fracción en tu cuaderno.'
};
const BUILD_TEXT: Record<Support, string> = {
	guided: 'Toca para pintar.',
	independent: 'Representa la fracción.',
	paper: 'Dibújala en tu cuaderno y márcala aquí.'
};
const PICK_TEXT: Record<Support, string> = {
	guided: 'Busca partes iguales.',
	independent: 'Elige la figura.',
	paper: 'Dibuja la figura correcta en tu cuaderno.'
};

/**
 * Unit F2 · Fracciones: reading, writing and representing proper fractions (denominators 2–10,
 * numerator 1 to denominator), numerator and denominator, circles, rectangles, bars and sets.
 */
export function unitF2(seed = Date.now()): Unit<FractionProblem, FractionDemo> {
	const term = (s: number, support: Support, opts?: { ask?: 'numerador' | 'denominador'; dens?: readonly FractionDen[] }) =>
		step(TERM_TEXT[support], support, generateTerm(seed + s, opts));
	const read = (s: number, support: Support, opts?: { direction?: 'to-words' | 'to-fraction'; dens?: readonly FractionDen[] }) =>
		step(READ_TEXT[support], support, generateRead(seed + s, opts));
	const write = (s: number, support: Support, opts?: { repr?: FractionRepr; dens?: readonly FractionDen[]; allowWhole?: boolean }) =>
		step(WRITE_TEXT[support], support, generateWrite(seed + s, opts));
	const build = (s: number, support: Support, opts?: { repr?: FractionRepr; dens?: readonly FractionDen[]; showWords?: boolean }) =>
		step(BUILD_TEXT[support], support, generateBuild(seed + s, opts));
	const pick = (s: number, support: Support, opts?: { shape?: FractionShape; dens?: readonly FractionDen[]; showWords?: boolean }) =>
		step(PICK_TEXT[support], support, generatePick(seed + s, opts));

	return {
		id: 'f2',
		title: 'Fracciones',
		lessons: [
			{
				id: 'f2-l1',
				title: 'Numerador y denominador',
				steps: [
					explore('Una fracción tiene dos números. Arriba va el numerador (partes pintadas) y abajo el denominador (partes iguales en total).', {
						kind: 'anatomy',
						shape: 'circle',
						num: 3,
						den: 4,
						caption: 'Se lee «tres cuartos»'
					}),
					explore('Si cambian las partes pintadas, cambia el numerador. Si todas las partes tienen el mismo tamaño, el denominador se mantiene.', {
						kind: 'shapes',
						items: [
							{ shape: 'bar', num: 2, den: 5, equal: true, caption: '2 pintadas de 5', showFraction: true, numberPieces: true },
							{ shape: 'bar', num: 3, den: 5, equal: true, caption: '3 pintadas de 5', showFraction: true, numberPieces: true }
						]
					}),
					term(1, 'guided', { ask: 'numerador', dens: [3, 4, 5] }),
					term(2, 'guided', { ask: 'denominador', dens: [4, 5, 6, 7] }),
					write(3, 'guided', { repr: 'circle', dens: [4], allowWhole: false }),
					write(4, 'guided', { repr: 'bar', dens: [5], allowWhole: false }),
					term(5, 'independent', { ask: 'numerador', dens: [6, 7, 8, 9] }),
					term(6, 'independent', { ask: 'denominador', dens: [5, 8, 9, 10] }),
					write(7, 'independent', { repr: 'rectangle', dens: [6], allowWhole: false }),
					write(8, 'independent', { repr: 'circle', dens: [8], allowWhole: false }),
					write(9, 'paper', { repr: 'bar', dens: [10], allowWhole: false })
				]
			},
			{
				id: 'f2-l2',
				title: 'Leer y escribir fracciones',
				steps: [
					explore('Cada denominador tiene su nombre: medios, tercios, cuartos, quintos, sextos, séptimos, octavos, novenos y décimos.', {
						kind: 'table',
						dens: [2, 3, 4, 5, 6, 7, 8, 9, 10]
					}),
					explore('Cuando el numerador es igual al denominador, están pintadas todas las partes: es la unidad completa.', {
						kind: 'shapes',
						items: [
							{ shape: 'rectangle', num: 1, den: 4, equal: true, caption: 'Un cuarto', showFraction: true },
							{ shape: 'rectangle', num: 4, den: 4, equal: true, caption: 'Cuatro cuartos (la unidad)', showFraction: true }
						]
					}),
					read(11, 'guided', { direction: 'to-words', dens: [2, 3, 4, 5] }),
					read(12, 'guided', { direction: 'to-fraction', dens: [4, 5, 6] }),
					write(13, 'guided', { repr: 'bar', dens: [3, 4, 6], allowWhole: true }),
					read(14, 'independent', { direction: 'to-words', dens: [5, 6, 7, 8] }),
					read(15, 'independent', { direction: 'to-fraction', dens: [7, 8, 9, 10] }),
					write(16, 'independent', { repr: 'rectangle', dens: [7, 8, 9], allowWhole: true }),
					read(17, 'independent', { direction: 'to-words', dens: [9, 10] }),
					write(18, 'paper', { repr: 'circle', dens: [6, 8], allowWhole: false })
				]
			},
			{
				id: 'f2-l3',
				title: 'Representar fracciones',
				steps: [
					explore('También podemos usar fracciones con un grupo de objetos: el denominador es el total y el numerador los que marcamos.', {
						kind: 'set',
						item: 'manzana',
						num: 2,
						den: 5,
						caption: '2 marcadas de 5: dos quintos'
					}),
					explore('Recuerda: en una figura, todas las partes tienen que ser iguales. Si un trozo es distinto, no representa la fracción.', {
						kind: 'shapes',
						items: [
							{ shape: 'bar', num: 2, den: 5, equal: true, caption: 'Iguales: dos quintos', showFraction: true, numberPieces: true },
							{ shape: 'bar', num: 2, den: 5, equal: false, caption: 'Desiguales: NO vale' }
						]
					}),
					build(21, 'guided', { repr: 'bar', dens: [4, 5], showWords: false }),
					build(22, 'guided', { repr: 'circle', dens: [3, 4, 5], showWords: true }),
					pick(23, 'guided', { shape: 'circle', dens: [4, 5, 6], showWords: false }),
					write(24, 'guided', { repr: 'set', dens: [5, 6, 7], allowWhole: false }),
					build(25, 'independent', { repr: 'set', dens: [5, 6, 8], showWords: false }),
					build(26, 'independent', { repr: 'rectangle', dens: [6, 8, 9, 10], showWords: true }),
					pick(27, 'independent', { shape: 'bar', dens: [5, 6, 7, 8], showWords: true }),
					write(28, 'independent', { repr: 'set', dens: [6, 8, 9, 10], allowWhole: false }),
					build(29, 'paper', { repr: 'rectangle', dens: [6, 8, 10], showWords: false })
				]
			},
			{
				id: 'f2-l4',
				title: 'Repaso de fracciones',
				steps: [
					explore('Mira las tres formas de representar una fracción: círculo, barra o grupo de objetos. Siempre partes iguales.', {
						kind: 'shapes',
						items: [
							{ shape: 'circle', num: 2, den: 3, equal: true, caption: 'Dos tercios', showFraction: true },
							{ shape: 'bar', num: 4, den: 6, equal: true, caption: 'Cuatro sextos', showFraction: true },
							{ shape: 'rectangle', num: 3, den: 8, equal: true, caption: 'Tres octavos', showFraction: true }
						]
					}),
					term(31, 'guided', { dens: [3, 4, 5, 6, 7, 8, 9, 10] }),
					pick(32, 'guided', { dens: [3, 4, 5, 6, 7, 8] }),
					build(33, 'guided', { repr: 'bar', dens: [5, 6, 7, 8, 9, 10] }),
					read(34, 'independent', { direction: 'to-words' }),
					read(35, 'independent', { direction: 'to-fraction' }),
					write(36, 'independent', { repr: 'set', dens: [4, 5, 6, 7, 8, 9, 10] }),
					write(37, 'independent', { repr: 'circle', dens: [3, 4, 5, 6, 7, 8, 9, 10] }),
					build(38, 'independent', { repr: 'set', dens: [4, 5, 6, 7, 8, 9, 10] }),
					write(39, 'paper', { dens: [4, 5, 6, 7, 8, 9, 10] })
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => FractionProblem)[] = [
	(s) => generateTerm(s),
	(s) => generateRead(s, { direction: 'to-words' }),
	(s) => generateRead(s, { direction: 'to-fraction' }),
	(s) => generateWrite(s, { repr: 'circle' }),
	(s) => generateWrite(s, { repr: 'rectangle' }),
	(s) => generateWrite(s, { repr: 'set' }),
	(s) => generateBuild(s, { repr: 'bar' }),
	(s) => generatePick(s)
];

/** Fresh problems for the F2 Unit Check-in (UI: Reto): all 5 types and all 4 representations without repeats. */
export function checkInF2(seed = Date.now()): FractionProblem[] {
	return checkInProblems(fractions, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const f2 = defineUnit({ activity: fractions, unit: unitF2, checkIn: checkInF2 });
