import type { Activity, Step } from '$lib/engine/types';
import {
	CLOCK_MISTAKES,
	diagnoseClock,
	digital,
	handsOf,
	isCorrectClock,
	nextHour,
	numberAt,
	phrase,
	type ClockMistake,
	type ClockProblem,
	type ClockTime,
	type Hands
} from '$lib/math/clock';

/**
 * Demo Widgets, played one tap at a time: `hands` points out the short hour hand and then the long
 * minute hand on one time; `times` steps a clock through times, saying each one, with the minutes
 * written round the clock when `fives`.
 */
export type ClockDemo = { type: 'hands'; time: ClockTime } | { type: 'times'; times: ClockTime[]; fives?: true };

export type ClockStep = Step<ClockProblem, ClockDemo>;

export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** «Son las tres y media», «Es la una en punto». */
export const itIs = (t: ClockTime) => `${phrase(t).startsWith('la una') ? 'Es' : 'Son'} ${phrase(t)}`;

/** The number the long hand points at: 12, 3, 6 or 9 in M3, any number in M4. */
export const minuteNumber = (t: ClockTime) => numberAt(t.m);

/** Where the short hand is, said for a child. */
export function hourPlace({ h, m }: ClockTime): string {
	switch (m) {
		case 0:
			return `en el ${h}`;
		case 15:
			return `un poco pasado el ${h}`;
		case 30:
			return `justo entre el ${h} y el ${nextHour(h)}`;
		case 45:
			return `casi en el ${nextHour(h)}`;
	}
	return `entre el ${h} y el ${nextHour(h)}, más cerca del ${m < 30 ? h : nextHour(h)}`;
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

const COUNT_FIVES = 'Cuenta de 5 en 5 desde el 12 hasta la aguja larga: en el 1 son 5 minutos, en el 2 son 10, en el 3 son 15…';

/** True when the time is shown or answered only in digits, where «y» and «menos» are never said. */
const digitsOnly = (p: ClockProblem) => p.type === 'digital' || ((p.type === 'set' || p.type === 'pick') && p.show === 'digital');

/** M4's own mistakes, only diagnosed on problems with `fives`. */
type FivesMistake = 'clock:menos-as-y' | 'clock:hour-past-half' | 'clock:hour-past-half-next' | 'clock:hour-past-half-prev' | 'clock:number-as-minutes';

function hintFivesOnly(p: ClockProblem, m: FivesMistake): string {
	switch (m) {
		case 'clock:menos-as-y':
			if (digitsOnly(p))
				return `En el reloj digital, ${digital(p.time)} son ${p.time.m} minutos después de las ${p.time.h} en punto: cuenta de 5 en 5 desde el 12 hacia delante, y la aguja larga llega al ${numberAt(p.time.m)}.`;
			return 'Mientras la aguja larga baja del 12 al 6, se dice «y» con la hora que ha pasado. Cuando sube del 6 al 12, se dice «menos» con la hora que va a llegar: los minutos que le faltan para llegar al 12.';
		case 'clock:hour-past-half':
			return 'Pasada la media, la aguja corta está cerca del número siguiente. Con «menos» se dice la hora de ese número que va a llegar; en el reloj digital, la hora es la del número que ya ha pasado.';
		case 'clock:hour-past-half-next':
			return 'Pasada la media, la aguja corta está cerca del número siguiente, pero aún no ha llegado: la hora del reloj digital es la del número que ya ha pasado.';
		case 'clock:hour-past-half-prev':
			return 'Con «menos» se dice la hora que va a llegar: pasada la media, la aguja corta está cerca de ese número siguiente.';
		case 'clock:number-as-minutes':
			return `El número al que apunta la aguja larga no son los minutos. ${COUNT_FIVES}`;
	}
}

/** M4's hints, where they differ from M3's. */
function hintFives(p: ClockProblem, m: ClockMistake): string | null {
	switch (m) {
		case 'clock:menos-as-y':
		case 'clock:hour-past-half':
		case 'clock:hour-past-half-next':
		case 'clock:hour-past-half-prev':
		case 'clock:number-as-minutes':
			return hintFivesOnly(p, m);
		case 'clock:minute-hand':
			return `Mira bien la aguja larga y fina: marca los minutos. ${COUNT_FIVES}`;
		case 'clock:hour-on-number':
			return 'La aguja corta solo está justo en un número a la hora en punto. Con los minutos, avanza poco a poco hacia el número siguiente.';
	}
	return null;
}

function hintFor(p: ClockProblem, m: ClockMistake): string {
	const five = p.fives ? hintFives(p, m) : null;
	if (five) return five;
	return hintQuarters(p, m);
}

/** M3's hints, and the fallback for M4's mistakes on a problem without `fives`, which are never diagnosed there. */
function hintQuarters(p: ClockProblem, m: ClockMistake): string {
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
		// Only diagnosed for M4 problems, whose hints come first.
		case 'clock:menos-as-y':
		case 'clock:hour-past-half':
		case 'clock:hour-past-half-next':
		case 'clock:hour-past-half-prev':
		case 'clock:number-as-minutes':
			return hintFivesOnly(p, m);
	}
}

export function workedClock(p: ClockProblem): string {
	const t = p.time;
	const hands = `la aguja larga, en el ${minuteNumber(t)}; la aguja corta, ${hourPlace(t)}`;
	const count = p.fives && t.m ? ` De 5 en 5 desde el 12, la aguja larga marca ${t.m} minutos.` : '';
	return (p.type === 'set' ? `${cap(phrase(t))} (${digital(t)}): ${hands}.` : `${itIs(t)} (${digital(t)}): ${hands}.`) + count;
}

/** The quarter hours from the last en punto up to the time, so the hands are watched moving to it. */
export function walkTo(t: ClockTime): ClockTime[] {
	if (t.m === 0) return [0, 15, 30, 45].map((m) => ({ h: ((t.h + 10) % 12) + 1, m })).concat([t]);
	return Array.from({ length: t.m / 15 + 1 }, (_, i) => ({ h: t.h, m: i * 15 }));
}

/** M4: the long hand from the en punto up to the time, 5 minutes at a time. */
export const walkFives = (t: ClockTime): ClockTime[] => (t.m === 0 ? walkTo(t) : Array.from({ length: t.m / 5 + 1 }, (_, i) => ({ h: t.h, m: i * 5 })));

function refuerzo(p: ClockProblem): ClockStep {
	if (p.fives)
		return {
			kind: 'explore',
			text: `Toca «Siguiente» y cuenta de 5 en 5 mientras la aguja larga avanza hasta ${phrase(p.time)}. Mira también la corta: se mueve despacio.`,
			widget: { type: 'times', times: walkFives(p.time), fives: true }
		};
	return {
		kind: 'explore',
		text: `Toca «Siguiente» y mira cómo se mueven las dos agujas hasta ${phrase(p.time)}. La corta también se mueve, despacio.`,
		widget: { type: 'times', times: walkTo(p.time) }
	};
}

/**
 * La hora (M3) and El reloj (M4, in 5-minute steps): reading and setting an analogue clock at en punto, y cuarto, y media and menos cuarto,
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
