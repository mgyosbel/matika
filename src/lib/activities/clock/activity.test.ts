import { describe, expect, it } from 'vitest';
import { CLOCK_MISTAKES, handsOf, setHands, type ClockProblem, type Hands } from '$lib/math/clock';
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
		expect(clock.worked({ type: 'set', time: { h: 1, m: 0 }, show: 'phrase' })).toBe(
			'La una en punto (1:00): la aguja larga, en el 12; la aguja corta, en el 1.'
		);
	});

	it('hints at the mistake made', () => {
		expect(hint(read(3, 45), handsOf({ h: 2, m: 45 }))).toMatch(/^«Menos cuarto» se dice con la hora que va a llegar/);
		expect(hint({ type: 'set', time: { h: 2, m: 30 }, show: 'phrase' }, setHands(6, 2))).toMatch(/^Has cambiado las agujas/);
		expect(hint({ type: 'pick', time: { h: 2, m: 30 }, show: 'phrase', options: [] }, { hour: 60, minute: 180 })).toMatch(/ya no está en su número/);
		expect(hint(read(2, 30), handsOf({ h: 3, m: 30 }))).toMatch(/la hora es la del número que ya ha pasado/);
	});
});

describe('clock Activity in 5-minute steps (M4)', () => {
	const r5 = (h: number, m: number): ClockProblem => ({ type: 'read', time: { h, m }, options: [{ h, m }], fives: true });
	const hint5 = (p: ClockProblem, answer: Hands) => hint(p, answer);

	it('works examples out by counting the long hand in fives', () => {
		expect(clock.worked(r5(2, 50))).toBe(
			'Son las tres menos diez (2:50): la aguja larga, en el 10; la aguja corta, entre el 2 y el 3, más cerca del 3. De 5 en 5 desde el 12, la aguja larga marca 50 minutos.'
		);
		expect(clock.worked(r5(1, 10))).toBe(
			'Es la una y diez (1:10): la aguja larga, en el 2; la aguja corta, entre el 1 y el 2, más cerca del 1. De 5 en 5 desde el 12, la aguja larga marca 10 minutos.'
		);
		expect(clock.worked(r5(4, 0))).toBe('Son las cuatro en punto (4:00): la aguja larga, en el 12; la aguja corta, en el 4.');
	});

	it('hints at the M4 mistakes', () => {
		expect(hint5(r5(2, 50), handsOf({ h: 3, m: 10 }))).toMatch(/«menos»/);
		expect(hint5(r5(3, 50), handsOf({ h: 4, m: 50 }))).toMatch(/^Pasada la media/);
		expect(hint5(r5(3, 50), handsOf({ h: 4, m: 50 }))).toMatch(/aún no ha llegado/);
		expect(hint5(r5(3, 50), handsOf({ h: 2, m: 50 }))).toMatch(/^Con «menos» se dice la hora que va a llegar/);
		expect(hint5(r5(3, 15), handsOf({ h: 3, m: 3 }))).toMatch(/^El número al que apunta la aguja larga no son los minutos/);
		expect(hint5(r5(3, 20), handsOf({ h: 3, m: 25 }))).toMatch(/de 5 en 5/);
		expect(hint5({ type: 'pick', time: { h: 3, m: 10 }, show: 'phrase', options: [], fives: true }, { hour: 90, minute: 60 })).toMatch(
			/^La aguja corta solo está justo en un número a la hora en punto/
		);
	});

	it('words the «menos» hint for digits on a digit-only display', () => {
		const digits: ClockProblem = { type: 'digital', time: { h: 2, m: 50 }, options: [{ h: 2, m: 50 }], fives: true };
		const h = hint5(digits, handsOf({ h: 3, m: 10 }));
		expect(h).toMatch(/^En el reloj digital/);
		expect(h).not.toMatch(/«menos»|«y»/);
		const set: ClockProblem = { type: 'set', time: { h: 2, m: 50 }, show: 'digital', fives: true };
		expect(hint5(set, setHands(3, 2))).toMatch(/^En el reloj digital, 2:50/);
	});

	it('offers a Refuerzo that walks the long hand in fives up to the time', () => {
		const r = clock.refuerzo!(r5(3, 20));
		expect(r).toMatchObject({ kind: 'explore', widget: { type: 'times', times: [0, 5, 10, 15, 20].map((m) => ({ h: 3, m })) } });
		expect(r!.text).toMatch(/de 5 en 5/);
	});
});

describe('clock hints', () => {
	it('has a non-empty hint for every mistake, with or without fives, at every support level', () => {
		const ps: ClockProblem[] = [
			read(3, 45),
			{ type: 'read', time: { h: 3, m: 50 }, options: [], fives: true },
			{ type: 'set', time: { h: 2, m: 50 }, show: 'digital', fives: true },
			{ type: 'pick', time: { h: 1, m: 15 }, show: 'phrase', options: [] }
		];
		for (const p of ps)
			for (const m of CLOCK_MISTAKES)
				for (const s of ['guided', 'independent', 'paper'] as const) expect(clock.hint(p, m, s).length, `${m} ${JSON.stringify(p)}`).toBeGreaterThan(20);
	});
});
