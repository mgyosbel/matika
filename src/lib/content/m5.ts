import { calendar, type CalendarDemo, type CalendarStep } from '$lib/activities/calendar/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateDateShift,
	generateGridCount,
	generateGridWeekday,
	generateMonthDays,
	generateMonthPosition,
	generateMonthShift,
	generateSeason,
	generateWeekday,
	generateWeekFirst,
	generateWeekPosition,
	type CalendarProblem
} from '$lib/math/calendar';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: CalendarProblem): CalendarStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: CalendarDemo): CalendarStep => ({ kind: 'explore', text, widget });

type Texts = Record<Support, string>;
const by = (texts: Texts, make: (seed: number) => CalendarProblem) => (seed: number, support: Support) => step(texts[support], support, make(seed));

const NEXT_DAY: Texts = {
	guided: 'Mira los días en orden, empezando por el lunes.',
	independent: 'Di los días en orden en tu cabeza.',
	paper: 'Escribe en tu cuaderno los días de la semana, empezando por el lunes. Luego responde.'
};
const nextDay = by(NEXT_DAY, (s) => generateWeekday(s, { shifts: [1, -1], today: false }));

const FIRST: Texts = {
	guided: 'Piensa en el día que volvemos al cole después del fin de semana.',
	independent: 'Responde.',
	paper: 'Responde.'
};
const first = by(FIRST, generateWeekFirst);

const POSITION: Texts = {
	guided: 'Cuenta los días desde el primero, de uno en uno.',
	independent: 'Cuenta los días en tu cabeza.',
	paper: 'Escribe en tu cuaderno los días de la semana y numéralos. Luego responde.'
};
const position = by(POSITION, generateWeekPosition);

const TODAY: Texts = {
	guided: 'Mira los días en orden. Hoy está marcado.',
	independent: 'Di los días en orden en tu cabeza.',
	paper: 'Escribe en tu cuaderno los días de la semana y rodea hoy. Luego responde.'
};
const near = by(TODAY, (s) => generateWeekday(s, { shifts: [1, -1, 2, -2], today: true }));
const ahead = by(
	{ ...TODAY, guided: 'Hoy está marcado. Cuenta desde mañana, sin contar hoy.' },
	(s) => generateWeekday(s, { shifts: [3, 4, 5, 6], today: true })
);

const MONTH: Texts = {
	guided: 'Mira los meses en orden. El mes de la pregunta está marcado.',
	independent: 'Di los meses en orden en tu cabeza.',
	paper: 'Escribe en tu cuaderno los 12 meses en orden. Luego responde.'
};
const monthShift = by(MONTH, generateMonthShift);
const monthPosition = by({ ...MONTH, guided: 'Cuenta los meses desde enero, de uno en uno.' }, generateMonthPosition);

const DAYS: Texts = {
	guided: 'Usa el truco de los nudillos: los meses que caen en un nudillo tienen 31 días; los que caen en un hueco, 30, menos febrero.',
	independent: 'Recuerda el truco de los nudillos.',
	paper: 'Dibuja tu puño en el cuaderno y escribe los meses en los nudillos y los huecos. Luego responde.'
};
const monthDays = by(DAYS, (s) => generateMonthDays(s));
const february = by(
	{
		guided: 'Febrero tiene 28 días, y 29 en los años bisiestos. Los bisiestos van de 4 en 4: 2024, 2028, 2032…',
		independent: 'Piensa si el año es bisiesto.',
		paper: 'Escribe en tu cuaderno los años bisiestos de 4 en 4 desde 2024. Luego responde.'
	},
	(s) => generateMonthDays(s, true)
);

const SEASON: Texts = {
	guided: 'Mira alrededor de qué fecha empieza cada estación.',
	independent: 'Recuerda cuándo empieza cada estación.',
	paper: 'Escribe en tu cuaderno cuándo empieza cada estación. Luego responde.'
};
const season = by(SEASON, generateSeason);

const GRID_DAY: Texts = {
	guided: 'El día está marcado. Sube por su columna hasta el nombre del día.',
	independent: 'Busca el día en el calendario.',
	paper: 'Copia en tu cuaderno la fila de nombres y la semana de ese día. Luego responde.'
};
const gridDay = by(GRID_DAY, generateGridWeekday);

const GRID_COUNT: Texts = {
	guided: 'La columna de ese día tiene un recuadro. Cuenta sus números.',
	independent: 'Busca la columna de ese día y cuenta.',
	paper: 'Escribe en tu cuaderno las fechas de esa columna. Luego cuéntalas.'
};
const gridCount = by(GRID_COUNT, generateGridCount);

const JUMP: Texts = {
	guided: 'Hoy está marcado. Cuenta desde mañana, sin contar hoy.',
	independent: 'Cuenta en el calendario, sin contar hoy.',
	paper: 'Escribe en tu cuaderno los días que cuentas, sin contar hoy. Luego responde.'
};
const jump = by(JUMP, generateDateShift);

/** Unit M5 · El calendario. The week from lunes, ayer-hoy-mañana and counting days forward, the months and seasons, then reading a month's calendar. */
export function unitM5(seed = Date.now()): Unit<CalendarProblem, CalendarDemo> {
	return {
		id: 'm5',
		title: 'El calendario',
		lessons: [
			{
				id: 'm5-l1',
				title: 'Los días de la semana',
				steps: [
					explore('La semana tiene 7 días. En España empieza el lunes y acaba el domingo. Toca «Siguiente» y di cada día.', { type: 'week' }),
					first(seed + 1, 'guided'),
					nextDay(seed + 2, 'guided'),
					nextDay(seed + 3, 'guided'),
					position(seed + 4, 'guided'),
					nextDay(seed + 5, 'independent'),
					nextDay(seed + 6, 'independent'),
					position(seed + 7, 'independent'),
					nextDay(seed + 8, 'independent'),
					position(seed + 9, 'independent'),
					first(seed + 10, 'independent'),
					nextDay(seed + 11, 'paper')
				]
			},
			{
				id: 'm5-l2',
				title: 'Ayer, hoy y mañana',
				steps: [
					explore('Hoy es jueves. Ayer fue miércoles y mañana será viernes. Toca «Siguiente».', { type: 'today', today: 3 }),
					explore('Para saber qué día será dentro de 3 días, no cuentes hoy: empieza por mañana. Desde el jueves: viernes 1, sábado 2, domingo 3.'),
					near(seed + 20, 'guided'),
					near(seed + 21, 'guided'),
					ahead(seed + 22, 'guided'),
					near(seed + 23, 'independent'),
					near(seed + 24, 'independent'),
					ahead(seed + 25, 'independent'),
					near(seed + 26, 'independent'),
					ahead(seed + 27, 'independent'),
					ahead(seed + 28, 'paper')
				]
			},
			{
				id: 'm5-l3',
				title: 'Los meses y las estaciones',
				steps: [
					explore('El año tiene 12 meses, de enero a diciembre. Toca «Siguiente» y mira cuántos días tiene cada uno.', { type: 'months', year: 2027 }),
					explore(
						'Truco de los nudillos: cierra el puño y nombra los meses por los nudillos y los huecos. Los que caen en un nudillo tienen 31 días; los que caen en un hueco, 30, menos febrero. Febrero tiene 28 días, y 29 en los años bisiestos.'
					),
					explore('El año tiene 4 estaciones. Cada una empieza alrededor del día 21 de un mes. Toca «Siguiente».', { type: 'seasons' }),
					monthShift(seed + 40, 'guided'),
					monthPosition(seed + 41, 'guided'),
					monthDays(seed + 42, 'guided'),
					february(seed + 43, 'guided'),
					season(seed + 44, 'guided'),
					monthShift(seed + 45, 'independent'),
					monthDays(seed + 46, 'independent'),
					season(seed + 47, 'independent'),
					february(seed + 48, 'independent'),
					monthShift(seed + 49, 'independent'),
					monthDays(seed + 50, 'paper')
				]
			},
			{
				id: 'm5-l4',
				title: 'Leer el calendario',
				steps: [
					explore('Este es mayo de 2027. Cada columna es un día de la semana, del lunes al domingo. Toca «Siguiente» y cuenta los lunes.', {
						type: 'grid-count',
						year: 2027,
						month: 5,
						day: 0
					}),
					explore('Hoy es 14 de mayo. ¿Qué día será dentro de 3 días? No cuentes hoy: toca «Siguiente».', {
						type: 'grid-jump',
						year: 2027,
						month: 5,
						date: 14,
						shift: 3
					}),
					gridDay(seed + 60, 'guided'),
					gridCount(seed + 61, 'guided'),
					jump(seed + 62, 'guided'),
					gridDay(seed + 63, 'independent'),
					gridCount(seed + 64, 'independent'),
					jump(seed + 65, 'independent'),
					gridDay(seed + 66, 'independent'),
					jump(seed + 67, 'independent'),
					gridCount(seed + 68, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => CalendarProblem)[] = [
	(s) => generateWeekday(s, { shifts: [1, -1, 2, -2], today: true }),
	(s) => generateWeekday(s, { shifts: [3, 4, 5, 6], today: true }),
	(s) => generateMonthShift(s),
	(s) => generateMonthDays(s, s % 2 === 0),
	(s) => generateSeason(s),
	(s) => generateGridWeekday(s),
	(s) => generateGridCount(s),
	(s) => generateDateShift(s)
];

/** Fresh problems for the M5 Unit Check-in (UI: Reto): one of each problem kind. Seeded, never the real date. */
export function checkInM5(seed = Date.now()): CalendarProblem[] {
	return checkInProblems(calendar, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const m5 = defineUnit({ activity: calendar, unit: unitM5, checkIn: checkInM5 });
