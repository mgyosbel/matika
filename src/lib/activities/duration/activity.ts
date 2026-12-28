import type { Activity, Step } from '$lib/engine/types';
import { digital, phrase, type ClockTime } from '$lib/math/clock';
import {
	DURATION_MISTAKES,
	diagnoseDuration,
	dur,
	durWords,
	isCorrectDuration,
	minutesOf,
	rightAnswer,
	THINGS,
	TIME_UNITS,
	timeAt,
	type DurationMistake,
	type DurationProblem,
	type Story
} from '$lib/math/duration';

/**
 * Demo Widget: a clock and an empty time line counting on from one time to another (minutes from
 * 0:00), whole hours first and then 5 minutes a tap; `fives` counts 5 minutes a tap all the way.
 */
export type DurationDemo = { type: 'count'; from: number; to: number; fives?: true };

export type DurationStep = Step<DurationProblem, DurationDemo>;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** «las 10:45», «la 1:30». */
export const atTime = (t: ClockTime) => `${t.h === 1 ? 'la' : 'las'} ${digital(t)}`;
const said = (t: ClockTime, words?: boolean) => (words ? phrase(t) : atTime(t));

/** Who or what the story is about, for the start-and-end stories. */
const SUBJECT: Record<Exclude<Story, 'receta'>, string> = { partido: 'El partido', clase: 'La clase de música', pelicula: 'La película' };

export function question(p: DurationProblem): string {
	switch (p.type) {
		case 'elapsed':
			if (p.story === 'receta') return `Metemos el bizcocho en el horno a ${atTime(p.from)} y lo sacamos a ${atTime(p.to)}. ¿Cuánto tiempo está en el horno?`;
			if (p.story) return `${SUBJECT[p.story]} empieza a ${atTime(p.from)} y termina a ${atTime(p.to)}. ¿Cuánto dura?`;
			return `¿Cuánto tiempo pasa desde ${said(p.from, p.words)} hasta ${said(p.to, p.words)}?`;
		case 'end':
			if (p.story === 'receta') return `Metemos el bizcocho en el horno a ${atTime(p.from)}. Tiene que estar ${durWords(p.minutes)}. ¿A qué hora lo sacamos?`;
			if (p.story) return `${SUBJECT[p.story]} empieza a ${atTime(p.from)} y dura ${durWords(p.minutes)}. ¿A qué hora termina?`;
			return `Empieza a ${atTime(p.from)} y dura ${durWords(p.minutes)}. ¿A qué hora termina?`;
		case 'start':
			if (p.story === 'receta') return `Sacamos el bizcocho del horno a ${atTime(p.to)}. Ha estado ${durWords(p.minutes)}. ¿A qué hora lo metimos?`;
			if (p.story) return `${SUBJECT[p.story]} termina a ${atTime(p.to)} y ha durado ${durWords(p.minutes)}. ¿A qué hora empezó?`;
			return `Termina a ${atTime(p.to)} y ha durado ${durWords(p.minutes)}. ¿A qué hora empezó?`;
		case 'convert':
			return p.what === 'h-min'
				? `¿Cuántos minutos son ${durWords(p.n * 60 + p.m)}?`
				: `¿Cuántos segundos son ${p.n === 1 ? '1 minuto' : `${p.n} minutos`}${p.m ? ` y ${p.m} segundos` : ''}?`;
		case 'split':
			return `¿Cuántas horas y minutos son ${p.minutes} minutos?`;
		case 'unit':
			return `¿Cuánto dura, más o menos, ${THINGS[p.thing].name}?`;
	}
}

const unitLabel = (n: number, unit: number) => `${n} ${n === 1 ? TIME_UNITS[unit].slice(0, -1) : TIME_UNITS[unit]}`;

/** The multiple-choice labels by answer value, or null when the answer is typed. */
export function options(p: DurationProblem): { label: string; value: number }[] | null {
	switch (p.type) {
		case 'elapsed':
		case 'split':
			return p.options.map((value) => ({ label: dur(value), value }));
		case 'end':
		case 'start':
			return p.options.map((value) => ({ label: digital(timeAt(value)), value }));
		case 'unit':
			return p.options.map((value) => ({ label: unitLabel(THINGS[p.thing].n, value), value }));
		case 'convert':
			return null;
	}
}

/** The written sum beside the Keypad: «2 h =», «1 min y 30 s =». */
export const convertText = (p: Extract<DurationProblem, { type: 'convert' }>) =>
	p.what === 'h-min' ? `${dur(p.n * 60 + p.m)} =` : `${p.n}\u00a0min${p.m ? ` y ${p.m}\u00a0s` : ''} =`;

const COUNT_ON = 'primero las horas enteras y luego de 5 en 5 minutos';
const UNITS_SIZE = 'Un segundo es muy poco: lo que dura una palmada. Un minuto son 60 segundos. Una hora son 60 minutos.';

function hintFor(p: DurationProblem, mistake: DurationMistake): string {
	const back = p.type === 'start';
	switch (mistake) {
		case 'duration:base-100':
			return `Una hora tiene 60 minutos, no 100: no restes las horas como números normales. Cuenta desde la hora de empezar: ${COUNT_ON}.`;
		case 'duration:hours-only':
			if (p.type === 'end' || p.type === 'start') return `Has contado solo las horas. Cuenta también los ${p.minutes % 60} minutos que faltan.`;
			return `No mires solo las horas: los minutos también cuentan. Cuenta desde la hora de empezar: ${COUNT_ON}.`;
		case 'duration:no-carry':
			return back
				? 'Al contar hacia atrás y pasar por la hora en punto, la hora baja una: antes de las 9:00 van las 8:55.'
				: 'Al contar hacia delante y pasar por la hora en punto, la hora sube una: después de las 8:55 vienen las 9:00.';
		case 'duration:swapped':
			return back
				? 'Te preguntan cuándo empezó: tiene que ser antes de la hora de terminar. Cuenta hacia atrás.'
				: 'Te preguntan cuándo termina: tiene que ser después de la hora de empezar. Cuenta hacia delante.';
		case 'duration:hundred':
			return p.type === 'convert' && p.what === 'min-s'
				? '1 minuto son 60 segundos, no 100. Cuenta de 60 en 60.'
				: p.type === 'split'
					? '1 hora son 60 minutos, no 100. Quita 60 minutos por cada hora: lo que sobra son los minutos.'
					: '1 hora son 60 minutos, no 100. Cuenta de 60 en 60.';
		case 'duration:wrong-unit':
			return `Piensa cuánto tarda de verdad. ${UNITS_SIZE}`;
		case 'duration:count-on':
			if (p.type === 'end') return `Cuenta hacia delante desde ${atTime(p.from)}: ${COUNT_ON}.`;
			if (p.type === 'start') return `Cuenta hacia atrás desde ${atTime(p.to)}: ${COUNT_ON}.`;
			return `Cuenta desde la hora de empezar hasta la de terminar: ${COUNT_ON}.`;
		case 'duration:convert':
			if (p.type === 'split') return 'Quita 60 minutos por cada hora: lo que sobra son los minutos.';
			return p.type === 'convert' && p.what === 'min-s'
				? '1 minuto son 60 segundos. Cuenta de 60 en 60 y suma los segundos que sobran.'
				: '1 hora son 60 minutos. Cuenta de 60 en 60 y suma los minutos que sobran.';
	}
}

/** «1 hora hasta las 10:50, y 30 minutos más hasta las 11:20». */
function countOn(from: number, to: number, back = false): string {
	const sign = back ? -1 : 1;
	const total = Math.abs(to - from);
	const h = Math.floor(total / 60) * 60;
	const m = total % 60;
	const mid = from + sign * h;
	const parts = [];
	if (h) parts.push(`${durWords(h)} hasta ${atTime(timeAt(mid))}`);
	if (m) parts.push(`${h ? `y ${durWords(m)} más` : durWords(m)} hasta ${atTime(timeAt(to))}`);
	return parts.join(', ');
}

export function workedDuration(p: DurationProblem): string {
	switch (p.type) {
		case 'elapsed': {
			const n = rightAnswer(p);
			return `Desde ${atTime(p.from)} contamos ${countOn(minutesOf(p.from), minutesOf(p.to))}. En total, ${durWords(n)}: ${dur(n)}.`;
		}
		case 'end': {
			const end = rightAnswer(p);
			return `Desde ${atTime(p.from)} contamos hacia delante ${countOn(minutesOf(p.from), end)}. Termina a ${atTime(timeAt(end))}.`;
		}
		case 'start': {
			const start = rightAnswer(p);
			return `Desde ${atTime(p.to)} contamos hacia atrás ${countOn(minutesOf(p.to), start, true)}. Empezó a ${atTime(timeAt(start))}.`;
		}
		case 'convert': {
			const [big, small] = p.what === 'h-min' ? (['hora', 'minutos'] as const) : (['minuto', 'segundos'] as const);
			const sixties = Array.from({ length: p.n }, () => 60).join(' + ');
			const whole = p.n * 60;
			const head = p.n === 1 ? `1 ${big} son 60 ${small}` : `1 ${big} son 60 ${small}, así que ${p.n} ${big}s son ${sixties} = ${whole} ${small}`;
			return p.m ? `${head}. Y ${p.m} ${small} más: ${whole} + ${p.m} = ${whole + p.m} ${small}.` : `${head}.`;
		}
		case 'split': {
			const h = Math.floor(p.minutes / 60);
			const m = p.minutes % 60;
			const steps = Array.from({ length: h }, (_, i) => `${(i + 1) * 60} minutos ${i ? 'son 2 horas' : 'son 1 hora'}`).join('; ');
			return `${steps}. De ${p.minutes} minutos sobran ${durWords(m)}: ${dur(p.minutes)}.`;
		}
		case 'unit': {
			const t = THINGS[p.thing];
			return `${cap(t.name)} dura unos ${unitLabel(t.n, t.unit)}. ${UNITS_SIZE}`.replace('unos 1 ', 'más o menos 1 ');
		}
	}
}

function refuerzo(p: DurationProblem): DurationStep | null {
	switch (p.type) {
		case 'elapsed':
			return {
				kind: 'explore',
				text: `Toca «Siguiente» y cuenta desde ${atTime(p.from)} hasta ${atTime(p.to)}: ${COUNT_ON}.`,
				widget: { type: 'count', from: minutesOf(p.from), to: minutesOf(p.to) }
			};
		case 'end':
			return {
				kind: 'explore',
				text: `Toca «Siguiente» y cuenta ${durWords(p.minutes)} desde ${atTime(p.from)}: ${COUNT_ON}.`,
				widget: { type: 'count', from: minutesOf(p.from), to: rightAnswer(p) }
			};
		case 'start':
			return {
				kind: 'explore',
				text: `Toca «Siguiente» y mira: desde la hora de empezar, la aguja cuenta ${durWords(p.minutes)} y llega a ${atTime(p.to)}.`,
				widget: { type: 'count', from: rightAnswer(p), to: minutesOf(p.to) }
			};
		case 'convert':
			if (p.what === 'min-s') return { kind: 'explore', text: 'Cuenta despacio hasta 60: eso es 1 minuto, 60 segundos. 2 minutos son 60 + 60 = 120 segundos.' };
			return { kind: 'explore', text: 'Toca «Siguiente» y cuenta de 5 en 5: la aguja larga da una vuelta entera en 1 hora, 60 minutos.', widget: { type: 'count', from: 180, to: 240, fives: true } };
		case 'split':
			return { kind: 'explore', text: 'Toca «Siguiente» y cuenta de 5 en 5: la aguja larga da una vuelta entera en 1 hora, 60 minutos.', widget: { type: 'count', from: 180, to: 240, fives: true } };
		case 'unit':
			return { kind: 'explore', text: UNITS_SIZE };
	}
}

/**
 * Duración (M10): how long things last in seconds, minutes and hours, elapsed time by counting on,
 * start and end times, and changing hours to minutes. Answers are minutes, times as minutes from 0:00,
 * typed numbers, or a unit index. No written work.
 */
export const duration: Activity<DurationProblem, DurationDemo, null> = {
	id: 'duration',
	mistakes: DURATION_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectDuration,
	diagnose: (p, { answer }) => diagnoseDuration(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as DurationMistake),
	worked: workedDuration,
	demoNeedsDone: () => true,
	refuerzo,
	checkInText: 'Lee bien y responde.'
};
