import type { Activity, Step } from '$lib/engine/types';
import {
	answerOfDecimalAddSub,
	DECIMAL_ADD_SUB_MISTAKES,
	diagnoseDecimalAddSub,
	formatDecimalExpression,
	formatDecimalWithUnit,
	isCorrectDecimalAddSub,
	needsPaddingZero,
	resultOfDecimalAddSub,
	type DecimalAddSubAnswer,
	type DecimalAddSubMistake,
	type DecimalAddSubOp,
	type DecimalAddSubProblem
} from '$lib/math/decimal-add-sub';
import { formatDecimal } from '$lib/math/decimals';

/** Demo Widget data for Explore Steps and Refuerzos. */
export type DecimalAddSubDemo = {
	kind: 'column';
	op: DecimalAddSubOp;
	a100: number;
	b100: number;
	padZero?: boolean;
	showResult?: boolean;
	caption?: string;
};

export type DecimalAddSubStep = Step<DecimalAddSubProblem, DecimalAddSubDemo>;

/** Clear prompt shown on both Practice Steps and Reto screens. */
export function questionOf(p: DecimalAddSubProblem): string {
	if (p.context) return p.context;
	return `Calcula ${formatDecimalExpression(p)}`;
}

/** Neutral verdict shown after grading. */
export function verdictOf(p: DecimalAddSubProblem): string {
	const res = resultOfDecimalAddSub(p);
	const force2 = p.a100 % 10 !== 0 || p.b100 % 10 !== 0 || res % 10 !== 0;
	return `${formatDecimalExpression(p)} = ${formatDecimalWithUnit(res, p.unit, force2)}.`;
}

/** Hints true at every Support level, never leaking the answer. */
function hintFor(p: DecimalAddSubProblem, mistake: DecimalAddSubMistake): string {
	switch (mistake) {
		case 'decimal-add-sub:misaligned-comma':
			return '¡Ojo con la coma! Alinea siempre una coma debajo de la otra antes de calcular. Si falta una cifra en las centésimas, rellena con un 0.';
		case 'decimal-add-sub:wrong-carry':
			return p.op === '+'
				? 'Revisa la llevada: 10 centésimas son 1 décima, y 10 décimas son 1 unidad. No olvides sumarla en la columna siguiente.'
				: 'Revisa el préstamo: si una cifra de arriba es menor que la de abajo, pide 10 a la columna de la izquierda (también al cruzar la coma).';
		case 'decimal-add-sub:wrong-op':
			return p.op === '+'
				? 'Fíjate en el signo: es una suma (+), así que tienes que juntar las dos cantidades.'
				: 'Fíjate en el signo: es una resta (−), así que tienes que quitar la segunda cantidad a la primera.';
		case 'decimal-add-sub:unknown':
			return 'Coloca los números con la coma alineada, rellena con 0 si hace falta y opera de derecha a izquierda (centésimas, décimas, unidades).';
	}
}

export function workedDecimalAddSub(p: DecimalAddSubProblem): string {
	const res = resultOfDecimalAddSub(p);
	const two = p.a100 % 10 !== 0 || p.b100 % 10 !== 0 || res % 10 !== 0;
	const padNote = needsPaddingZero(p.a100, p.b100) ? ' Rellenamos con un 0 para tener las dos cifras decimales.' : '';
	return `Alineamos la coma: ${formatDecimal(p.a100, two)} ${p.op} ${formatDecimal(p.b100, two)}.${padNote} El resultado es ${formatDecimalWithUnit(res, p.unit, two)}.`;
}

function refuerzoFor(p: DecimalAddSubProblem): DecimalAddSubStep {
	const res = resultOfDecimalAddSub(p);
	const two = p.a100 % 10 !== 0 || p.b100 % 10 !== 0 || res % 10 !== 0;
	return {
		kind: 'explore',
		text: 'Alinea siempre la coma debajo de la coma. Rellena con 0 si hace falta y calcula columna por columna.',
		widget: {
			kind: 'column',
			op: p.op,
			a100: p.a100,
			b100: p.b100,
			padZero: needsPaddingZero(p.a100, p.b100),
			showResult: true,
			caption: `${formatDecimalExpression(p)} = ${formatDecimalWithUnit(res, p.unit, two)}`
		}
	};
}

/**
 * Sumar y restar decimales (F10): align the decimal comma (tenths & hundredths),
 * add and subtract with regrouping (exact integer hundredths), and word problems.
 */
export const decimalAddSub: Activity<DecimalAddSubProblem, DecimalAddSubDemo, null, DecimalAddSubAnswer> = {
	id: 'decimal-add-sub',
	mistakes: DECIMAL_ADD_SUB_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectDecimalAddSub,
	diagnose: (p, { answer }) => diagnoseDecimalAddSub(p, answer) ?? 'decimal-add-sub:unknown',
	hint: (p, mistake) => hintFor(p, mistake as DecimalAddSubMistake),
	worked: workedDecimalAddSub,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Calcula con atención.'
};

export { answerOfDecimalAddSub };
