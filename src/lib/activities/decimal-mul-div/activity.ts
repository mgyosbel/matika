import type { Activity, Step } from '$lib/engine/types';
import {
	answerOfDecimalMulDiv,
	DECIMAL_MUL_DIV_MISTAKES,
	diagnoseDecimalMulDiv,
	formatDecimalMulDivExpression,
	formatDecimalMulDivWithUnit,
	isCorrectDecimalMulDiv,
	resultOfDecimalMulDiv,
	scaleFactorForDivisor,
	shiftPlacesForPower10,
	type DecimalMulDivAnswer,
	type DecimalMulDivKind,
	type DecimalMulDivMistake,
	type DecimalMulDivOp,
	type DecimalMulDivProblem
} from '$lib/math/decimal-mul-div';
import { formatDecimal } from '$lib/math/decimals';

/** Demo Widget data for Explore Steps and Refuerzos. */
export type DecimalMulDivDemo = {
	kind: DecimalMulDivKind;
	op: DecimalMulDivOp;
	a100: number;
	b100: number;
	caption?: string;
};

export type DecimalMulDivStep = Step<DecimalMulDivProblem, DecimalMulDivDemo>;

/** Clear prompt shown on both Practice Steps and Reto screens. */
export function questionOf(p: DecimalMulDivProblem): string {
	if (p.context) return p.context;
	return `Calcula ${formatDecimalMulDivExpression(p)}`;
}

/** Neutral verdict shown after grading. */
export function verdictOf(p: DecimalMulDivProblem): string {
	const res = resultOfDecimalMulDiv(p);
	return `${formatDecimalMulDivExpression(p)} = ${formatDecimalMulDivWithUnit(res, p.unit)}.`;
}

/** Hints true at every Support level, never leaking the answer. */
function hintFor(p: DecimalMulDivProblem, mistake: DecimalMulDivMistake): string {
	switch (mistake) {
		case 'decimal-mul-div:wrong-shift': {
			if (p.kind === 'power10') {
				const places = shiftPlacesForPower10(p.b100);
				const dir = p.op === '×' ? 'derecha' : 'izquierda';
				const label = places === 1 ? '1 lugar' : `${places} lugares`;
				return `Al ${p.op === '×' ? 'multiplicar' : 'dividir'} entre ${formatDecimal(p.b100)}, la coma se mueve ${label} hacia la ${dir}.`;
			}
			return 'Cuenta bien los lugares decimales del resultado y revisa dónde va la coma.';
		}
		case 'decimal-mul-div:forgot-comma':
			return '¡Ojo con la coma! Multiplica como si no hubiera coma, pero luego cuenta el total de cifras decimales en los dos números para colocarla en el resultado.';
		case 'decimal-mul-div:wrong-op':
			return p.op === '×'
				? 'Fíjate en el signo: es una multiplicación (×), así que la cantidad se repite o aumenta.'
				: 'Fíjate en el signo: es una división (:), así que repartimos en partes iguales.';
		case 'decimal-mul-div:wrong-scale': {
			const factor = scaleFactorForDivisor(p.b100);
			return `Para dividir entre ${formatDecimal(p.b100)}, multiplica los dos números por ${factor} para quitar la coma del divisor, y luego divide.`;
		}
		case 'decimal-mul-div:unknown':
			return 'Revisa el signo y la posición de la coma antes de elegir tu respuesta.';
	}
}

export function workedDecimalMulDiv(p: DecimalMulDivProblem): string {
	const res = resultOfDecimalMulDiv(p);
	if (p.kind === 'power10') {
		const places = shiftPlacesForPower10(p.b100);
		const dir = p.op === '×' ? 'derecha' : 'izquierda';
		const label = places === 1 ? '1 lugar' : `${places} lugares`;
		return `Movemos la coma ${label} hacia la ${dir}: ${formatDecimalMulDivExpression(p)} = ${formatDecimalMulDivWithUnit(res, p.unit)}.`;
	}
	if (p.kind === 'div-dec') {
		const factor = scaleFactorForDivisor(p.b100);
		const scaledA = formatDecimal((p.a100 * factor * 100) / 100);
		const scaledB = formatDecimal((p.b100 * factor * 100) / 100);
		return `Multiplicamos los dos números por ${factor}: ${scaledA} : ${scaledB} = ${formatDecimalMulDivWithUnit(res, p.unit)}.`;
	}
	return `${formatDecimalMulDivExpression(p)} = ${formatDecimalMulDivWithUnit(res, p.unit)}.`;
}

function refuerzoFor(p: DecimalMulDivProblem): DecimalMulDivStep {
	const res = resultOfDecimalMulDiv(p);
	return {
		kind: 'explore',
		text:
			p.kind === 'power10'
				? 'Recuerda: cada cero de 10, 100 o 1000 mueve la coma un lugar.'
				: p.kind === 'div-dec'
					? `Multiplica dividendo y divisor por ${scaleFactorForDivisor(p.b100)} para quitar la coma del divisor.`
					: 'Calcula primero las cifras y coloca la coma en el lugar correcto.',
		widget: {
			kind: p.kind,
			op: p.op,
			a100: p.a100,
			b100: p.b100,
			caption: `${formatDecimalMulDivExpression(p)} = ${formatDecimalMulDivWithUnit(res, p.unit)}`
		}
	};
}

/**
 * Multiplicar y dividir decimales (F11): ×/: 10, 100, 1000,
 * decimal × whole/decimal, decimal : whole, and simple tenth/quarter divisors.
 */
export const decimalMulDiv: Activity<DecimalMulDivProblem, DecimalMulDivDemo, null, DecimalMulDivAnswer> = {
	id: 'decimal-mul-div',
	mistakes: DECIMAL_MUL_DIV_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectDecimalMulDiv,
	diagnose: (p, { answer }) => diagnoseDecimalMulDiv(p, answer) ?? 'decimal-mul-div:unknown',
	hint: (p, mistake) => hintFor(p, mistake as DecimalMulDivMistake),
	worked: workedDecimalMulDiv,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Calcula con atención.'
};

export { answerOfDecimalMulDiv };
