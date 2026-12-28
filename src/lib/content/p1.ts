import { pattern, type PatternDemo, type PatternStep } from '$lib/activities/pattern/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	CORES,
	generateNumberMissing,
	generateNumberNext,
	generateRule,
	generateShapeCount,
	generateShapeMissing,
	generateShapeNext,
	STEPS,
	TILES,
	type Core,
	type PatternProblem,
	type SeriesStep,
	type TileMode
} from '$lib/math/patterns';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: PatternProblem): PatternStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: PatternDemo): PatternStep => ({ kind: 'explore', text, widget });

const NEXT_TEXT: Record<Support, string> = {
	guided: 'Los trozos que se repiten están separados. Dilos en voz alta.',
	independent: 'Busca el trozo que se repite.',
	paper: 'Busca el trozo que se repite.'
};
const next = (seed: number, support: Support, core: Core, mode: TileMode) => step(NEXT_TEXT[support], support, generateShapeNext(seed, core, mode));

const MISSING_TEXT: Record<Support, string> = {
	guided: 'Los trozos que se repiten están separados. Dilos en voz alta.',
	independent: 'Busca el trozo que se repite.',
	paper: 'Busca el trozo que se repite.'
};
const missing = (seed: number, support: Support, core: Core, mode: TileMode) =>
	step(MISSING_TEXT[support], support, generateShapeMissing(seed, core, mode));

const draw = (seed: number, core: Core, mode: TileMode) => {
	const p = generateShapeCount(seed, core, mode);
	return step(`Dibuja en tu cuaderno ${p.length} figuras, repitiendo este trozo una y otra vez. Luego cuenta.`, 'paper', p);
};

const NUMBER_TEXT: Record<Support, string> = {
	guided: 'Mira los saltos.',
	independent: '¿Qué número va después?',
	paper: 'Copia la serie en tu cuaderno y sigue escribiéndola.'
};
const number = (seed: number, support: Support, s: SeriesStep, ahead = 1) => step(NUMBER_TEXT[support], support, generateNumberNext(seed, s, ahead));

const GAP_TEXT: Record<Support, string> = {
	guided: 'Mira los saltos. ¿Qué número falta?',
	independent: '¿Qué número falta?',
	paper: '¿Qué número falta?'
};
const gap = (seed: number, support: Support, s: SeriesStep) => step(GAP_TEXT[support], support, generateNumberMissing(seed, s));

const RULE_TEXT: Record<Support, string> = {
	guided: 'Mira cuánto cambia del primer número al segundo. ¿Sube o baja?',
	independent: '¿Sube o baja? ¿Cuánto?',
	paper: '¿Sube o baja? ¿Cuánto?'
};
const rule = (seed: number, support: Support, s: SeriesStep) => step(RULE_TEXT[support], support, generateRule(seed, s));

const [CIRCLE, , SQUARE] = TILES.shape;
const [RED, BLUE] = TILES.colour;

/** Unit P1 · Series y patrones. Repeating series of shapes and colours first, then number series. */
export function unitP1(seed = Date.now()): Unit<PatternProblem, PatternDemo> {
	return {
		id: 'p1',
		title: 'Series y patrones',
		lessons: [
			{
				id: 'p1-l1',
				title: 'Series de figuras',
				steps: [
					explore('Esto es una serie: un trozo que se repite una y otra vez. Toca «Otra figura» y di en voz alta cada figura.', {
						type: 'grow-shapes',
						core: [CIRCLE, SQUARE],
						total: 6
					}),
					explore('Las series también pueden ser de colores. Aquí se repite: rojo, azul, azul.', { type: 'grow-shapes', core: [RED, BLUE, BLUE], total: 9 }),
					next(seed + 1, 'guided', 'AB', 'shape'),
					next(seed + 2, 'guided', 'AB', 'colour'),
					next(seed + 3, 'guided', 'ABB', 'shape'),
					next(seed + 4, 'independent', 'AB', 'colour'),
					next(seed + 5, 'independent', 'ABB', 'colour'),
					next(seed + 6, 'independent', 'AAB', 'shape'),
					next(seed + 7, 'independent', 'ABC', 'shape'),
					next(seed + 8, 'independent', 'ABC', 'colour'),
					draw(seed + 9, 'ABB', 'shape')
				]
			},
			{
				id: 'p1-l2',
				title: '¿Qué figura falta?',
				steps: [
					explore('Si conoces el trozo que se repite, puedes saber qué figura falta en cualquier sitio. Toca «Otra figura».', {
						type: 'grow-shapes',
						core: TILES.shape.slice(0, 3),
						total: 9
					}),
					missing(seed + 10, 'guided', 'AB', 'shape'),
					missing(seed + 11, 'guided', 'ABB', 'shape'),
					missing(seed + 12, 'independent', 'ABB', 'colour'),
					missing(seed + 13, 'independent', 'AAB', 'shape'),
					missing(seed + 14, 'independent', 'ABC', 'shape'),
					missing(seed + 15, 'independent', 'AB', 'colour'),
					missing(seed + 16, 'independent', 'ABC', 'colour'),
					draw(seed + 17, 'AAB', 'colour')
				]
			},
			{
				id: 'p1-l3',
				title: 'Series de números',
				steps: [
					explore('Esta serie sube de 2 en 2: cada número es 2 más que el anterior. Toca «Otro salto».', {
						type: 'grow-numbers',
						start: 2,
						step: 2,
						total: 6
					}),
					explore('Esta serie baja de 1 en 1: cada número es 1 menos que el anterior.', { type: 'grow-numbers', start: 10, step: -1, total: 6 }),
					number(seed + 20, 'guided', 2),
					number(seed + 21, 'guided', 10),
					number(seed + 22, 'guided', -1),
					gap(seed + 39, 'guided', 5),
					number(seed + 23, 'independent', 5),
					number(seed + 24, 'independent', -2),
					number(seed + 25, 'independent', 10),
					number(seed + 26, 'independent', -1),
					gap(seed + 27, 'independent', 2),
					gap(seed + 28, 'independent', -2),
					number(seed + 29, 'paper', 5, 3)
				]
			},
			{
				id: 'p1-l4',
				title: '¿De cuánto en cuánto?',
				steps: [
					explore('¿De cuánto en cuánto va esta serie? Toca «Otro salto» y mira cuánto sube cada vez.', {
						type: 'grow-numbers',
						start: 5,
						step: 5,
						total: 6
					}),
					rule(seed + 30, 'guided', 2),
					rule(seed + 31, 'guided', -1),
					rule(seed + 32, 'independent', 5),
					rule(seed + 33, 'independent', 10),
					rule(seed + 34, 'independent', -2),
					gap(seed + 35, 'independent', 5),
					gap(seed + 36, 'independent', -1),
					gap(seed + 37, 'independent', 10),
					number(seed + 38, 'paper', -2, 2)
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const core = (s: number) => CORES[s % CORES.length];
const mode = (s: number): TileMode => (s % 2 === 0 ? 'shape' : 'colour');
const seriesStep = (s: number) => STEPS[s % STEPS.length];

const MIX: ((seed: number) => PatternProblem)[] = [
	(s) => generateShapeNext(s, core(s), mode(s)),
	(s) => generateShapeMissing(s, core(s), mode(s)),
	(s) => generateNumberNext(s, seriesStep(s)),
	(s) => generateNumberMissing(s, seriesStep(s)),
	(s) => generateRule(s, seriesStep(s))
];

/** Fresh problems for the P1 Unit Check-in (UI: Reto): a mix of every problem type. */
export function checkInP1(seed = Date.now()): PatternProblem[] {
	return checkInProblems(pattern, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const p1 = defineUnit({ activity: pattern, unit: unitP1, checkIn: checkInP1 });
