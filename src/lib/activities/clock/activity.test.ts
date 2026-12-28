import { describe, expect, it } from 'vitest';
import { handsOf, setHands, type ClockProblem, type Hands } from '$lib/math/clock';
import { clock, options, question } from './activity';

const hint = (p: ClockProblem, answer: Hands) => clock.hint(p, clock.diagnose(p, { support: 'independent', work: null, answer }), 'independent');
const read = (h: number, m: number): ClockProblem => ({ type: 'read', time: { h, m }, options: [{ h, m }] });

describe('clock Activity', () => {
	it('asks in Spanish words, or with the digital clock', () => {
		expect(question(read(3, 30))).toBe('¿Qué hora es?');
		expect(question({ type: 'set', time: { h: 1, m: 15 }, show: 'phrase' })).toBe('Pon el reloj a la una y cuarto.');
		expect(question({ type: 'pick', time: { h: 3, m: 45 }, show: 'phrase', options: [] })).toBe('¿Qué reloj marca las cuatro menos cuarto?');
		expect(question({ type: 'set', time: { h: 1, m: 15 }, show: 'digital' })).toBe('Pon el reloj a la hora del reloj digital.');
	});

	it('labels read options in words and digital options in digits', () => {
		expect(options(read(1, 30))!.map((o) => o.label)).toEqual(['la una y media']);
		expect(options({ type: 'digital', time: { h: 9, m: 45 }, options: [{ h: 9, m: 45 }] })!.map((o) => o.label)).toEqual(['9:45']);
		expect(options({ type: 'set', time: { h: 9, m: 45 }, show: 'phrase' })).toBeNull();
	});

	it('works examples out from the two hands', () => {
		expect(clock.worked(read(2, 30))).toBe('Son las dos y media (2:30): la aguja larga, en el 6; la aguja corta, justo entre el 2 y el 3.');
		expect(clock.worked(read(12, 45))).toBe('Es la una menos cuarto (12:45): la aguja larga, en el 9; la aguja corta, casi en el 1.');
		expect(clock.worked({ type: 'set', time: { h: 1, m: 0 }, show: 'phrase' })).toBe('La una en punto (1:00): la aguja larga, en el 12; la aguja corta, en el 1.');
	});

	it('hints at the mistake made', () => {
		expect(hint(read(3, 45), handsOf({ h: 2, m: 45 }))).toMatch(/^«Menos cuarto» se dice con la hora que va a llegar/);
		expect(hint({ type: 'set', time: { h: 2, m: 30 }, show: 'phrase' }, setHands(6, 2))).toMatch(/^Has cambiado las agujas/);
		expect(hint({ type: 'pick', time: { h: 2, m: 30 }, show: 'phrase', options: [] }, { hour: 60, minute: 180 })).toMatch(/ya no está en su número/);
		expect(hint(read(2, 30), handsOf({ h: 3, m: 30 }))).toMatch(/la hora es la del número que ya ha pasado/);
	});
});
