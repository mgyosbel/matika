import { duration, UNITS_SIZE, type DurationDemo, type DurationStep } from '$lib/activities/duration/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateDuration, type DurationKind, type DurationProblem, type DurationType, type Story } from '$lib/math/duration';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: DurationProblem): DurationStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: DurationDemo): DurationStep => (widget ? { kind: 'explore', text, widget } : { kind: 'explore', text });

type Texts = Record<Support, string>;

const PAPER_LINE = 'En tu cuaderno, dibuja una línea del tiempo y cuenta: primero las horas enteras, luego los minutos. Luego elige la respuesta.';
const COUNT: Texts = {
	guided: 'Cuenta desde la hora de empezar: primero las horas enteras, luego de 5 en 5 minutos. Una hora tiene 60 minutos.',
	independent: 'Cuenta: primero las horas enteras, luego los minutos.',
	paper: PAPER_LINE
};
const FORWARD: Texts = {
	guided: 'Cuenta hacia delante desde la hora de empezar: primero las horas enteras, luego los minutos. Al llegar a 60 minutos, cambia la hora.',
	independent: 'Cuenta hacia delante desde la hora de empezar.',
	paper: PAPER_LINE
};
const BACKWARD: Texts = {
	guided: 'Cuenta hacia atrás desde la hora de terminar: primero las horas enteras, luego los minutos. Al pasar por la hora en punto, la hora baja una.',
	independent: 'Cuenta hacia atrás desde la hora de terminar.',
	paper: PAPER_LINE
};
const CONVERT: Texts = {
	guided: '1 hora son 60 minutos y 1 minuto son 60 segundos. Cuenta de 60 en 60.',
	independent: 'Recuerda: 1 hora son 60 minutos y 1 minuto son 60 segundos.',
	paper: 'Escribe la cuenta en tu cuaderno. Luego escribe aquí el resultado.'
};
const SPLIT: Texts = {
	guided: 'Quita 60 minutos por cada hora: lo que sobra son los minutos.',
	independent: 'Cada 60 minutos son 1 hora.',
	paper: 'Escribe la cuenta en tu cuaderno. Luego elige la respuesta.'
};
const UNIT: Texts = {
	guided: UNITS_SIZE,
	independent: 'Piensa cuánto tarda de verdad.',
	paper: 'Escribe en tu cuaderno algo que dure segundos, algo que dure minutos y algo que dure horas. Luego elige la respuesta.'
};
const TEXTS: Record<DurationType, Texts> = { elapsed: COUNT, end: FORWARD, start: BACKWARD, convert: CONVERT, split: SPLIT, unit: UNIT };

const make =
	(type: DurationType, opts: { kind?: DurationKind; story?: Story; what?: 'h-min' | 'min-s' } = {}) =>
	(seed: number, support: Support) =>
		step(TEXTS[type][support], support, generateDuration(seed, { type, ...opts }));

/** Unit M10 · Duración. Seconds, minutes and hours; elapsed time by counting on; start and end times; word problems. */
export function unitM10(seed = Date.now()): Unit<DurationProblem, DurationDemo> {
	const s = (n: number) => seed + n;
	return {
		id: 'm10',
		title: 'Duración',
		lessons: [
			{
				id: 'm10-l1',
				title: 'Horas, minutos y segundos',
				steps: [
					explore('Toca «Siguiente» y cuenta de 5 en 5: la aguja larga da una vuelta entera en 1 hora. 1 hora son 60 minutos.', {
						type: 'count',
						from: 180,
						to: 240,
						fives: true
					}),
					explore(
						'Cuenta despacio hasta 60: eso es 1 minuto. 1 minuto son 60 segundos. Una palmada dura 1 segundo, lavarte los dientes unos minutos y un día de cole unas horas.'
					),
					make('unit')(s(1), 'guided'),
					make('convert', { what: 'h-min' })(s(2), 'guided'),
					make('unit')(s(3), 'independent'),
					make('convert', { what: 'min-s' })(s(4), 'independent'),
					make('unit')(s(5), 'independent'),
					make('convert', { what: 'h-min' })(s(6), 'independent'),
					make('convert', { what: 'h-min' })(s(7), 'paper')
				]
			},
			{
				id: 'm10-l2',
				title: '¿Cuánto tiempo pasa?',
				steps: [
					explore('Para saber cuánto tiempo pasa, contamos en una línea del tiempo: primero las horas enteras, luego de 5 en 5 minutos. Toca «Siguiente».', {
						type: 'count',
						from: 585,
						to: 680
					}),
					make('elapsed', { kind: 'hours' })(s(11), 'guided'),
					make('elapsed', { kind: 'within' })(s(12), 'guided'),
					make('elapsed', { kind: 'cross' })(s(13), 'guided'),
					make('elapsed', { kind: 'hours' })(s(14), 'independent'),
					make('elapsed', { kind: 'cross' })(s(15), 'independent'),
					make('elapsed', { kind: 'quarter' })(s(16), 'independent'),
					make('elapsed', { kind: 'long' })(s(17), 'independent'),
					make('elapsed', { kind: 'cross' })(s(18), 'paper')
				]
			},
			{
				id: 'm10-l3',
				title: '¿A qué hora termina?',
				steps: [
					explore('Empieza a las 10:45 y dura 35 minutos. Toca «Siguiente» y cuenta: al llegar a las 11:00, cambia la hora.', {
						type: 'count',
						from: 645,
						to: 680
					}),
					make('end', { kind: 'cross' })(s(21), 'guided'),
					make('start', { kind: 'cross' })(s(22), 'guided'),
					make('end', { kind: 'long' })(s(23), 'independent'),
					make('start', { kind: 'cross' })(s(24), 'independent'),
					make('elapsed', { kind: 'quarter' })(s(25), 'independent'),
					make('start', { kind: 'long' })(s(26), 'independent'),
					make('end', { kind: 'long' })(s(27), 'paper')
				]
			},
			{
				id: 'm10-l4',
				title: 'Problemas de tiempo',
				steps: [
					explore('90 minutos son 60 minutos y 30 más: 1 hora y 30 minutos. Las dos formas dicen lo mismo.'),
					make('split')(s(31), 'guided'),
					make('elapsed', { kind: 'long', story: 'partido' })(s(32), 'guided'),
					make('end', { kind: 'cross', story: 'receta' })(s(33), 'independent'),
					make('start', { kind: 'long', story: 'clase' })(s(34), 'independent'),
					make('convert', { what: 'h-min' })(s(35), 'independent'),
					make('split')(s(36), 'independent'),
					make('elapsed', { kind: 'hours', story: 'pelicula' })(s(37), 'independent'),
					make('end', { kind: 'long', story: 'partido' })(s(38), 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const CHECK_IN_KINDS: { type: DurationType; kind?: DurationKind; story?: Story; what?: 'h-min' | 'min-s' }[] = [
	{ type: 'elapsed', kind: 'cross' },
	{ type: 'end', kind: 'cross' },
	{ type: 'convert', what: 'h-min' },
	{ type: 'start', kind: 'long' },
	{ type: 'unit' },
	{ type: 'elapsed', kind: 'long', story: 'partido' },
	{ type: 'split' },
	{ type: 'end', kind: 'long', story: 'receta' }
];

/** The Reto: units, conversions, elapsed time, start and end times, and a story or two. */
export const checkInM10 = (seed = Date.now()) =>
	checkInProblems(duration, (s, i) => generateDuration(s, CHECK_IN_KINDS[i % CHECK_IN_KINDS.length]), seed, CHECK_IN_SIZE);

export const m10 = defineUnit({ activity: duration, unit: unitM10, checkIn: checkInM10 });
