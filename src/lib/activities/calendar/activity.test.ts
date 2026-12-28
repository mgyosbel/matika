import { describe, expect, it } from 'vitest';
import type { CalendarProblem } from '$lib/math/calendar';
import { calendar, entryText, label, options, question } from './activity';

const hint = (p: CalendarProblem, answer: number) => calendar.hint(p, calendar.diagnose(p, { support: 'independent', work: null, answer }), 'independent');

describe('calendar Activity', () => {
	it('asks with el lunes, lowercase names and singular or plural', () => {
		expect(question({ type: 'weekday', from: 1, shift: 1, today: false, options: [] })).toBe('¿Qué día va justo después del martes?');
		expect(question({ type: 'weekday', from: 3, shift: -1, today: true, options: [] })).toBe('Hoy es jueves. ¿Qué día fue ayer?');
		expect(question({ type: 'weekday', from: 0, shift: 2, today: true, options: [] })).toBe('Hoy es lunes. ¿Qué día será pasado mañana?');
		expect(question({ type: 'weekday', from: 0, shift: 4, today: true, options: [] })).toBe('Hoy es lunes. ¿Qué día será dentro de 4 días?');
		expect(question({ type: 'grid-count', year: 2027, month: 5, day: 6 })).toBe('¿Cuántos domingos hay en mayo?');
		expect(question({ type: 'grid-count', year: 2027, month: 5, day: 0 })).toBe('¿Cuántos lunes hay en mayo?');
		expect(question({ type: 'month-days', month: 2, year: 2028, options: [] })).toBe('¿Cuántos días tiene febrero de 2028?');
		expect(question({ type: 'date-shift', year: 2027, month: 5, date: 14, shift: 3 })).toBe('Hoy es 14 de mayo. ¿Qué día del mes será dentro de 3 días?');
	});

	it('labels options by value and types the rest', () => {
		expect(options({ type: 'week-first', options: [0, 3, 6] })!.map((o) => o.label)).toEqual(['lunes', 'jueves', 'domingo']);
		expect(label({ type: 'season', month: 1, day: 1, options: [] }, 2)).toBe('otoño');
		expect(options({ type: 'week-position', day: 2 })).toBeNull();
		expect(entryText({ type: 'month-position', month: 8 })).toBe('Número:');
	});

	it('works examples out step by step', () => {
		expect(calendar.worked({ type: 'weekday', from: 4, shift: 3, today: true, options: [] })).toBe(
			'Hoy es viernes. Contamos 3 días hacia delante, sin contar hoy: sábado (1), domingo (2) y lunes (3). Será lunes.'
		);
		expect(calendar.worked({ type: 'month-days', month: 2, year: 2028, options: [] })).toBe('2028 es bisiesto, así que febrero de 2028 tiene 29 días.');
		expect(calendar.worked({ type: 'season', month: 1, day: 10, options: [] })).toContain('entre el 21 de diciembre y el 21 de marzo');
		expect(calendar.worked({ type: 'grid-weekday', year: 2027, month: 5, date: 14, options: [] })).toBe(
			'El 1 de mayo de 2027 es sábado. El 14 está en la columna del viernes: es viernes.'
		);
		expect(calendar.worked({ type: 'grid-count', year: 2027, month: 5, day: 0 })).toContain('los días 3, 10, 17, 24 y 31');
	});

	it('hints truly in both directions', () => {
		expect(hint({ type: 'weekday', from: 3, shift: 1, today: true, options: [] }, 3)).toBe('Ese día es hoy. Mañana es el día que va justo después de hoy.');
		expect(hint({ type: 'weekday', from: 3, shift: -1, today: true, options: [] }, 3)).toBe('Ese día es hoy. Ayer es el día que va justo antes de hoy.');
		expect(hint({ type: 'weekday', from: 3, shift: 1, today: true, options: [] }, 2)).toBe('Ese día va antes de hoy. Mañana va después de hoy.');
		expect(hint({ type: 'weekday', from: 3, shift: -2, today: true, options: [] }, 5)).toBe('Ese día va después de hoy. Anteayer va antes de hoy.');
		expect(hint({ type: 'month-shift', month: 1, shift: -1, options: [] }, 2)).toBe('Ese mes va después de enero. Te preguntan por el que va justo antes.');
		expect(hint({ type: 'week-first', options: [0, 6] }, 6)).toMatch(/^En España la semana empieza el lunes/);
		expect(hint({ type: 'date-shift', year: 2027, month: 5, date: 14, shift: 3 }, 16)).toBe('No cuentes hoy. Empieza a contar por mañana, el 15: ese es el 1.');
	});
});
