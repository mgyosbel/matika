import {
	checkMarks,
	diagnoseSubtraction,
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
	unknown: 'Empieza por las unidades. ¿Hay bastantes arriba para quitar las de abajo?'
} as const;

const MARK_PROMPTS = {
	'missing-cross': 'Primero, ¿hay bastantes unidades? Si no, tacha la decena: toca o raya la cifra.',
	'wrong-cross': 'Esa cifra no hace falta romperla. Tócala otra vez para quitar la raya.',
	'missing-reduced': 'Ahora escribe arriba, en pequeño, cuántas decenas quedan.',
	'wrong-reduced': 'Revisa el número pequeño: si quitas una decena, ¿cuántas quedan?'
} as const;

export function workedExplanation({ minuend: m, subtrahend: s }: SubtractionProblem): string {
	const [mt, mu, st, su] = [Math.floor(m / 10), m % 10, Math.floor(s / 10), s % 10];
	return (
		`Mira: ${m} son ${mt} decenas y ${mu} unidades. Como ${mu} es menos que ${su}, rompemos una decena: ` +
		`quedan ${mt - 1} decenas y ${mu + 10} unidades. ` +
		`${mu + 10} − ${su} = ${mu + 10 - su}, y ${mt - 1} − ${st} = ${mt - 1 - st}. ¡Son ${m - s}!`
	);
}

export type Attempt = { answer: number; attempt: number; support: Support; marks: RegroupingMarks };

/** Feedback for an answer on its `attempt`-th try (1-based). Mark prompts don't spend an attempt. */
export function feedbackFor(problem: SubtractionProblem, { answer, attempt, support, marks }: Attempt): Feedback {
	const marksCheck = checkMarks(problem.minuend, problem.subtrahend, marks);
	if (support === 'guided' && marksCheck !== 'ok') {
		return { kind: 'marks', check: marksCheck, text: MARK_PROMPTS[marksCheck] };
	}
	const diagnosed = diagnoseSubtraction(problem.minuend, problem.subtrahend, answer);
	if (diagnosed === 'correct') return { kind: 'correct' };
	if (attempt >= MAX_ATTEMPTS) return { kind: 'worked', text: workedExplanation(problem) };
	const mistake = support === 'independent' && marksCheck === 'wrong-reduced' ? 'wrong-reduced' : diagnosed;
	return { kind: 'hint', mistake, text: HINTS[mistake] };
}
