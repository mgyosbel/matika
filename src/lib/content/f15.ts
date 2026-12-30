import { fdp, type FdpDemo } from '$lib/activities/fdp/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Unit } from '$lib/engine/types';
import type { FdpKind, FdpProblem, FdpValue } from '$lib/math/fdp';
import { defineUnit } from './unit';

const frac = (num: number, den: number): FdpValue => ({ kind: 'fraction', num, den });
const dec = (value: number, digits?: number): FdpValue => ({ kind: 'decimal', value, digits });
const pct = (value: number): FdpValue => ({ kind: 'percent', value });

const pConvert = (
	given: FdpValue,
	to: FdpKind,
	percent: number,
	choices: FdpValue[],
	correct: number,
	visual: 'grid' | 'bar' | 'none' = 'grid'
): FdpProblem => ({
	type: 'convert',
	given,
	to,
	percent,
	visual,
	choices,
	correct
});

const pCompare = (goal: 'max' | 'min', choices: FdpValue[], correct: number): FdpProblem => ({
	type: 'compare',
	goal,
	choices,
	correct
});

const pWord = (story: string, percent: number, choices: FdpValue[], correct: number, visual: 'grid' | 'bar' | 'none' = 'bar'): FdpProblem => ({
	type: 'word',
	story,
	percent,
	visual,
	choices,
	correct
});

const CHECK_IN_POOL: FdpProblem[] = [
	pConvert(frac(1, 4), 'percent', 25, [pct(25), pct(75), pct(40)], 0, 'grid'),
	pConvert(frac(1, 2), 'decimal', 50, [dec(0.25), dec(0.5), dec(0.05)], 1, 'bar'),
	pConvert(dec(0.75), 'percent', 75, [pct(75), pct(25), pct(7)], 0, 'grid'),
	pConvert(pct(20), 'fraction', 20, [frac(1, 4), frac(1, 2), frac(1, 5)], 2, 'bar'),
	pConvert(dec(0.1), 'percent', 10, [pct(1), pct(10), pct(90)], 1, 'grid'),
	pCompare('max', [frac(1, 4), dec(0.6), pct(45)], 1),
	pCompare('min', [pct(80), dec(0.5), frac(1, 4)], 2),
	pWord('En una clase, 1/2 del alumnado juega al fútbol. ¿Qué porcentaje es?', 50, [pct(25), pct(50), pct(5)], 1, 'bar'),
	pWord('Un depósito está lleno al 75\u00a0%. ¿Qué fracción del depósito está llena?', 75, [frac(1, 4), frac(1, 2), frac(3, 4)], 2, 'grid'),
	pWord('Elena ha recorrido 0,25 del camino. ¿Qué porcentaje ha recorrido?', 25, [pct(25), pct(75), pct(2)], 0, 'bar')
];

/** Unit F15: Fracciones, decimales y porcentajes (4 Lessons fading support: explore → guided → independent → paper). */
export function unitF15(_seed = 0): Unit<FdpProblem, FdpDemo> {
	return {
		id: 'f15',
		title: 'Fracciones, decimales y porcentajes',
		lessons: [
			{
				id: 'f15-l1',
				title: 'Tres formas de decir lo mismo',
				steps: [
					{
						kind: 'explore',
						text: 'Una misma cantidad se puede escribir como fracción, número decimal o porcentaje.',
						widget: {
							kind: 'trio',
							percent: 25,
							fraction: { num: 1, den: 4 },
							decimal: 0.25,
							visual: 'grid',
							caption: 'Un cuarto es igual a 0,25 y al 25\u00a0%.'
						}
					},
					{
						kind: 'explore',
						text: 'La mitad de la barra se escribe 1/2, 0,5 o 50\u00a0%.',
						widget: { kind: 'trio', percent: 50, fraction: { num: 1, den: 2 }, decimal: 0.5, visual: 'bar', caption: 'La mitad siempre vale lo mismo.' }
					},
					{
						kind: 'practice',
						text: 'Observa la cuadrícula y elige el porcentaje equivalente.',
						problem: pConvert(frac(1, 4), 'percent', 25, [pct(25), pct(75), pct(40)], 0, 'grid'),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'La mitad es 0,5.',
						problem: pConvert(frac(1, 2), 'decimal', 50, [dec(0.25), dec(0.5), dec(0.05)], 1, 'bar'),
						support: 'guided'
					}
				]
			},
			{
				id: 'f15-l2',
				title: 'Convertir entre las tres formas',
				steps: [
					{
						kind: 'explore',
						text: 'Tres cuartos son 75 de cada 100: 3/4 = 0,75 = 75\u00a0%.',
						widget: { kind: 'trio', percent: 75, fraction: { num: 3, den: 4 }, decimal: 0.75, visual: 'grid', caption: 'Tres cuartos de la cuadrícula.' }
					},
					{
						kind: 'practice',
						text: 'Fíjate en los dos lugares decimales: 0,75 son 75 centésimas.',
						problem: pConvert(dec(0.75), 'percent', 75, [pct(75), pct(25), pct(7)], 0, 'grid'),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Un 10\u00a0% es una décima.',
						problem: pConvert(dec(0.1), 'percent', 10, [pct(1), pct(10), pct(90)], 1, 'grid'),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: '¿Qué fracción equivale al 20\u00a0%?',
						problem: pConvert(pct(20), 'fraction', 20, [frac(1, 4), frac(1, 2), frac(1, 5)], 2, 'bar'),
						support: 'independent'
					}
				]
			},
			{
				id: 'f15-l3',
				title: 'Comparar y ordenar',
				steps: [
					{
						kind: 'explore',
						text: 'Para comparar una fracción, un decimal y un porcentaje, pásalos todos a porcentaje.',
						widget: { kind: 'trio', percent: 50, fraction: { num: 1, den: 2 }, decimal: 0.5, visual: 'bar', caption: 'Ejemplo: 1/2 = 50\u00a0%.' }
					},
					{
						kind: 'practice',
						text: 'Convierte cada opción a porcentaje y elige la mayor.',
						problem: pCompare('max', [frac(1, 4), dec(0.6), pct(45)], 1),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Ahora elige la menor cantidad.',
						problem: pCompare('min', [pct(80), dec(0.5), frac(1, 4)], 2),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: '¿Cuál de estas tres cantidades es mayor?',
						problem: pCompare('max', [pct(30), frac(3, 4), dec(0.5)], 1),
						support: 'independent'
					}
				]
			},
			{
				id: 'f15-l4',
				title: 'Problemas del día a día',
				steps: [
					{
						kind: 'practice',
						text: 'Lee con atención y elige el porcentaje equivalente.',
						problem: pWord('En una clase, 1/2 del alumnado juega al fútbol. ¿Qué porcentaje es?', 50, [pct(25), pct(50), pct(5)], 1, 'bar'),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Relaciona el porcentaje con su fracción.',
						problem: pWord('Un depósito está lleno al 75\u00a0%. ¿Qué fracción del depósito está llena?', 75, [frac(1, 4), frac(1, 2), frac(3, 4)], 2, 'grid'),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: 'En tu cuaderno, dibuja una cuadrícula de 10 × 10 y escribe la cantidad en las tres formas.',
						problem: pWord('Elena ha recorrido 0,25 del camino. ¿Qué porcentaje ha recorrido?', 25, [pct(25), pct(75), pct(2)], 0, 'bar'),
						support: 'paper'
					}
				]
			}
		]
	};
}

export const checkInF15 = (seed = 0): FdpProblem[] => checkInProblems(fdp, (s) => CHECK_IN_POOL[Math.abs(s) % CHECK_IN_POOL.length], seed, 8);

export const f15 = defineUnit({ activity: fdp, unit: unitF15, checkIn: checkInF15 });
