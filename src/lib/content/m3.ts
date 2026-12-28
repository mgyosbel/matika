import { clock, type ClockDemo, type ClockStep } from '$lib/activities/clock/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateClock, type ClockProblem, type ClockShow, type ClockType } from '$lib/math/clock';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: ClockProblem): ClockStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: ClockDemo): ClockStep => ({ kind: 'explore', text, widget });

type Texts = Record<Support, string>;

const READ: Texts = {
	guided: 'Mira primero la aguja corta y gruesa: marca la hora. Luego la larga y fina: marca los minutos.',
	independent: 'Mira las dos agujas.',
	paper: 'Mira las dos agujas.'
};
const DIGITAL: Texts = {
	guided: 'En el reloj digital, el número de antes de los dos puntos es la hora; el de después, los minutos.',
	independent: 'Lee las dos agujas y busca la misma hora.',
	paper: 'Lee las dos agujas y busca la misma hora.'
};
const SET: Texts = {
	guided: 'Toca «Aguja corta» y luego el número de la hora. Después toca «Aguja larga» y el número de los minutos.',
	independent: 'Elige una aguja y toca un número.',
	paper: 'Dibuja en tu cuaderno un reloj con esa hora. Luego pon las agujas igual aquí.'
};
const PICK: Texts = {
	guided: 'Mira dónde está la aguja corta en cada reloj. Fíjate bien: ¿está en un número o entre dos?',
	independent: 'Mira las dos agujas de cada reloj.',
	paper: 'Mira las dos agujas de cada reloj.'
};
const TEXTS: Record<ClockType, Texts> = { read: READ, digital: DIGITAL, set: SET, pick: PICK };

const make =
	(type: ClockType, minutes: readonly number[], show: ClockShow = 'phrase') =>
	(seed: number, support: Support) =>
		step(TEXTS[type][support], support, generateClock(seed, { type, minutes, show }));

const ALL = [0, 15, 30, 45] as const;

/** Unit M3 · La hora. The two hands, en punto, y media, y cuarto and menos cuarto, then the digital clock. */
export function unitM3(seed = Date.now()): Unit<ClockProblem, ClockDemo> {
	const s = (n: number) => seed + n;
	return {
		id: 'm3',
		title: 'La hora',
		lessons: [
			{
				id: 'm3-l1',
				title: 'En punto',
				steps: [
					explore('El reloj tiene dos agujas. Toca «Siguiente» para conocerlas.', { type: 'hands', time: { h: 3, m: 0 } }),
					explore('Cuando la aguja larga está en el 12, es la hora en punto. Toca «Siguiente» y mira.', {
						type: 'times',
						times: [1, 2, 3, 4].map((h) => ({ h, m: 0 }))
					}),
					make('read', [0])(s(1), 'guided'),
					make('set', [0])(s(2), 'guided'),
					make('read', [0])(s(3), 'independent'),
					make('pick', [0])(s(4), 'independent'),
					make('set', [0])(s(5), 'independent'),
					make('set', [0])(s(6), 'paper')
				]
			},
			{
				id: 'm3-l2',
				title: 'Y media',
				steps: [
					explore('Cuando la aguja larga está en el 6, es y media: ha dado media vuelta. La corta va por la mitad, entre dos números.', {
						type: 'times',
						times: [0, 15, 30].map((m) => ({ h: 2, m }))
					}),
					make('read', [30])(s(11), 'guided'),
					make('pick', [30])(s(12), 'guided'),
					make('set', [30])(s(13), 'guided'),
					make('read', [0, 30])(s(14), 'independent'),
					make('pick', [30])(s(15), 'independent'),
					make('set', [0, 30])(s(16), 'independent'),
					make('set', [30])(s(17), 'paper')
				]
			},
			{
				id: 'm3-l3',
				title: 'Y cuarto y menos cuarto',
				steps: [
					explore('Aguja larga en el 3: y cuarto. En el 9: menos cuarto, y se dice con la hora que va a llegar. Toca «Siguiente».', {
						type: 'times',
						times: [0, 15, 30, 45].map((m) => ({ h: 3, m })).concat([{ h: 4, m: 0 }])
					}),
					make('read', [15])(s(21), 'guided'),
					make('read', [45])(s(22), 'guided'),
					make('set', [45])(s(23), 'guided'),
					make('read', [15, 45])(s(24), 'independent'),
					make('pick', [15, 45])(s(25), 'independent'),
					make('read', [45])(s(26), 'independent'),
					make('set', [15, 45])(s(27), 'independent'),
					make('set', [45])(s(28), 'paper')
				]
			},
			{
				id: 'm3-l4',
				title: 'El reloj digital',
				steps: [
					explore('Los relojes digitales escriben la hora con números: la hora, dos puntos y los minutos. Toca «Siguiente».', {
						type: 'times',
						times: [0, 15, 30, 45].map((m) => ({ h: 6, m }))
					}),
					make('digital', ALL)(s(31), 'guided'),
					make('pick', ALL, 'digital')(s(32), 'guided'),
					make('set', ALL, 'digital')(s(33), 'guided'),
					make('digital', ALL)(s(34), 'independent'),
					make('pick', ALL, 'digital')(s(35), 'independent'),
					make('set', ALL, 'digital')(s(36), 'independent'),
					make('read', ALL)(s(37), 'independent'),
					make('set', ALL, 'digital')(s(38), 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const CHECK_IN_KINDS: { type: ClockType; show?: ClockShow }[] = [
	{ type: 'read' },
	{ type: 'set' },
	{ type: 'pick' },
	{ type: 'digital' },
	{ type: 'set', show: 'digital' },
	{ type: 'read' },
	{ type: 'pick', show: 'digital' },
	{ type: 'set' }
];

/** The Reto: every kind of question, every quarter hour. */
export const checkInM3 = (seed = Date.now()) =>
	checkInProblems(
		clock,
		(s, i) => {
			const k = CHECK_IN_KINDS[i % CHECK_IN_KINDS.length];
			return generateClock(s, { type: k.type, show: k.show, minutes: [ALL[i % 4]] });
		},
		seed,
		CHECK_IN_SIZE
	);

export const m3 = defineUnit({ activity: clock, unit: unitM3, checkIn: checkInM3 });
