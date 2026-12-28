import type { Activity, Step } from '$lib/engine/types';
import {
	answerOf,
	CALENDAR_MISTAKES,
	countWeekday,
	daysInMonth,
	diagnoseCalendar,
	isCorrectCalendar,
	isLeap,
	MONTHS,
	optionsOf,
	SEASONS,
	weekday,
	WEEKDAYS,
	wrap12,
	wrap7,
	type CalendarMistake,
	type CalendarProblem
} from '$lib/math/calendar';

/** Demo Widgets, each played one tap at a time: the days of the week, ayer-hoy-mañana around a day, the months with their days, the seasons, the dates of one weekday on a calendar, and counting days forward on it. */
export type CalendarDemo =
	| { type: 'week' }
	| { type: 'today'; today: number }
	| { type: 'months'; year: number }
	| { type: 'seasons' }
	| { type: 'grid-count'; year: number; month: number; day: number }
	| { type: 'grid-jump'; year: number; month: number; date: number; shift: number };

export type CalendarStep = Step<CalendarProblem, CalendarDemo>;

export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const dayName = (d: number) => WEEKDAYS[wrap7(d)];
const monthName = (m: number) => MONTHS[wrap12(m) - 1];
/** «lunes» is the same in the plural; «sábados», «domingos». */
export const weekdays = (d: number) => (d >= 5 ? `${dayName(d)}s` : dayName(d));
const dias = (n: number) => (n === 1 ? '1 día' : `${n} días`);
const list = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
const SEASON_DATE = (s: number) => `el ${SEASONS[s].start[0]} de ${monthName(SEASONS[s].start[1])}`;

/** «mañana», «ayer», «pasado mañana», «anteayer»; null for longer jumps. */
export function dayWord(shift: number): string | null {
	return { 1: 'mañana', [-1]: 'ayer', 2: 'pasado mañana', [-2]: 'anteayer' }[shift] ?? null;
}

/** The question the Learner answers, shown and read aloud. */
export function question(p: CalendarProblem): string {
	switch (p.type) {
		case 'weekday': {
			const dir = p.shift > 0 ? 'después' : 'antes';
			if (!p.today) return `¿Qué día va justo ${dir} del ${dayName(p.from)}?`;
			const word = dayWord(p.shift);
			const ask = word ? `¿Qué día ${p.shift > 0 ? 'será' : 'fue'} ${word}?` : `¿Qué día será dentro de ${dias(p.shift)}?`;
			return `Hoy es ${dayName(p.from)}. ${ask}`;
		}
		case 'week-first':
			return '¿Cuál es el primer día de la semana?';
		case 'week-position':
			return `¿En qué lugar de la semana va el ${dayName(p.day)}?`;
		case 'month-shift':
			return `¿Qué mes va justo ${p.shift > 0 ? 'después' : 'antes'} de ${monthName(p.month)}?`;
		case 'month-position':
			return `¿Qué número de mes es ${monthName(p.month)}?`;
		case 'month-days':
			return p.month === 2 ? `¿Cuántos días tiene febrero de ${p.year}?` : `¿Cuántos días tiene ${monthName(p.month)}?`;
		case 'season':
			return `¿En qué estación del año cae el ${p.day} de ${monthName(p.month)}?`;
		case 'grid-weekday':
			return `¿Qué día de la semana es el ${p.date}?`;
		case 'grid-count':
			return `¿Cuántos ${weekdays(p.day)} hay en ${monthName(p.month)}?`;
		case 'date-shift':
			return `Hoy es ${p.date} de ${monthName(p.month)}. ¿Qué día del mes será dentro de ${dias(p.shift)}?`;
	}
}

/** The label of an option value. */
export function label(p: CalendarProblem, v: number): string {
	switch (p.type) {
		case 'weekday':
		case 'week-first':
		case 'grid-weekday':
			return dayName(v);
		case 'month-shift':
			return monthName(v);
		case 'season':
			return SEASONS[v].name;
		default:
			return String(v);
	}
}

/** The options as labelled buttons, in calendar order; null when the answer is typed. */
export const options = (p: CalendarProblem) => optionsOf(p)?.map((value) => ({ label: label(p, value), value })) ?? null;

/** The words before the typed answer box. */
export function entryText(p: CalendarProblem): string {
	switch (p.type) {
		case 'week-position':
			return 'Lugar:';
		case 'month-position':
			return 'Número:';
		case 'grid-count':
			return `${cap(weekdays(p.day))}:`;
		case 'date-shift':
			return 'Día:';
		default:
			return '';
	}
}

const weekInOrder = `${list(WEEKDAYS.map(String))}`;
const KNUCKLES =
	'Truco de los nudillos: cierra el puño y nombra los meses por los nudillos y los huecos. Los que caen en un nudillo tienen 31 días; los que caen en un hueco, 30, menos febrero.';

function hintFor(p: CalendarProblem, m: CalendarMistake): string {
	switch (m) {
		case 'calendar:sunday-first':
			return p.type === 'week-position'
				? 'En España la semana empieza el lunes, no el domingo. Cuenta desde el lunes: lunes 1, martes 2, miércoles 3…'
				: 'En España la semana empieza el lunes, no el domingo. El domingo es el último día.';
		case 'calendar:counted-today':
			if (p.type === 'date-shift') return `No cuentes hoy. Empieza a contar por mañana, el ${p.date + 1}: ese es el 1.`;
			if (p.type === 'weekday') {
				const dir = p.shift > 0 ? 'después' : 'antes';
				if (!p.today) return `Ese es el mismo ${dayName(p.from)}. Busca el día que va justo ${dir}.`;
				if (Math.abs(p.shift) === 1) return `Ese día es hoy. ${cap(dayWord(p.shift)!)} es el día que va justo ${dir} de hoy.`;
				return `No cuentes hoy. Empieza a contar por el día de justo ${dir} de hoy: ese es el 1.`;
			}
			break;
		case 'calendar:before-after':
			if (p.type === 'weekday') {
				const [dir, opp] = p.shift > 0 ? ['después', 'antes'] : ['antes', 'después'];
				if (!p.today) return `Ese día va ${opp} del ${dayName(p.from)}. Te preguntan por el que va justo ${dir}.`;
				return `Ese día va ${opp} de hoy. ${cap(dayWord(p.shift) ?? 'Ese día')} va ${dir} de hoy.`;
			}
			if (p.type === 'month-shift') {
				const [dir, opp] = p.shift > 0 ? ['después', 'antes'] : ['antes', 'después'];
				return `Ese mes va ${opp} de ${monthName(p.month)}. Te preguntan por el que va justo ${dir}.`;
			}
			break;
		case 'calendar:off-by-one':
			if (p.type === 'weekday')
				return `Casi. Di los días en orden, de uno en uno, y cuenta ${dias(Math.abs(p.shift))} hacia ${p.shift > 0 ? 'delante' : 'atrás'}.`;
			if (p.type === 'week-position') return 'Casi. Cuenta desde el lunes, de uno en uno: lunes 1, martes 2, miércoles 3…';
			if (p.type === 'grid-weekday') return `Casi. Busca el ${p.date} en el calendario y sube recto por su columna hasta el nombre del día.`;
			if (p.type === 'grid-count') return `Casi. Busca la columna de los ${weekdays(p.day)} y cuenta sus números, uno a uno, sin saltarte ninguno.`;
			if (p.type === 'date-shift') return `Casi. Cuenta ${dias(p.shift)} desde mañana, de uno en uno: el ${p.date + 1} es el 1.`;
			break;
		case 'calendar:month-order':
			if (p.type === 'month-position') return 'Cuenta los meses desde enero: enero 1, febrero 2, marzo 3…';
			return 'Di los meses en orden: enero, febrero, marzo, abril, mayo, junio, julio, agosto, septiembre, octubre, noviembre y diciembre.';
		case 'calendar:month-length':
			return `Los meses tienen 30 o 31 días, menos febrero. ${KNUCKLES}`;
		case 'calendar:leap-year':
			if (p.type === 'month-days')
				return `Febrero tiene 29 días en los años bisiestos y 28 en los demás. Los bisiestos van de 4 en 4: 2024, 2028, 2032… ¿Es bisiesto ${p.year}?`;
			break;
		case 'calendar:date-weekday':
			if (p.type === 'grid-weekday') return `El día 1 no siempre es lunes. Busca el ${p.date} en el calendario y sube por su columna hasta el nombre del día.`;
			break;
		case 'calendar:season':
			if (p.type === 'season')
				return `La primavera empieza alrededor del 21 de marzo, el verano alrededor del 21 de junio, el otoño alrededor del 23 de septiembre y el invierno alrededor del 21 de diciembre. ¿Entre cuáles cae el ${p.day} de ${monthName(p.month)}?`;
			break;
	}
	switch (p.type) {
		case 'weekday':
		case 'week-first':
		case 'week-position':
			return `Di los días de la semana en orden: ${weekInOrder}.`;
		case 'month-shift':
		case 'month-position':
			return 'Di los meses en orden, empezando por enero.';
		case 'month-days':
			return KNUCKLES;
		case 'season':
			return 'Piensa en qué estación empieza antes de esa fecha.';
		case 'grid-weekday':
			return `Busca el ${p.date} en el calendario y sube por su columna hasta el nombre del día.`;
		case 'grid-count':
			return `Busca la columna de los ${weekdays(p.day)} y cuenta sus números.`;
		case 'date-shift':
			return `Cuenta ${dias(p.shift)} desde mañana, de uno en uno.`;
	}
}

export function workedCalendar(p: CalendarProblem): string {
	const c = answerOf(p);
	switch (p.type) {
		case 'weekday': {
			const sign = Math.sign(p.shift);
			if (!p.today) return `${p.shift > 0 ? 'Después' : 'Antes'} del ${dayName(p.from)} va el ${dayName(c)}.`;
			const walk = Array.from({ length: Math.abs(p.shift) }, (_, i) => `${dayName(p.from + sign * (i + 1))} (${i + 1})`);
			const end = `${p.shift > 0 ? 'Será' : 'Fue'} ${dayName(c)}.`;
			return `Hoy es ${dayName(p.from)}. Contamos ${dias(Math.abs(p.shift))} hacia ${p.shift > 0 ? 'delante' : 'atrás'}, sin contar hoy: ${list(walk)}. ${end}`;
		}
		case 'week-first':
			return `La semana empieza el lunes: ${weekInOrder}.`;
		case 'week-position':
			return `Contamos desde el lunes: ${list(WEEKDAYS.slice(0, p.day + 1).map((d, i) => `${d} ${i + 1}`))}. El ${dayName(p.day)} va en el lugar ${c}.`;
		case 'month-shift':
			return `Los meses en orden: ${monthName(p.month - 1)}, ${monthName(p.month)}, ${monthName(p.month + 1)}. ${p.shift > 0 ? 'Después' : 'Antes'} de ${monthName(p.month)} va ${monthName(c)}.`;
		case 'month-position':
			return `Contamos desde enero: ${list(MONTHS.slice(0, p.month).map((m, i) => `${m} ${i + 1}`))}. ${cap(monthName(p.month))} es el mes ${c}.`;
		case 'month-days':
			if (p.month === 2) return `${p.year} ${isLeap(p.year) ? 'es' : 'no es'} bisiesto, así que febrero de ${p.year} tiene ${c} días.`;
			return `${cap(monthName(p.month))} tiene ${c} días. ${KNUCKLES}`;
		case 'season': {
			const next = (c + 1) % 4;
			return `El ${p.day} de ${monthName(p.month)} cae entre ${SEASON_DATE(c)} y ${SEASON_DATE(next)}, más o menos: es ${SEASONS[c].name}.`;
		}
		case 'grid-weekday':
			return `El 1 de ${monthName(p.month)} de ${p.year} es ${dayName(weekday(p.year, p.month, 1))}. El ${p.date} está en la columna del ${dayName(c)}: es ${dayName(c)}.`;
		case 'grid-count': {
			const dates = Array.from({ length: daysInMonth(p.year, p.month) }, (_, i) => i + 1).filter((d) => weekday(p.year, p.month, d) === p.day);
			return `En la columna de los ${weekdays(p.day)} están los días ${list(dates)}. En ${monthName(p.month)} de ${p.year} hay ${countWeekday(p.year, p.month, p.day)} ${weekdays(p.day)}.`;
		}
		case 'date-shift': {
			const walk = Array.from({ length: p.shift }, (_, i) => `${p.date + i + 1} (${i + 1})`);
			return `Hoy es ${p.date}. Contamos ${dias(p.shift)} desde mañana: ${list(walk)}. Será el día ${c}.`;
		}
	}
}

/**
 * The calendar (M5): days of the week, ayer-hoy-mañana, months, seasons and reading a monthly calendar.
 * Answers are option values (weekday, month, season, days) or typed whole numbers. No written work.
 */
export const calendar: Activity<CalendarProblem, CalendarDemo, null> = {
	id: 'calendar',
	mistakes: CALENDAR_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectCalendar,
	diagnose: (p, { answer }) => diagnoseCalendar(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as CalendarMistake),
	worked: workedCalendar,
	demoNeedsDone: () => true,
	checkInText: 'Lee y responde.'
};
