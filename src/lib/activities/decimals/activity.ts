import type { Activity, Step } from '$lib/engine/types';
import {
	answerOfDecimal,
	DECIMAL_MISTAKES,
	decimalCommaWords,
	decimalPlaceWords,
	decomposeDecimal,
	diagnoseDecimal,
	formatDecimal,
	hundredthsText,
	isCorrectDecimal,
	tenthsText,
	unitsText,
	type DecimalAnswer,
	type DecimalMistake,
	type DecimalProblem
} from '$lib/math/decimals';

/** Demo Widget data for Explore Steps and Refuerzos. */
export type DecimalDemo =
	| { kind: 'bar'; value100: number; caption?: string; showFraction?: boolean }
	| { kind: 'grid'; value100: number; caption?: string; showFraction?: boolean }
	| { kind: 'table'; value100: number; highlight?: 'units' | 'tenths' | 'hundredths'; caption?: string }
	| { kind: 'line'; start: number; value100: number; caption?: string }
	| { kind: 'compare-bar-grid'; tenths: number; hundredths: number; caption?: string };

export type DecimalStep = Step<DecimalProblem, DecimalDemo>;

const ASK_LABEL = {
	units: 'unidades (U)',
	tenths: 'décimas (d)',
	hundredths: 'centésimas (c)'
} as const;

/** Clear prompt shown on both Practice Steps and Reto screens. */
export function questionOf(p: DecimalProblem): string {
	switch (p.type) {
		case 'read':
			return p.direction === 'to-words'
				? `¿Cómo se lee ${formatDecimal(p.value100, p.forceTwoDecimals)}?`
				: `¿Qué número es «${decimalPlaceWords(p.value100)}»?`;
		case 'write':
			return p.repr === 'bar' ? '¿Qué número decimal está pintado en la barra?' : '¿Qué número decimal está pintado en la cuadrícula?';
		case 'fraction':
			return p.direction === 'frac-to-dec'
				? '¿Qué número decimal corresponde a esta fracción?'
				: `¿Qué fracción corresponde a ${formatDecimal(Math.round((p.num * 100) / p.den), p.den === 100)}?`;
		case 'place':
			return `En ${formatDecimal(p.value100, true)}, ¿qué cifra está en las ${ASK_LABEL[p.ask]}?`;
		case 'line':
			return `Marca ${formatDecimal(p.value100)} en la recta numérica.`;
	}
}

/** Neutral verdict shown after grading (never «Bien:» after two wrong attempts). */
export function verdictOf(p: DecimalProblem): string {
	switch (p.type) {
		case 'read':
			return `${formatDecimal(p.value100, p.forceTwoDecimals)} se lee «${decimalPlaceWords(p.value100)}» («${decimalCommaWords(p.value100, p.forceTwoDecimals)}»).`;
		case 'write':
			return `La parte pintada es ${formatDecimal(p.value100, p.forceTwoDecimals)} (${decimalPlaceWords(p.value100)}).`;
		case 'fraction': {
			const val = Math.round((p.num * 100) / p.den);
			return `Es ${formatDecimal(val, p.den === 100)}: ${p.num === 1 && p.den === 10 ? 'una décima' : p.den === 10 ? tenthsText(p.num) : hundredthsText(p.num)}.`;
		}
		case 'place': {
			const parts = decomposeDecimal(p.value100);
			return `En ${formatDecimal(p.value100, true)} hay ${unitsText(parts.units)}, ${tenthsText(parts.tenths)} y ${hundredthsText(parts.hundredths)}.`;
		}
		case 'line':
			return `${formatDecimal(p.value100)} está en la rayita de ${decimalPlaceWords(p.value100)}.`;
	}
}

/** Hints true at every Support level and both directions, never leaking the answer. */
function hintFor(p: DecimalProblem, mistake: DecimalMistake): string {
	switch (mistake) {
		case 'decimals:tenths-as-hundredths':
			return '¡Ojo con el lugar del 0! Las décimas van justo detrás de la coma (un lugar). Las centésimas van en el segundo lugar detrás de la coma.';
		case 'decimals:ignored-comma':
			return 'La coma separa las unidades (a la izquierda) de las décimas y centésimas (a la derecha). No te la saltes al leer ni al escribir.';
		case 'decimals:wrong-place':
			if (p.type === 'place') {
				return 'Fíjate en la tabla: U está a la izquierda de la coma, d es la primera cifra detrás de la coma y c es la segunda.';
			}
			if (p.type === 'line') {
				return 'Cada rayita pequeña entre dos números seguidos vale una décima (0,1). Cuenta desde el número de la izquierda.';
			}
			return 'Comprueba el valor de cada cifra según su posición: unidades (U), coma, décimas (d) y centésimas (c).';
		case 'decimals:unknown':
			return 'Recuerda la tabla U, d c: primero las unidades, luego la coma decimal, después las décimas y por último las centésimas.';
	}
}

export function workedDecimals(p: DecimalProblem): string {
	switch (p.type) {
		case 'read': {
			const { units, tenths, hundredths } = decomposeDecimal(p.value100);
			const f = formatDecimal(p.value100, p.forceTwoDecimals);
			return `${f} tiene ${unitsText(units)}, ${tenthsText(tenths)} y ${hundredthsText(hundredths)}: se lee «${decimalPlaceWords(p.value100)}».`;
		}
		case 'write':
			return p.repr === 'bar'
				? `La barra está dividida en 10 partes iguales (décimas). Hay ${tenthsText(decomposeDecimal(p.value100).tenths)} pintadas: ${formatDecimal(p.value100, p.forceTwoDecimals)}.`
				: `La cuadrícula tiene 100 cuadritos iguales (centésimas). Hay ${hundredthsText(p.value100 % 100)} pintadas: ${formatDecimal(p.value100, p.forceTwoDecimals)}.`;
		case 'fraction': {
			const val = Math.round((p.num * 100) / p.den);
			return p.den === 10
				? `Una fracción con denominador 10 indica décimas (un lugar detrás de la coma): ${formatDecimal(val)}.`
				: `Una fracción con denominador 100 indica centésimas (dos lugares detrás de la coma): ${formatDecimal(val, true)}.`;
		}
		case 'place': {
			const parts = decomposeDecimal(p.value100);
			return `En la tabla U, d c: U = ${parts.units}, d = ${parts.tenths}, c = ${parts.hundredths}.`;
		}
		case 'line': {
			const t = Math.round((p.value100 - p.start * 100) / 10);
			return `Desde ${p.start} contamos ${t} ${t === 1 ? 'rayita' : 'rayitas'} de una décima hacia ${p.start + 1} y llegamos a ${formatDecimal(p.value100)}.`;
		}
	}
}

/** Concrete Refuerzo Step for every problem type. */
function refuerzoFor(p: DecimalProblem): DecimalStep {
	if (p.type === 'write' && p.repr === 'bar') {
		return {
			kind: 'explore',
			text: 'Cada trozo de una barra dividida en 10 es una décima (0,1). Se escribe en el primer lugar después de la coma.',
			widget: { kind: 'bar', value100: p.value100, showFraction: true, caption: decimalPlaceWords(p.value100) }
		};
	}
	if (p.type === 'write' && p.repr === 'grid') {
		return {
			kind: 'explore',
			text: 'Cada cuadrito de una cuadrícula de 10 × 10 es una centésima (0,01). Se escribe en el segundo lugar después de la coma.',
			widget: { kind: 'grid', value100: p.value100, showFraction: true, caption: decimalPlaceWords(p.value100) }
		};
	}
	if (p.type === 'fraction') {
		const val = Math.round((p.num * 100) / p.den);
		return {
			kind: 'explore',
			text:
				p.den === 10
					? 'Dividir en 10 partes iguales da décimas: van justo detrás de la coma.'
					: 'Dividir en 100 partes iguales da centésimas: ocupan dos cifras detrás de la coma.',
			widget: {
				kind: p.den === 10 ? 'bar' : 'grid',
				value100: val,
				showFraction: true,
				caption: formatDecimal(val, p.den === 100)
			}
		};
	}
	if (p.type === 'place') {
		return {
			kind: 'explore',
			text: 'En la tabla U, d c la coma separa las unidades de las décimas y las centésimas.',
			widget: { kind: 'table', value100: p.value100, highlight: p.ask, caption: formatDecimal(p.value100, true) }
		};
	}
	if (p.type === 'line') {
		return {
			kind: 'explore',
			text: `Entre ${p.start} y ${p.start + 1} hay 10 décimas. Cada rayita avanza 0,1.`,
			widget: { kind: 'line', start: p.start, value100: p.value100, caption: formatDecimal(p.value100) }
		};
	}
	return {
		kind: 'explore',
		text: 'La coma separa las unidades de la parte decimal: primero décimas (d) y luego centésimas (c).',
		widget: { kind: 'table', value100: p.value100, caption: `${formatDecimal(p.value100, p.forceTwoDecimals)} = ${decimalPlaceWords(p.value100)}` }
	};
}

/**
 * Décimas y centésimas (F8): Spain decimal comma, decimal fractions (10ths / 100ths),
 * place-value table (U, d c) and decimal number line.
 */
export const decimals: Activity<DecimalProblem, DecimalDemo, null, DecimalAnswer> = {
	id: 'decimals',
	mistakes: DECIMAL_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectDecimal,
	diagnose: (p, { answer }) => diagnoseDecimal(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as DecimalMistake),
	worked: workedDecimals,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Observa y responde.'
};

export { answerOfDecimal };
