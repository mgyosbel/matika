import type { Activity, Step } from '$lib/engine/types';
import {
	diagnoseLongDiv,
	formatPrueba,
	isLongDivCorrect,
	parseLongDivAnswer,
	solveGalera,
	type LongDivMistake,
	type LongDivProblem
} from '$lib/math/long-division';

export type LongDivDemo = {
	type: 'galera';
	dividend: number;
	divisor: number;
	showArc?: boolean;
};

export type LongDivStep = Step<LongDivProblem, LongDivDemo>;

const MISTAKES: LongDivMistake[] = [
	'long-division:forgotten-zero',
	'long-division:forgotten-bring-down',
	'long-division:remainder-ge-divisor',
	'long-division:subtraction-slip',
	'long-division:wrong-quotient-fact',
	'long-division:check-mismatch'
];

const MISTAKE_HINTS: Record<LongDivMistake, string> = {
	'long-division:forgotten-zero':
		'Cuando bajas una cifra y el número es menor que el divisor, escribe 0 al cociente antes de bajar la siguiente.',
	'long-division:forgotten-bring-down':
		'Aún quedan cifras por bajar en el dividendo. Baja la cifra siguiente y continúa dividiendo.',
	'long-division:remainder-ge-divisor':
		'El resto no puede ser igual ni mayor que el divisor. Si cabe otro grupo, sube el cociente.',
	'long-division:subtraction-slip':
		'El cociente está bien, pero revisa la resta del último paso para obtener el resto.',
	'long-division:wrong-quotient-fact':
		'Revisa las tablas: busca qué cifra por el divisor se acerca más sin pasarse.',
	'long-division:check-mismatch':
		'Comprueba con la prueba de la división: cociente × divisor + resto tiene que dar el dividendo.'
};

function explainText(problem: LongDivProblem): string {
	const plan = solveGalera(problem.dividend, problem.divisor);
	const prueba = formatPrueba(plan.quotient, plan.divisor, plan.remainder, plan.dividend);
	const parts = plan.steps.map((s) =>
		s.kind === 'zero'
			? `Como ${s.partialDividend} es menor que ${plan.divisor}, escribimos 0 al cociente${s.broughtDown !== null ? ` y bajamos el ${s.broughtDown}` : ''}.`
			: `${s.partialDividend} entre ${plan.divisor}: cabe a ${s.quotientDigit} (${s.quotientDigit}\u00a0×\u00a0${plan.divisor}\u00a0=\u00a0${s.product}), restamos ${s.partialDividend}\u00a0−\u00a0${s.product}\u00a0=\u00a0${s.remainder}${s.broughtDown !== null ? ` y bajamos el ${s.broughtDown}` : ''}.`
	);
	return `${parts.join(' ')} Prueba: ${prueba}.`;
}

export const longDivision: Activity<LongDivProblem, LongDivDemo, null, string> = {
	id: 'long-division',
	mistakes: MISTAKES,
	initialWork: () => null,
	key: (p) => `${p.dividend}:${p.divisor}:${p.askExactOnly ? 'e' : 'r'}:${p.story ? 's' : 'n'}`,

	isCorrect: (problem, answer) => isLongDivCorrect(problem, answer),

	diagnose(problem, attempt) {
		const parsed = parseLongDivAnswer(attempt.answer);
		if (!parsed) return 'long-division:check-mismatch';
		return diagnoseLongDiv(problem, parsed);
	},

	hint(problem, mistake) {
		if (mistake in MISTAKE_HINTS) {
			return MISTAKE_HINTS[mistake as LongDivMistake];
		}
		const plan = solveGalera(problem.dividend, problem.divisor);
		if (plan.initialTake > 1) {
			return `Como la primera cifra es menor que ${plan.divisor}, toma las dos primeras cifras (${plan.steps[0].partialDividend}).`;
		}
		return `Empieza dividiendo ${plan.steps[0].partialDividend} entre ${plan.divisor}, multiplica, resta y baja la cifra siguiente.`;
	},

	worked: (problem) => explainText(problem),

	checkInText: 'Resuelve la división en tu cuaderno y escribe el resultado.'
};
