import { askOf, circle, givenOf, type CircleDemo, type CircleStep } from '$lib/activities/circle/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	chordFor,
	generateMeasure,
	generatePart,
	generateSegment,
	generateThrough,
	segmentFor,
	type CircleProblem,
	type MeasureDir,
	type SegKind
} from '$lib/math/circle';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: CircleProblem): CircleStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: CircleDemo): CircleStep => ({ kind: 'explore', text, widget });

function part(seed: number, support: Support, things = false): CircleStep {
	const p = generatePart(seed, things);
	const help = 'La circunferencia es solo la línea. El círculo es la línea y todo lo de dentro.';
	return step(support === 'guided' ? `${help} ${askOf(p)}` : askOf(p), support, p);
}

const SEGMENT_TEXT: Record<Support, string> = {
	guided: 'El punto negro es el centro. Mira dónde empieza y dónde acaba el segmento marcado, y si pasa por el centro.',
	independent: '¿Qué es el segmento marcado?',
	paper: '¿Qué es el segmento marcado?'
};
const segment = (seed: number, support: Support, kinds?: SegKind[]) => step(SEGMENT_TEXT[support], support, generateSegment(seed, kinds));

const THROUGH_TEXT: Record<Support, string> = {
	guided: 'El punto negro es el centro. Una cuerda que pasa por el centro es un diámetro.',
	independent: 'Esta cuerda, ¿es un diámetro?',
	paper: 'Esta cuerda, ¿es un diámetro?'
};
const through = (seed: number, support: Support, yes?: boolean) => step(THROUGH_TEXT[support], support, generateThrough(seed, yes));

const PAPER =
	'En tu cuaderno, dibuja una circunferencia con un compás: el pincho marca el centro. Si no tienes compás, rodea un vaso con el lápiz. Marca el centro, un radio y un diámetro, y mídelos con la regla.';

function measure(seed: number, support: Support, dir?: MeasureDir): CircleStep {
	const p = generateMeasure(seed, dir);
	const ask = p.dir === 'r2d' ? '¿Cuánto mide el diámetro?' : '¿Cuánto mide el radio?';
	const help = p.dir === 'r2d' ? 'El diámetro son dos radios en fila.' : 'El radio es la mitad del diámetro.';
	const text = support === 'guided' ? `${givenOf(p)} ${help} ${ask}` : support === 'paper' ? `${PAPER} Luego responde: ${givenOf(p)} ${ask}` : `${givenOf(p)} ${ask}`;
	return step(text, support, p);
}

/** Unit G9 · Circunferencia y círculo. The line and the region, centre, radius, diameter and chords, and diámetro = 2 × radio. */
export function unitG9(seed = Date.now()): Unit<CircleProblem, CircleDemo> {
	return {
		id: 'g9',
		title: 'Circunferencia y círculo',
		lessons: [
			{
				id: 'g9-l1',
				title: 'Circunferencia y círculo',
				steps: [
					explore('La circunferencia es una línea curva y cerrada. El círculo es la superficie plana que encierra: la línea y todo lo de dentro.', {
						type: 'circles',
						panels: [{ mark: 'line' }, { mark: 'region' }]
					}),
					explore('Hay circunferencias y círculos por todas partes. El borde de un plato es una circunferencia; el plato entero, visto desde arriba, es un círculo.', {
						type: 'things',
						things: ['reloj', 'rueda', 'plato', 'moneda']
					}),
					part(seed + 1, 'guided'),
					part(seed + 2, 'guided'),
					part(seed + 3, 'guided', true),
					part(seed + 4, 'independent'),
					part(seed + 5, 'independent', true),
					part(seed + 6, 'independent', true),
					part(seed + 7, 'independent')
				]
			},
			{
				id: 'g9-l2',
				title: 'Centro, radio y diámetro',
				steps: [
					explore('El centro es el punto que está a la misma distancia de todos los puntos de la circunferencia. El radio va del centro a la circunferencia.', {
						type: 'circles',
						panels: [{ mark: 'seg', seg: segmentFor('radio', 300) }]
					}),
					explore('El diámetro va de un punto de la circunferencia a otro pasando por el centro.', {
						type: 'circles',
						panels: [
							{ mark: 'seg', seg: segmentFor('radio', 20) },
							{ mark: 'seg', seg: segmentFor('diametro', 20) }
						]
					}),
					segment(seed + 10, 'guided', ['radio']),
					segment(seed + 11, 'guided', ['diametro']),
					segment(seed + 12, 'guided', ['radio', 'diametro']),
					segment(seed + 13, 'independent', ['radio', 'diametro']),
					segment(seed + 14, 'independent', ['radio', 'diametro']),
					segment(seed + 15, 'independent', ['diametro']),
					segment(seed + 16, 'independent', ['radio'])
				]
			},
			{
				id: 'g9-l3',
				title: 'Cuerdas',
				steps: [
					explore('Una cuerda une dos puntos de la circunferencia. Si pasa por el centro, es un diámetro: el diámetro es la cuerda más larga.', {
						type: 'circles',
						panels: [
							{ mark: 'seg', seg: chordFor(250, 0.55) },
							{ mark: 'seg', seg: segmentFor('diametro', 160) }
						]
					}),
					explore('Radio, diámetro y cuerda: mira dónde empieza y dónde acaba cada uno.', {
						type: 'circles',
						panels: [
							{ mark: 'seg', seg: segmentFor('radio', 220) },
							{ mark: 'seg', seg: segmentFor('diametro', 45) },
							{ mark: 'seg', seg: chordFor(70, 0.5) }
						]
					}),
					through(seed + 20, 'guided', true),
					through(seed + 21, 'guided', false),
					segment(seed + 22, 'guided', ['cuerda']),
					segment(seed + 23, 'independent'),
					through(seed + 24, 'independent', true),
					segment(seed + 25, 'independent', ['cuerda', 'diametro']),
					through(seed + 26, 'independent'),
					segment(seed + 27, 'independent')
				]
			},
			{
				id: 'g9-l4',
				title: 'El diámetro mide el doble',
				steps: [
					explore('El diámetro mide el doble que el radio: son dos radios puestos en fila.', {
						type: 'circles',
						panels: [
							{ mark: 'seg', seg: segmentFor('radio', 0), cm: 4 },
							{ mark: 'seg', seg: segmentFor('diametro', 0), cm: 8 }
						]
					}),
					explore('Y al revés: el radio mide la mitad que el diámetro. Si el diámetro mide 10 cm, el radio mide 5 cm.', {
						type: 'circles',
						panels: [
							{ mark: 'seg', seg: segmentFor('diametro', 0), cm: 10 },
							{ mark: 'seg', seg: segmentFor('radio', 0), cm: 5 }
						]
					}),
					measure(seed + 30, 'guided', 'r2d'),
					measure(seed + 31, 'guided', 'd2r'),
					measure(seed + 32, 'independent', 'r2d'),
					measure(seed + 33, 'independent', 'd2r'),
					measure(seed + 34, 'independent'),
					measure(seed + 35, 'independent'),
					measure(seed + 36, 'paper', 'r2d')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => CircleProblem)[] = [
	(s) => generatePart(s),
	(s) => generatePart(s, true),
	(s) => generateSegment(s, ['radio']),
	(s) => generateSegment(s, ['diametro']),
	(s) => generateSegment(s, ['cuerda']),
	(s) => generateThrough(s),
	(s) => generateMeasure(s, 'r2d'),
	(s) => generateMeasure(s, 'd2r')
];

/** Fresh problems for the G9 Unit Check-in (UI: Reto): one of each kind. */
export function checkInG9(seed = Date.now()): CircleProblem[] {
	return checkInProblems(circle, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const g9 = defineUnit({ activity: circle, unit: unitG9, checkIn: checkInG9 });
