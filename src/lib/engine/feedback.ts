import {
	checkMarks,
	diagnoseSubtraction,
	formatNumber,
	type MarksCheck,
	type RegroupingMarks,
	type SubtractionProblem
} from '$lib/math/subtraction';
import type { Feedback, Support } from './types';

export const MAX_ATTEMPTS = 2;
export const REFUERZO_AFTER_WORKED = 3;

const HINTS = {
	'smaller-from-larger':
		'¡Cuidado! Arriba hay menos unidades que abajo. No vale darle la vuelta: rompe una decena tachándola.',
	'forgot-to-reduce':
		'Has usado 10 unidades más… ¿de dónde salieron? Tacha la decena que rompiste: arriba queda una menos.',
	'wrong-reduced': 'Mira el número pequeño que escribiste arriba. Si rompes una decena, ¿cuántas quedan?',
	'wrong-column': 'Has tachado una cifra que no tocaba. Se rompe la decena, justo a la izquierda de las unidades.',
	unknown: 'Empieza por las unidades. ¿Hay bastantes arriba para quitar las de abajo?'
} as const;

/** Hints for 3–4 digits, where the Regrouping can be in any column. */
const HINTS_MULTI: Record<keyof typeof HINTS, string> = {
	'smaller-from-larger':
		'¡Cuidado! En alguna columna hay menos arriba que abajo. No vale darle la vuelta: rompe una de la columna de su izquierda.',
	'forgot-to-reduce':
		'Has sumado diez en una columna… ¿de dónde salieron? Tacha la cifra de su izquierda: arriba queda una menos.',
	'wrong-column':
		'Has rebajado una cifra que no tocaba. Al romper, se rebaja la cifra justo a la izquierda de la columna que lo necesita.',
	'wrong-reduced':
		'Mira los números pequeños de arriba. Si rompes una, ¿cuántas quedan? Si esa columna también recibió diez, súmaselos.',
	unknown: 'Ve columna a columna, empezando por las unidades. ¿Hay bastantes arriba para quitar las de abajo?'
};

const MARK_PROMPTS = {
	'missing-cross': 'Primero, ¿hay bastantes unidades? Si no, tacha la decena: toca o raya la cifra.',
	'wrong-cross': 'Esa cifra no hace falta romperla. Tócala otra vez para quitar la raya.',
	'missing-reduced': 'Ahora escribe arriba, en pequeño, cuántas decenas quedan.',
	'wrong-reduced': 'Revisa el número pequeño: si quitas una decena, ¿cuántas quedan?'
} as const;

const MARK_PROMPTS_MULTI: Record<keyof typeof MARK_PROMPTS, string> = {
	'missing-cross':
		'Mira cada columna, empezando por las unidades. Si arriba hay menos que abajo, tacha la cifra de su izquierda.',
	'wrong-cross': 'Esa cifra no hace falta romperla. Tócala otra vez para quitar la raya.',
	'missing-reduced': 'Ahora escribe arriba, en pequeño, cuánto queda en la cifra tachada.',
	'wrong-reduced':
		'Revisa los números pequeños: si quitas una, ¿cuántas quedan? Si esa columna también recibió diez, súmaselos.'
};

const multi = (p: SubtractionProblem) => p.minuend >= 100;

/** The prompt for the next written mark on a Guided Step. */
export function guideFor(problem: SubtractionProblem, check: MarksCheck): string {
	if (!multi(problem)) {
		if (check === 'missing-cross') return '1. ¿Hay bastantes unidades arriba? Si no, tacha una decena.';
		if (check === 'missing-reduced') return '2. Escribe arriba cuántas decenas quedan.';
		return '3. Ahora resta, empezando por las unidades.';
	}
	if (check === 'missing-cross') return '1. Columna a columna, desde las unidades: si arriba hay menos, tacha la cifra de la izquierda.';
	if (check === 'missing-reduced') return '2. Escribe arriba, en pequeño, cuánto queda en cada cifra tachada.';
	return '3. Ahora resta, empezando por las unidades.';
}

const PLACES = ['unidades', 'decenas', 'centenas', 'millares'];
const THE = ['las unidades', 'las decenas', 'las centenas', 'los millares'];
const ONE = ['una unidad', 'una decena', 'una centena', 'un millar'];

export function workedExplanation(problem: SubtractionProblem): string {
	if (multi(problem)) return workedExplanationMulti(problem);
	const { minuend: m, subtrahend: s } = problem;
	const [mt, mu, st, su] = [Math.floor(m / 10), m % 10, Math.floor(s / 10), s % 10];
	return (
		`Mira: ${m} son ${mt} decenas y ${mu} unidades. Como ${mu} es menos que ${su}, rompemos una decena: ` +
		`quedan ${mt - 1} decenas y ${mu + 10} unidades. ` +
		`${mu + 10} − ${su} = ${mu + 10 - su}, y ${mt - 1} − ${st} = ${mt - 1 - st}. ¡Son ${m - s}!`
	);
}

function workedExplanationMulti({ minuend: m, subtrahend: s }: SubtractionProblem): string {
	const top = String(m).split('').reverse().map(Number);
	const bottom = String(s).split('').reverse().map(Number);
	const parts = top.map((d, i) => `${d} ${PLACES[i]}`).reverse();
	let text = `Mira: ${formatNumber(m)} son ${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}. `;
	let lent = 0;
	for (let i = 0; i < top.length; i++) {
		const t = top[i] - lent;
		const b = bottom[i] ?? 0;
		lent = 0;
		if (t < b) {
			lent = 1;
			text +=
				`En ${THE[i]}, ${t} es menos que ${b}: rompemos ${ONE[i + 1]}, ` +
				`así que ${THE[i + 1]} quedan en ${top[i + 1] - 1} y tenemos ${t + 10} ${PLACES[i]}. ` +
				`${t + 10} − ${b} = ${t + 10 - b}. `;
		} else if (i < String(s).length || t > 0) {
			text += `En ${THE[i]}, ${t} − ${b} = ${t - b}. `;
		}
	}
	return text + `¡Son ${formatNumber(m - s)}!`;
}

export type Attempt = { answer: number; attempt: number; support: Support; marks: RegroupingMarks };

/** Feedback for an answer on its `attempt`-th try (1-based). Mark prompts don't spend an attempt. */
export function feedbackFor(problem: SubtractionProblem, { answer, attempt, support, marks }: Attempt): Feedback {
	const marksCheck = checkMarks(problem.minuend, problem.subtrahend, marks);
	if (support === 'guided' && marksCheck !== 'ok') {
		return { kind: 'marks', check: marksCheck, text: (multi(problem) ? MARK_PROMPTS_MULTI : MARK_PROMPTS)[marksCheck] };
	}
	const diagnosed = diagnoseSubtraction(problem.minuend, problem.subtrahend, answer);
	if (diagnosed === 'correct') return { kind: 'correct' };
	if (attempt >= MAX_ATTEMPTS) return { kind: 'worked', text: workedExplanation(problem) };
	const mistake = support === 'independent' && marksCheck === 'wrong-reduced' ? 'wrong-reduced' : diagnosed;
	return { kind: 'hint', mistake, text: (multi(problem) ? HINTS_MULTI : HINTS)[mistake] };
}
