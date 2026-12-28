import { ruler, type LengthDemo, type LengthStep } from '$lib/activities/ruler/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	cm,
	generateCombine,
	generateDraw,
	generateEstimate,
	generateMetre,
	generatePalmos,
	generateRead,
	generateUnitChoice,
	type LengthProblem
} from '$lib/math/length';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: LengthProblem): LengthStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: LengthDemo): LengthStep => ({ kind: 'explore', text, widget });

const PALMOS_TEXT: Record<Support, string> = {
	guided: 'Lucía y Hugo miden lo mismo con sus palmos. Debajo de cada palmo ves por cuál van.',
	independent: 'Lucía y Hugo miden lo mismo con sus palmos.',
	paper: 'Lucía y Hugo miden lo mismo con sus palmos.'
};
const palmos = (seed: number, support: Support, ask: 'more' | 'less') => step(PALMOS_TEXT[support], support, generatePalmos(seed, ask));

const READ_TEXT: Record<Support, string> = {
	guided: 'Empieza en el 0. Mira el número rojo, justo donde acaba.',
	independent: 'Empieza en el 0. Lee la regla donde acaba.',
	paper: 'Empieza en el 0. Lee la regla donde acaba.'
};
const read = (seed: number, support: Support, max?: number) => step(READ_TEXT[support], support, generateRead(seed, false, max));

const ESTIMATE_TEXT = 'Primero estima, sin regla: mira el trocito de 1 cm y piensa cuántos cabrían. No hace falta acertar justo.';
const MEASURE_TEXT = 'Ahora mídelo con la regla. Empieza en el 0. ¿Te has acercado?';
/** An estimate, then the same thing measured on the ruler from 0. */
const estimate = (seed: number, support: Support) => [
	step(ESTIMATE_TEXT, support, generateEstimate(seed)),
	step(MEASURE_TEXT, support, generateRead(seed))
];

const SHIFTED_TEXT: Record<Support, string> = {
	guided: '¡Más difícil! No empieza en el 0. Mira los dos números rojos: donde empieza y donde acaba. Cuenta los centímetros de en medio.',
	independent: '¡Más difícil! No empieza en el 0. Cuenta los centímetros desde donde empieza hasta donde acaba.',
	paper: '¡Más difícil! No empieza en el 0. Cuenta los centímetros desde donde empieza hasta donde acaba.'
};
const shifted = (seed: number, support: Support) => step(SHIFTED_TEXT[support], support, generateRead(seed, true));

const draw = (seed: number) => {
	const p = generateDraw(seed);
	return step(`Con tu regla, dibuja en tu cuaderno una raya de ${cm(p.cm)}. Empieza en el 0.`, 'paper', p);
};

const METRE_TEXT: Record<Support, string> = {
	guided: 'Cada tira mide 10 cm. Cuenta de 10 en 10.',
	independent: 'Cada tira mide 10 cm.',
	paper: 'Cada tira mide 10 cm.'
};
const metre = (seed: number, support: Support, missing = true) => step(METRE_TEXT[support], support, generateMetre(seed, missing));

const UNIT_TEXT: Record<Support, string> = {
	guided: 'Las cosas pequeñas se miden en centímetros (cm). Las grandes, en metros (m).',
	independent: '¿Centímetros o metros?',
	paper: 'Escribe en tu cuaderno dos cosas que medirías en cm y dos en m. Luego responde.'
};
const unitChoice = (seed: number, support: Support) => step(UNIT_TEXT[support], support, generateUnitChoice(seed));

const COMBINE_TEXT: Record<Support, string> = {
	guided: 'Los dos empiezan en el 0. Mira los números rojos donde acaba cada uno.',
	independent: 'Los dos empiezan en el 0. Lee cuánto mide cada uno.',
	paper: 'Escribe en tu cuaderno cuánto mide cada uno y haz la cuenta.'
};
const combine = (seed: number, support: Support, ask: 'sum' | 'diff') => step(COMBINE_TEXT[support], support, generateCombine(seed, ask));

/** Unit M2 · Longitud. Why a standard unit, the centimetre and the ruler from 0, the metre, cm or m, and adding and comparing lengths in cm. */
export function unitM2(seed = Date.now()): Unit<LengthProblem, LengthDemo> {
	return {
		id: 'm2',
		title: 'Longitud',
		lessons: [
			{
				id: 'm2-l1',
				title: 'Palmos y centímetros',
				steps: [
					explore('Lucía y Hugo miden la misma mesa con sus palmos. ¿Les saldrá lo mismo? Toca «Otro».', {
						type: 'palmos',
						thing: 'mesa',
						size: 24,
						widths: [4, 6]
					}),
					palmos(seed + 1, 'guided', 'more'),
					palmos(seed + 2, 'guided', 'less'),
					step(
						'Los palmos no son iguales para todos. Por eso medimos en centímetros (cm). La regla empieza en el 0: mira el número rojo, donde acaba.',
						'guided',
						generateRead(seed + 3, false, 8)
					),
					read(seed + 4, 'guided'),
					palmos(seed + 5, 'independent', 'more'),
					read(seed + 6, 'independent'),
					read(seed + 7, 'independent'),
					palmos(seed + 8, 'independent', 'less'),
					draw(seed + 9)
				]
			},
			{
				id: 'm2-l2',
				title: 'Medir con la regla',
				steps: [
					explore('Un centímetro es el espacio entre dos rayas. Cuenta los espacios. Toca «Otro».', {
						type: 'ruler',
						thing: 'cinta',
						length: 9
					}),
					read(seed + 20, 'guided'),
					...estimate(seed + 21, 'guided'),
					shifted(seed + 22, 'guided'),
					read(seed + 23, 'independent'),
					...estimate(seed + 24, 'independent'),
					read(seed + 25, 'independent'),
					shifted(seed + 26, 'independent'),
					shifted(seed + 27, 'independent'),
					draw(seed + 28)
				]
			},
			{
				id: 'm2-l3',
				title: 'El metro',
				steps: [
					explore('Para medir cosas grandes usamos el metro (m). Juntamos tiras de 10 cm hasta 1 metro. Toca «Otra tira».', { type: 'metre' }),
					metre(seed + 40, 'guided', false),
					metre(seed + 41, 'guided'),
					unitChoice(seed + 42, 'guided'),
					unitChoice(seed + 43, 'guided'),
					metre(seed + 44, 'independent'),
					unitChoice(seed + 45, 'independent'),
					metre(seed + 46, 'independent'),
					unitChoice(seed + 47, 'independent'),
					unitChoice(seed + 48, 'paper')
				]
			},
			{
				id: 'm2-l4',
				title: 'Sumar y comparar longitudes',
				steps: [
					explore('El lápiz empieza en el 0 y acaba en el 7: mide 7 cm. Toca «Otro» y compruébalo.', { type: 'ruler', thing: 'lapiz', length: 7 }),
					combine(seed + 60, 'guided', 'sum'),
					combine(seed + 61, 'guided', 'diff'),
					combine(seed + 62, 'independent', 'sum'),
					combine(seed + 63, 'independent', 'diff'),
					...estimate(seed + 64, 'independent'),
					combine(seed + 65, 'independent', 'diff'),
					combine(seed + 66, 'independent', 'sum'),
					combine(seed + 67, 'paper', 'diff')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => LengthProblem)[] = [
	(s) => generateRead(s),
	(s) => generatePalmos(s, s % 2 ? 'more' : 'less'),
	(s) => generateMetre(s, true),
	(s) => generateUnitChoice(s),
	(s) => generateCombine(s, 'sum'),
	(s) => generateRead(s),
	(s) => generateCombine(s, 'diff'),
	(s) => generateUnitChoice(s)
];

/** Fresh problems for the M2 Unit Check-in (UI: Reto). Things on the ruler always start at 0 here. */
export function checkInM2(seed = Date.now()): LengthProblem[] {
	return checkInProblems(ruler, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const m2 = defineUnit({ activity: ruler, unit: unitM2, checkIn: checkInM2 });
