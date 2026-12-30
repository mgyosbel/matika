export interface VoiceLike {
	name: string;
	lang: string;
}

const UNITS = [
	'cero',
	'uno',
	'dos',
	'tres',
	'cuatro',
	'cinco',
	'seis',
	'siete',
	'ocho',
	'nueve',
	'diez',
	'once',
	'doce',
	'trece',
	'catorce',
	'quince',
	'dieciséis',
	'diecisiete',
	'dieciocho',
	'diecinueve',
	'veinte',
	'veintiuno',
	'veintidós',
	'veintitrés',
	'veinticuatro',
	'veinticinco',
	'veintiséis',
	'veintisiete',
	'veintiocho',
	'veintinueve'
];

const TENS = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];

const HUNDREDS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

function apocopate(words: string): string {
	return words.replace(/\bveintiuno$/, 'veintiún').replace(/\buno$/, 'un');
}

function underThousand(n: number): string {
	if (n < 30) return UNITS[n];
	if (n < 100) {
		const t = Math.floor(n / 10);
		const u = n % 10;
		return u === 0 ? TENS[t] : `${TENS[t]} y ${UNITS[u]}`;
	}
	if (n === 100) return 'cien';
	const h = Math.floor(n / 100);
	const r = n % 100;
	return r === 0 ? HUNDREDS[h] : `${HUNDREDS[h]} ${underThousand(r)}`;
}

/** Converts an integer into Spain Spanish words. */
export function numberToSpanish(n: number): string {
	if (!Number.isFinite(n)) return '';
	const value = Math.trunc(n);
	if (value < 0) return `menos ${numberToSpanish(-value)}`;
	if (value < 1000) return underThousand(value);

	const parts: string[] = [];
	const millions = Math.floor(value / 1_000_000);
	const remAfterMillions = value % 1_000_000;
	if (millions > 0) {
		parts.push(millions === 1 ? 'un millón' : `${apocopate(numberToSpanish(millions))} millones`);
	}

	const thousands = Math.floor(remAfterMillions / 1000);
	const units = remAfterMillions % 1000;
	if (thousands > 0) {
		parts.push(thousands === 1 ? 'mil' : `${apocopate(underThousand(thousands))} mil`);
	}
	if (units > 0) {
		parts.push(underThousand(units));
	}
	return parts.join(' ');
}

function decimalFractionToSpanish(digits: string): string {
	return [...digits].map((d) => UNITS[Number(d)]).join(' ');
}

/** Shapes UI text into natural Spain Spanish for speech synthesis. */
export function speechText(text: string): string {
	let out = text
		// Join Spain grouped thousands (narrow no-break space) before number matching
		.replace(/(\d)\u202f(\d{3})/g, '$1$2')
		.replace(/(\d)\u202f(\d{3})/g, '$1$2')
		.replace(/\u00a0/g, ' ')
		// Common math units
		.replace(/°C\b/g, 'grados')
		.replace(/\bcm²/g, 'centímetros cuadrados')
		.replace(/\bm²/g, 'metros cuadrados')
		// Symbols
		.replace(/€/g, ' euros ')
		.replace(/%/g, ' por ciento ')
		.replace(/≈/g, ' aproximadamente ')
		.replace(/≤/g, ' menor o igual que ')
		.replace(/≥/g, ' mayor o igual que ')
		.replace(/</g, ' menor que ')
		.replace(/>/g, ' mayor que ')
		.replace(/=/g, ' es igual a ')
		.replace(/\+/g, ' más ')
		.replace(/×/g, ' por ')
		.replace(/÷/g, ' entre ')
		.replace(/(\d)\s*:\s*(\d)/g, '$1 entre $2')
		// Negative sign directly before a digit (e.g. −3, -5)
		.replace(/(^|[\s(¡¿])[\u2212-](\d)/g, '$1menos $2')
		// Subtraction minus
		.replace(/\u2212/g, ' menos ')
		.replace(/\s-\s/g, ' menos ')
		// Decimal numbers with Spain comma
		.replace(/(\d+),(\d+)/g, (_, intPart: string, fracPart: string) => {
			return `${numberToSpanish(Number(intPart))} coma ${decimalFractionToSpanish(fracPart)}`;
		})
		// Remaining integers
		.replace(/\d+/g, (digits) => numberToSpanish(Number(digits)));

	return out
		.replace(/\s+/g, ' ')
		.replace(/\s+([,.;!?])/g, '$1')
		.trim();
}

/** Splits shaped text into clauses/sentences so TTS inserts real pauses. */
export function speechChunks(text: string): string[] {
	const shaped = speechText(text);
	if (!shaped) return [];
	return shaped
		.split(/(?<=[.!?])\s+|,\s*|;\s*/)
		.map((part) => part.trim())
		.filter(Boolean);
}

const QUALITY_NAMES = [
	'mónica',
	'monica',
	'paulina',
	'elena',
	'lucía',
	'lucia',
	'elvira',
	'helena',
	'laura',
	'jorge',
	'diego',
	'enrique',
	'álvaro',
	'alvaro',
	'pablo'
];

function voiceScore(v: VoiceLike): number {
	const lang = v.lang.toLowerCase();
	const name = v.name.toLowerCase();
	let score = 0;

	if (lang === 'es-es') score += 1000;
	else if (lang.startsWith('es-')) score += 500;
	else if (lang === 'es') score += 400;

	if (name.includes('natural') || name.includes('online')) score += 300;
	if (name.includes('google')) score += 200;
	if (QUALITY_NAMES.some((n) => name.includes(n))) score += 100;
	if (name.includes('espeak') || name.includes('mbrola')) score -= 600;

	return score;
}

/** Returns Spanish voices ranked from most natural es-ES to generic fallbacks. */
export function rankSpanishVoices<T extends VoiceLike>(voices: readonly T[]): T[] {
	return voices
		.filter((v) => v.lang.toLowerCase().startsWith('es'))
		.slice()
		.sort((a, b) => voiceScore(b) - voiceScore(a) || a.name.localeCompare(b.name));
}

/** Picks the user's preferred voice if installed, otherwise the top-ranked Spanish voice. */
export function pickBestSpanishVoice<T extends VoiceLike>(voices: readonly T[], preferredName?: string | null): T | undefined {
	if (preferredName) {
		const match = voices.find((v) => v.name === preferredName);
		if (match) return match;
	}
	return rankSpanishVoices(voices)[0];
}
