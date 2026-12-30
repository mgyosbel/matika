import { describe, expect, it } from 'vitest';
import { numberToSpanish, pickBestSpanishVoice, rankSpanishVoices, speechChunks, speechText, type VoiceLike } from './speech';

describe('numberToSpanish', () => {
	it('handles units, teens, twenties and tens', () => {
		expect(numberToSpanish(0)).toBe('cero');
		expect(numberToSpanish(1)).toBe('uno');
		expect(numberToSpanish(15)).toBe('quince');
		expect(numberToSpanish(16)).toBe('dieciséis');
		expect(numberToSpanish(21)).toBe('veintiuno');
		expect(numberToSpanish(22)).toBe('veintidós');
		expect(numberToSpanish(29)).toBe('veintinueve');
		expect(numberToSpanish(30)).toBe('treinta');
		expect(numberToSpanish(32)).toBe('treinta y dos');
		expect(numberToSpanish(99)).toBe('noventa y nueve');
	});

	it('handles hundreds, thousands and millions', () => {
		expect(numberToSpanish(100)).toBe('cien');
		expect(numberToSpanish(101)).toBe('ciento uno');
		expect(numberToSpanish(500)).toBe('quinientos');
		expect(numberToSpanish(742)).toBe('setecientos cuarenta y dos');
		expect(numberToSpanish(1000)).toBe('mil');
		expect(numberToSpanish(1234)).toBe('mil doscientos treinta y cuatro');
		expect(numberToSpanish(21000)).toBe('veintiún mil');
		expect(numberToSpanish(1000000)).toBe('un millón');
		expect(numberToSpanish(2000000)).toBe('dos millones');
		expect(numberToSpanish(21000000)).toBe('veintiún millones');
	});

	it('handles negative integers', () => {
		expect(numberToSpanish(-5)).toBe('menos cinco');
		expect(numberToSpanish(-23)).toBe('menos veintitrés');
	});
});

describe('speechText', () => {
	it('converts math symbols to Spanish words', () => {
		expect(speechText('3 + 4 = 7')).toBe('tres más cuatro es igual a siete');
		expect(speechText('10 − 3 = 7')).toBe('diez menos tres es igual a siete');
		expect(speechText('4 × 5 = 20')).toBe('cuatro por cinco es igual a veinte');
		expect(speechText('12 : 3 = 4')).toBe('doce entre tres es igual a cuatro');
		expect(speechText('12 ÷ 3 = 4')).toBe('doce entre tres es igual a cuatro');
		expect(speechText('5 < 8')).toBe('cinco menor que ocho');
		expect(speechText('9 > 2')).toBe('nueve mayor que dos');
		expect(speechText('50%')).toBe('cincuenta por ciento');
		expect(speechText('2,50 €')).toBe('dos coma cinco cero euros');
	});

	it('handles Spain grouped numbers and negative sign', () => {
		expect(speechText('12\u202f345')).toBe('doce mil trescientos cuarenta y cinco');
		expect(speechText('−3\u00a0°C')).toBe('menos tres grados');
		expect(speechText('5 cm²')).toBe('cinco centímetros cuadrados');
		expect(speechText('12 m²')).toBe('doce metros cuadrados');
	});
});

describe('speechChunks', () => {
	it('splits sentences and clauses while keeping non-empty chunks', () => {
		expect(speechChunks('¡Muy bien! Ahora suma 2 + 3, paso a paso.')).toEqual(['¡Muy bien!', 'Ahora suma dos más tres', 'paso a paso.']);
		expect(speechChunks('Casi.')).toEqual(['Casi.']);
		expect(speechChunks('   ')).toEqual([]);
	});
});

describe('voice ranking', () => {
	const v = (name: string, lang: string): VoiceLike => ({ name, lang });

	it('ranks es-ES before other es-* and Natural/Google/named before eSpeak', () => {
		const voices = [
			v('espeak Spanish', 'es-ES'),
			v('Google español de Estados Unidos', 'es-US'),
			v('Mónica', 'es-ES'),
			v('Microsoft Elvira Online (Natural) - Spanish (Spain)', 'es-ES'),
			v('Google español', 'es-ES'),
			v('Paulina', 'es-MX'),
			v('French', 'fr-FR')
		];

		const ranked = rankSpanishVoices(voices);
		expect(ranked.map((x) => x.name)).toEqual([
			'Microsoft Elvira Online (Natural) - Spanish (Spain)',
			'Google español',
			'Mónica',
			'Google español de Estados Unidos',
			'Paulina',
			'espeak Spanish'
		]);
	});

	it('prefers the explicit voice name when installed', () => {
		const voices = [v('Microsoft Elvira Online (Natural) - Spanish (Spain)', 'es-ES'), v('Mónica', 'es-ES')];
		expect(pickBestSpanishVoice(voices, 'Mónica')?.name).toBe('Mónica');
		expect(pickBestSpanishVoice(voices, 'NoExiste')?.name).toBe('Microsoft Elvira Online (Natural) - Spanish (Spain)');
		expect(pickBestSpanishVoice(voices)?.name).toBe('Microsoft Elvira Online (Natural) - Spanish (Spain)');
	});
});
