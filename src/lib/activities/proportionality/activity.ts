import type { Activity, Step } from '$lib/engine/types';
import {
	answerOfProportionality,
	diagnoseProportionality,
	formatSpDecimal,
	formatValueWithUnit,
	isCorrectProportionality,
	PROPORTIONALITY_MISTAKES,
	scaleValue,
	unitRateOf,
	type ProportionalityAnswer,
	type ProportionalityMistake,
	type ProportionalityProblem
} from '$lib/math/proportionality';

/** Demo Widget data for Explore Steps and Refuerzos. */
export type ProportionalityDemo =
	| {
			kind: 'table';
			labelA: string;
			labelB: string;
			rowA: number[];
			rowB: number[];
			missingIndex?: number;
			factorLabel?: string;
			caption?: string;
	  }
	| {
			kind: 'bars';
			labelA: string;
			labelB: string;
			givenQty: number;
			givenTotal: number;
			targetQty: number;
			unit: string;
			showUnitRate?: boolean;
			caption?: string;
	  };

export type ProportionalityStep = Step<ProportionalityProblem, ProportionalityDemo>;

export function questionOf(p: ProportionalityProblem): string {
	switch (p.type) {
		case 'table':
			return `Completa la tabla proporcional (${p.labelA.toLowerCase()} y ${p.labelB.toLowerCase()}). ¿Qué número falta?`;
		case 'unit-rate':
			return p.targetQty === 1
				? `Si ${formatSpDecimal(p.givenQty)} ${p.item} cuestan ${formatValueWithUnit(p.givenTotal, p.unit)}, ¿cuánto cuesta 1?`
				: `Si ${formatSpDecimal(p.givenQty)} ${p.item} cuestan ${formatValueWithUnit(p.givenTotal, p.unit)}, ¿cuánto cuestan ${formatSpDecimal(p.targetQty)}?`;
		case 'rule-of-three':
			return p.context;
	}
}

export function verdictOf(p: ProportionalityProblem): string {
	switch (p.type) {
		case 'table': {
			const val = p.rowB[p.missingIndex];
			return `El valor que falta es ${formatSpDecimal(val)}.`;
		}
		case 'unit-rate': {
			const rate = unitRateOf(p.givenQty, p.givenTotal);
			const res = scaleValue(p.givenQty, p.givenTotal, p.targetQty);
			return p.targetQty === 1
				? `1 vale ${formatValueWithUnit(p.givenTotal, p.unit)} : ${formatSpDecimal(p.givenQty)} = ${formatValueWithUnit(rate, p.unit)}.`
				: `1 vale ${formatValueWithUnit(rate, p.unit)}; por ${formatSpDecimal(p.targetQty)} son ${formatValueWithUnit(res, p.unit)}.`;
		}
		case 'rule-of-three': {
			const res = scaleValue(p.givenQty, p.givenTotal, p.targetQty);
			return `Resultado: ${formatValueWithUnit(res, p.unit)}.`;
		}
	}
}

function hintFor(p: ProportionalityProblem, mistake: ProportionalityMistake): string {
	switch (mistake) {
		case 'proportionality:additive-thinking':
			return 'En una relación proporcional no se suma: se multiplica o se divide por el mismo número.';
		case 'proportionality:forgot-scale':
			return `Has calculado lo que vale 1, ¡muy bien! Ahora multiplica por ${formatSpDecimal(p.type === 'table' ? p.rowA[p.missingIndex] : p.targetQty)}.`;
		case 'proportionality:wrong-operation':
			if (p.type === 'table') {
				return 'Compara la fila de arriba y la de abajo para encontrar el número por el que se multiplica o se divide.';
			}
			return `Primero calcula cuánto vale 1 (${formatSpDecimal(p.givenTotal)} : ${formatSpDecimal(p.givenQty)}) y después multiplica por ${formatSpDecimal(p.targetQty)}.`;
		case 'proportionality:unknown':
			return 'Primero halla el valor de 1 y luego escala a la cantidad que te piden.';
	}
}

export function workedProportionality(p: ProportionalityProblem): string {
	if (p.type === 'table') {
		const a0 = p.rowA[0];
		const b0 = p.rowB[0];
		const rate = unitRateOf(a0, b0);
		const target = p.rowA[p.missingIndex];
		const val = p.rowB[p.missingIndex];
		return `Por cada 1 de ${p.labelA.toLowerCase()} hay ${formatSpDecimal(rate)} de ${p.labelB.toLowerCase()}. Para ${formatSpDecimal(target)}: ${formatSpDecimal(target)} × ${formatSpDecimal(rate)} = ${formatSpDecimal(val)}.`;
	}
	const rate = unitRateOf(p.givenQty, p.givenTotal);
	const res = scaleValue(p.givenQty, p.givenTotal, p.targetQty);
	return p.targetQty === 1
		? `Dividimos: ${formatSpDecimal(p.givenTotal)} : ${formatSpDecimal(p.givenQty)} = ${formatValueWithUnit(rate, p.unit)}.`
		: `Reducción a la unidad: ${formatSpDecimal(p.givenTotal)} : ${formatSpDecimal(p.givenQty)} = ${formatValueWithUnit(rate, p.unit)}. Luego: ${formatSpDecimal(rate)} × ${formatSpDecimal(p.targetQty)} = ${formatValueWithUnit(res, p.unit)}.`;
}

function refuerzoFor(p: ProportionalityProblem): ProportionalityStep {
	if (p.type === 'table') {
		return {
			kind: 'explore',
			text: 'En una tabla proporcional, las dos filas crecen o disminuyen multiplicando o dividiendo por el mismo número.',
			widget: {
				kind: 'table',
				labelA: p.labelA,
				labelB: p.labelB,
				rowA: p.rowA,
				rowB: p.rowB,
				missingIndex: p.missingIndex,
				caption: `Valor: ${formatSpDecimal(p.rowB[p.missingIndex])}`
			}
		};
	}
	const rate = unitRateOf(p.givenQty, p.givenTotal);
	return {
		kind: 'explore',
		text: `Primero calcula cuánto corresponde a 1 (${formatValueWithUnit(rate, p.unit)}) y después multiplica por ${formatSpDecimal(p.targetQty)}.`,
		widget: {
			kind: 'bars',
			labelA: p.type === 'rule-of-three' ? p.labelA : p.item,
			labelB: p.type === 'rule-of-three' ? p.labelB : p.unit,
			givenQty: p.givenQty,
			givenTotal: p.givenTotal,
			targetQty: p.targetQty,
			unit: p.unit,
			showUnitRate: true,
			caption: `1 → ${formatValueWithUnit(rate, p.unit)}`
		}
	};
}

export const proportionality: Activity<ProportionalityProblem, ProportionalityDemo, null, ProportionalityAnswer> = {
	id: 'proportionality',
	mistakes: PROPORTIONALITY_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectProportionality,
	diagnose: (p, { answer }) => diagnoseProportionality(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as ProportionalityMistake),
	worked: workedProportionality,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Observa y responde.'
};

export { answerOfProportionality };
