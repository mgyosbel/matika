import type { Activity, Step } from '$lib/engine/types';
import {
	CLOCK_MISTAKES,
	diagnoseClock,
	digital,
	handsOf,
	isCorrectClock,
	nextHour,
	phrase,
	type ClockMistake,
	type ClockProblem,
	type ClockTime,
	type Hands
} from '$lib/math/clock';

/**
 * Demo Widgets, played one tap at a time: `hands` points out the short hour hand and then the long
 * minute hand on one time; `times` steps a clock through times, saying each one.
 */
export type ClockDemo = { type: 'hands'; time: ClockTime } | { type: 'times'; times: ClockTime[] };

export type ClockStep = Step<ClockProblem, ClockDemo>;

export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** «Son las tres y media», «Es la una en punto». */
export const itIs = (t: ClockTime) => `${phrase(t).startsWith('la una') ? 'Es' : 'Son'} ${phrase(t)}`;

/** The number the long hand points at: 12, 3, 6 or 9. */
export const minuteNumber = (t: ClockTime) => (t.m === 0 ? 12 : t.m / 5);

/** Where the short hand is, said for a child. */
export function hourPlace({ h, m }: ClockTime): string {
	switch (m) {
		case 0:
			return `en el ${h}`;
		case 15:
			return `un poco pasado el ${h}`;
		case 30:
			return `justo entre el ${h} y el ${nextHour(h)}`;
		default:
			return `casi en el ${nextHour(h)}`;
	}
}

/** The question the Learner answers, shown and read aloud. */
export function question(p: ClockProblem): string {
	switch (p.type) {
		case 'read':
			return '¿Qué hora es?';
		case 'digital':
			return '¿Qué reloj digital marca la misma hora?';
		case 'set':
			return p.show === 'phrase' ? `Pon el reloj a ${phrase(p.time)}.` : 'Pon el reloj a la hora del reloj digital.';
		case 'pick':
			return p.show === 'phrase' ? `¿Qué reloj marca ${phrase(p.time)}?` : '¿Qué reloj marca la hora del reloj digital?';
	}
}

/** The answer buttons: a time in words or digits, or a clock face to choose. */
export type ClockOption = { hands: Hands; label?: string };

export function options(p: ClockProblem): ClockOption[] | null {
	switch (p.type) {
		case 'read':
			return p.options.map((t) => ({ hands: handsOf(t), label: phrase(t) }));
		case 'digital':
			return p.options.map((t) => ({ hands: handsOf(t), label: digital(t) }));
		case 'pick':
			return p.options.map((hands) => ({ hands }));
		case 'set':
			return null;
	}
}

const QUARTER_WORDS = 'En el 12 es en punto, en el 3 y cuarto, en el 6 y media y en el 9 menos cuarto.';

function hintFor(p: ClockProblem, m: ClockMistake): string {
	const { h } = p.time;
	switch (m) {
		case 'clock:swapped-hands':
			return 'Has cambiado las agujas. La aguja corta y gruesa marca la hora; la larga y fina, los minutos.';
		case 'clock:menos-cuarto-hour':
			return `«Menos cuarto» se dice con la hora que va a llegar: falta un cuarto para que la aguja corta llegue a un número. A ${phrase(p.time)} la aguja corta está casi en el ${nextHour(h)}.`;
		case 'clock:hour-on-number':
			return p.time.m === 45
				? 'A menos cuarto la aguja corta aún no ha llegado a su número: está un poco antes.'
				: `A ${p.time.m === 30 ? 'y media' : 'y cuarto'} la aguja corta ya no está en su número: ha pasado de él y va camino del siguiente.`;
		case 'clock:hour-next':
			return 'Cuando la aguja corta está entre dos números, la hora es la del número que ya ha pasado, no la del que va a llegar.';
		case 'clock:minute-hand':
			return `Mira bien la aguja larga y fina: marca los minutos. ${QUARTER_WORDS}`;
		case 'clock:hour-hand':
			return 'Mira bien la aguja corta y gruesa: marca la hora.';
	}
}

export function workedClock(p: ClockProblem): string {
	const t = p.time;
	const hands = `la aguja larga, en el ${minuteNumber(t)}; la aguja corta, ${hourPlace(t)}`;
	return p.type === 'set' ? `${cap(phrase(t))} (${digital(t)}): ${hands}.` : `${itIs(t)} (${digital(t)}): ${hands}.`;
}

/** The quarter hours from the last en punto up to the time, so the hands are watched moving to it. */
export function walkTo(t: ClockTime): ClockTime[] {
	if (t.m === 0) return [0, 15, 30, 45].map((m) => ({ h: (t.h + 10) % 12 + 1, m })).concat([t]);
	return Array.from({ length: t.m / 15 + 1 }, (_, i) => ({ h: t.h, m: i * 15 }));
}

function refuerzo(p: ClockProblem): ClockStep {
	return {
		kind: 'explore',
		text: `Toca «Siguiente» y mira cómo se mueven las dos agujas hasta ${phrase(p.time)}. La corta también se mueve, despacio.`,
		widget: { type: 'times', times: walkTo(p.time) }
	};
}

/**
 * La hora (M3): reading and setting an analogue clock at en punto, y cuarto, y media and menos cuarto,
 * and matching it with a digital clock. Every answer is a pair of clock hands (`Hands`). No written work.
 */
export const clock: Activity<ClockProblem, ClockDemo, null, Hands> = {
	id: 'clock',
	mistakes: CLOCK_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p.time) + p.type,
	isCorrect: isCorrectClock,
	diagnose: (p, { answer }) => diagnoseClock(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as ClockMistake),
	worked: workedClock,
	demoNeedsDone: () => true,
	refuerzo,
	checkInText: 'Mira el reloj y responde.'
};
