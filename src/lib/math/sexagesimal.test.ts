import { describe, expect, it } from 'vitest';
import {
	diagnoseSexagesimal,
	formatMeasure,
	fromSmall,
	generateSexagesimal,
	isCorrectSexagesimal,
	measureWords,
	rightAnswer,
	SEXAGESIMAL_MISTAKES,
	toSmall,
	unitWord
} from './sexagesimal';

describe('sexagesimal formatting and arithmetic', () => {
	it('converts between big/small and total small units exactly', () => {
		expect(toSmall({ big: 2, small: 15 })).toBe(135);
		expect(fromSmall(135)).toEqual({ big: 2, small: 15 });
		expect(fromSmall(60)).toEqual({ big: 1, small: 0 });
		expect(fromSmall(0)).toEqual({ big: 0, small: 0 });
	});

	it('formats time and angle measures with Spain notation', () => {
		expect(formatMeasure('time', { big: 2, small: 15 })).toBe('2\u00a0h 15\u00a0min');
		expect(formatMeasure('time', { big: 1, small: 0 })).toBe('1\u00a0h');
		expect(formatMeasure('time', { big: 0, small: 45 })).toBe('45\u00a0min');
		expect(formatMeasure('angle', { big: 1, small: 35 })).toBe('1° 35′');
		expect(formatMeasure('angle', { big: 2, small: 0 })).toBe('2°');
		expect(formatMeasure('angle', { big: 0, small: 40 })).toBe('40′');
	});

	it('uses proper Spanish singular and plural words for TTS and aria-label', () => {
		expect(unitWord('angle', 'big', 1)).toBe('grado');
		expect(unitWord('angle', 'big', 60)).toBe('grados');
		expect(unitWord('angle', 'small', 1)).toBe('minuto');
		expect(unitWord('angle', 'small', 30)).toBe('minutos');
		expect(unitWord('time', 'big', 1)).toBe('hora');
		expect(unitWord('time', 'big', 2)).toBe('horas');
		expect(unitWord('time', 'tiny', 1)).toBe('segundo');
		expect(unitWord('time', 'tiny', 15)).toBe('segundos');
		expect(measureWords('time', { big: 1, small: 1 })).toBe('1 hora y 1 minuto');
		expect(measureWords('time', { big: 2, small: 15 })).toBe('2 horas y 15 minutos');
		expect(measureWords('angle', { big: 1, small: 35 })).toBe('1 grado y 35 minutos');
		expect(measureWords('angle', { big: 0, small: 40 })).toBe('40 minutos');
	});
});

describe('sexagesimal problems and diagnosis', () => {
	it('exposes unique prefixed mistake ids', () => {
		expect(SEXAGESIMAL_MISTAKES).toContain('sexagesimal:used-base-100');
		expect(SEXAGESIMAL_MISTAKES).toContain('sexagesimal:wrong-protractor-scale');
		expect(SEXAGESIMAL_MISTAKES).toContain('sexagesimal:forgot-carry-60');
		expect(SEXAGESIMAL_MISTAKES).toContain('sexagesimal:unknown');
		for (const id of SEXAGESIMAL_MISTAKES) {
			expect(id.startsWith('sexagesimal:')).toBe(true);
		}
	});

	it('diagnoses base-100 mistake on conversions', () => {
		const p = {
			type: 'convert' as const,
			domain: 'time' as const,
			fromUnit: 'big' as const,
			toUnit: 'small' as const,
			value: 3
		};
		expect(rightAnswer(p)).toBe(180);
		expect(isCorrectSexagesimal(p, 180)).toBe(true);
		expect(diagnoseSexagesimal(p, 300)).toBe('sexagesimal:used-base-100');
		expect(diagnoseSexagesimal(p, 120)).toBe('sexagesimal:unknown');
	});

	it('diagnoses wrong protractor scale (180 - deg)', () => {
		const p = {
			type: 'measure' as const,
			deg: 40,
			side: 'right' as const,
			options: [40, 50, 130, 140]
		};
		expect(rightAnswer(p)).toBe(40);
		expect(isCorrectSexagesimal(p, 40)).toBe(true);
		expect(diagnoseSexagesimal(p, 140)).toBe('sexagesimal:wrong-protractor-scale');
		expect(diagnoseSexagesimal(p, 50)).toBe('sexagesimal:unknown');
	});

	it('diagnoses forgot-carry-60 on addition and subtraction', () => {
		const addP = {
			type: 'calc' as const,
			domain: 'time' as const,
			op: 'add' as const,
			a: { big: 1, small: 40 },
			b: { big: 0, small: 35 },
			options: [75, 135, 115, 145]
		};
		expect(rightAnswer(addP)).toBe(135); // 2 h 15 min
		expect(diagnoseSexagesimal(addP, 75)).toBe('sexagesimal:forgot-carry-60'); // 1 h 15 min
		expect(diagnoseSexagesimal(addP, 115)).toBe('sexagesimal:used-base-100');

		const subP = {
			type: 'calc' as const,
			domain: 'angle' as const,
			op: 'sub' as const,
			a: { big: 2, small: 20 },
			b: { big: 0, small: 45 },
			options: [95, 155, 135, 85]
		};
		expect(rightAnswer(subP)).toBe(95); // 1° 35′
		expect(diagnoseSexagesimal(subP, 155)).toBe('sexagesimal:forgot-carry-60'); // 2° 35′
		expect(diagnoseSexagesimal(subP, 135)).toBe('sexagesimal:used-base-100');
	});

	it('generates valid problems across all types and domains', () => {
		for (let seed = 1; seed <= 40; seed++) {
			const c = generateSexagesimal(seed, { type: 'convert', domain: seed % 2 === 0 ? 'time' : 'angle' });
			expect(c.type).toBe('convert');
			expect(Number.isInteger(rightAnswer(c))).toBe(true);
			expect(rightAnswer(c)).toBeGreaterThan(0);

			const m = generateSexagesimal(seed, { type: 'measure' });
			expect(m.type).toBe('measure');
			if (m.type === 'measure') {
				expect(m.deg).not.toBe(90);
				expect(m.deg % 5).toBe(0);
				expect(m.options).toContain(m.deg);
				expect(m.options).toContain(180 - m.deg);
				expect(new Set(m.options).size).toBe(4);
			}

			const add = generateSexagesimal(seed, { type: 'calc', op: 'add', domain: 'time' });
			if (add.type === 'calc') {
				expect(add.a.small + add.b.small).toBeGreaterThanOrEqual(60);
				expect(add.options).toContain(rightAnswer(add));
				expect(new Set(add.options).size).toBe(4);
			}

			const sub = generateSexagesimal(seed, { type: 'calc', op: 'sub', domain: 'angle' });
			if (sub.type === 'calc') {
				expect(sub.a.small).toBeLessThan(sub.b.small);
				expect(sub.a.big).toBeGreaterThan(sub.b.big);
				expect(sub.options).toContain(rightAnswer(sub));
				expect(new Set(sub.options).size).toBe(4);
			}
		}
	});
});
