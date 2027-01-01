import { clock, type ClockDemo, type ClockStep } from '$lib/activities/clock/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { FIVES, generateClock, type ClockProblem, type ClockShow, type ClockTime, type ClockType } from '$lib/math/clock';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: ClockProblem): ClockStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, times: ClockTime[]): ClockStep => ({ kind: 'explore', text, widget: { type: 'times', times, fives: true } satisfies ClockDemo });

type Texts = Record<Support, string>;

const READ: Texts = {
	guided: 'La aguja corta marca la hora. Para los minutos, cuenta de 5 en 5 hasta la aguja larga: te ayudan los números azules de fuera.',
	independent: 'Mira las dos agujas. Cuenta de 5 en 5 los minutos.',
	paper: 'Mira las dos agujas. Cuenta de 5 en 5 los minutos.'
};
const DIGITAL: Texts = {
	guided: 'En el reloj digital, el número de antes de los dos puntos es la hora; el de después, los minutos. Cuenta de 5 en 5 con los números azules.',
	independent: 'Lee las dos agujas y busca la misma hora.',
	paper: 'Lee las dos agujas y busca la misma hora.'
};
const SET: Texts = {
	guided: 'Toca «Aguja larga» y cuenta de 5 en 5 desde el 12 hasta los minutos: toca ese número. Luego toca «Aguja corta» y el número de la hora.',
	independent: 'Elige una aguja y toca un número. Los minutos van de 5 en 5.',
	paper: 'Dibuja en tu cuaderno un reloj con esa hora. Luego pon las agujas igual aquí.'
};
const PICK: Texts = {
	guided: 'Cuenta de 5 en 5 hasta la aguja larga de cada reloj. Mira también la corta: ¿está cerca de qué número?',
	independent: 'Mira las dos agujas de cada reloj.',
	paper: 'Mira las dos agujas de cada reloj.'
};
const TEXTS: Record<ClockType, Texts> = { read: READ, digital: DIGITAL, set: SET, pick: PICK };

const make =
	(type: ClockType, minutes: readonly number[], show: ClockShow = 'phrase') =>
	(seed: number, support: Support) =>
		step(TEXTS[type][support], support, generateClock(seed, { type, minutes, show, fives: true }));

/** «y»: the long hand going down from the 12 to the 6. */
const Y = [5, 10, 20, 25] as const;
/** «menos»: the long hand going up from the 6 to the 12. */
const MENOS = [35, 40, 50, 55] as const;
const walk = (h: number, from: number, to: number) => FIVES.filter((m) => m >= from && m <= to).map((m) => ({ h, m }));

/** Unit M4 · El reloj. Minutes in 5-minute steps on the analogue clock: «y», «menos», the digital clock and setting the hands. */
export function unitM4(seed = Date.now()): Unit<ClockProblem, ClockDemo> {
	const s = (n: number) => seed + n;
	return {
		id: 'm4',
		title: 'El reloj',
		lessons: [
			{
				id: 'm4-l1',
				title: 'Y cinco, y diez…',
				steps: [
					explore('De un número al siguiente, la aguja larga tarda 5 minutos. Toca «Siguiente» y cuenta de 5 en 5.', walk(3, 0, 30)),
					make('read', Y)(s(1), 'guided'),
					make('set', Y)(s(2), 'guided'),
					make('read', [...Y, 15])(s(3), 'independent'),
					make('pick', Y)(s(4), 'independent'),
					make('read', Y)(s(5), 'independent'),
					make('set', [...Y, 15, 30])(s(6), 'independent'),
					make('set', Y)(s(7), 'paper')
				]
			},
			{
				id: 'm4-l2',
				title: 'Menos diez, menos cinco…',
				steps: [
					explore(
						'Pasada la media se dice «menos»: los minutos que faltan para la hora siguiente. Toca «Siguiente».',
						walk(3, 30, 55).concat([{ h: 4, m: 0 }])
					),
					make('read', MENOS)(s(11), 'guided'),
					make('pick', MENOS)(s(12), 'guided'),
					make('set', MENOS)(s(13), 'guided'),
					make('read', [...MENOS, 45])(s(14), 'independent'),
					make('pick', [...MENOS, 45])(s(15), 'independent'),
					make('read', [...Y, ...MENOS])(s(16), 'independent'),
					make('set', [...MENOS, 45])(s(17), 'independent'),
					make('set', MENOS)(s(18), 'paper')
				]
			},
			{
				id: 'm4-l3',
				title: 'El reloj digital',
				steps: [
					explore(
						'El reloj digital escribe los minutos con números: 3:10, 3:50… Toca «Siguiente».',
						[10, 25, 40, 50].map((m) => ({ h: 3, m }))
					),
					make('digital', FIVES)(s(21), 'guided'),
					make('pick', FIVES, 'digital')(s(22), 'guided'),
					make('digital', MENOS)(s(23), 'independent'),
					make('pick', FIVES, 'digital')(s(24), 'independent'),
					make('digital', FIVES)(s(25), 'independent'),
					make('set', FIVES, 'digital')(s(26), 'independent'),
					make('set', FIVES, 'digital')(s(27), 'paper')
				]
			},
			{
				id: 'm4-l4',
				title: 'Poner la hora',
				steps: [
					explore('Para poner la hora, primero la aguja larga y luego la corta. La corta se mueve sola un poco con los minutos.', walk(8, 0, 50)),
					make('set', FIVES)(s(31), 'guided'),
					make('set', FIVES, 'digital')(s(32), 'guided'),
					make('set', [...Y, ...MENOS])(s(33), 'independent'),
					make('pick', FIVES)(s(34), 'independent'),
					make('set', FIVES, 'digital')(s(35), 'independent'),
					make('read', FIVES)(s(36), 'independent'),
					make('set', FIVES)(s(37), 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const CHECK_IN_KINDS: { type: ClockType; show?: ClockShow }[] = [
	{ type: 'read' },
	{ type: 'set' },
	{ type: 'digital' },
	{ type: 'pick' },
	{ type: 'set', show: 'digital' },
	{ type: 'read' },
	{ type: 'pick', show: 'digital' },
	{ type: 'set' }
];
/** One «y» and one «menos» time for each kind, and one quarter hour. */
const CHECK_IN_MINUTES = [
	[10, 20],
	[40, 50],
	[5, 25],
	[35, 55],
	[15, 45],
	[40, 55],
	[10, 25],
	[35, 50]
] as const;

/** The Reto: every kind of question, «y» and «menos», in 5-minute steps. */
export const checkInM4 = (seed = Date.now()) =>
	checkInProblems(
		clock,
		(s, i) => {
			const k = CHECK_IN_KINDS[i % CHECK_IN_KINDS.length];
			return generateClock(s, { type: k.type, show: k.show, minutes: CHECK_IN_MINUTES[i % CHECK_IN_MINUTES.length], fives: true });
		},
		seed,
		CHECK_IN_SIZE
	);

export const m4 = defineUnit({ activity: clock, unit: unitM4, checkIn: checkInM4 });
