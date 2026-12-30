import type { Activity, Step } from '$lib/engine/types';
import {
	answerOfPercentage,
	benchmarkFractionLabel,
	diagnosePercentage,
	formatEuros,
	formatPercent,
	formatSpNumber,
	isCorrectPercentage,
	PERCENT_MISTAKES,
	percentOf,
	type BenchmarkPercent,
	type PercentageAnswer,
	type PercentageProblem,
	type PercentMistake
} from '$lib/math/percentages';

/** Demo Widget data for Explore Steps and Refuerzos. */
export type PercentageDemo =
	| { kind: 'grid'; percent: number; showFraction?: boolean; caption?: string }
	| { kind: 'benchmark'; percent: BenchmarkPercent; total: number; caption?: string }
	| { kind: 'word'; kindWord: 'discount' | 'increase'; percent: 10 | 20 | 25 | 50; price: number; item: string; caption?: string };

export type PercentageStep = Step<PercentageProblem, PercentageDemo>;

export function questionOf(p: PercentageProblem): string {
	switch (p.type) {
		case 'grid':
			return '¿Qué porcentaje está pintado en la cuadrícula?';
		case 'benchmark':
			return `¿Cuánto es el ${formatPercent(p.percent)} de ${formatSpNumber(p.total)}?`;
		case 'word':
			return p.kind === 'discount'
				? `Una ${p.item} cuesta ${formatEuros(p.price)} y tiene un ${formatPercent(p.percent)} de descuento. ¿Cuánto cuesta ahora?`
				: `Un ${p.item} cuesta ${formatEuros(p.price)} y sube un ${formatPercent(p.percent)}. ¿Cuánto cuesta ahora?`;
	}
}

export function verdictOf(p: PercentageProblem): string {
	switch (p.type) {
		case 'grid':
			return `Hay ${p.percent} cuadritos pintados de 100: es el ${formatPercent(p.percent)}.`;
		case 'benchmark': {
			const res = percentOf(p.percent, p.total);
			return `El ${formatPercent(p.percent)} de ${formatSpNumber(p.total)} es ${formatSpNumber(res)}.`;
		}
		case 'word': {
			const delta = percentOf(p.percent, p.price);
			const finalPrice = p.kind === 'discount' ? p.price - delta : p.price + delta;
			return p.kind === 'discount'
				? `El descuento es ${formatEuros(delta)}. ${formatEuros(p.price)} − ${formatEuros(delta)} = ${formatEuros(finalPrice)}.`
				: `La subida es ${formatEuros(delta)}. ${formatEuros(p.price)} + ${formatEuros(delta)} = ${formatEuros(finalPrice)}.`;
		}
	}
}

function hintFor(p: PercentageProblem, mistake: PercentMistake): string {
	switch (mistake) {
		case 'percentages:off-by-grid':
			return 'Cuenta solo los cuadritos pintados de azul, no los que quedan en blanco.';
		case 'percentages:as-decimal':
			return 'El número del porcentaje no es la respuesta directa: calcula esa parte de la cantidad total.';
		case 'percentages:forgot-subtract':
			return 'Has calculado el descuento, ¡muy bien! Ahora réstaselo al precio inicial para saber cuánto pagas.';
		case 'percentages:forgot-add':
			return 'Has calculado la subida, ¡muy bien! Ahora súmasela al precio inicial para saber el precio final.';
		case 'percentages:wrong-benchmark':
			if (p.type === 'benchmark') {
				return `Recuerda: el ${formatPercent(p.percent)} es ${benchmarkFractionLabel(p.percent)}.`;
			}
			return 'Recuerda que «por ciento» (%) significa «de cada 100». Usa las referencias: 50\u00a0% mitad, 25\u00a0% cuarto, 10\u00a0% entre 10.';
		case 'percentages:unknown':
			return 'El símbolo % indica cuántas partes de cada 100 tomamos.';
	}
}

export function workedPercentage(p: PercentageProblem): string {
	switch (p.type) {
		case 'grid':
			return `La cuadrícula tiene 100 cuadritos iguales y ${p.percent} están pintados: ${formatPercent(p.percent)}.`;
		case 'benchmark': {
			const res = percentOf(p.percent, p.total);
			return `El ${formatPercent(p.percent)} es ${benchmarkFractionLabel(p.percent)}: da ${formatSpNumber(res)}.`;
		}
		case 'word': {
			const delta = percentOf(p.percent, p.price);
			const finalPrice = p.kind === 'discount' ? p.price - delta : p.price + delta;
			return p.kind === 'discount'
				? `Primero calculamos el ${formatPercent(p.percent)} de ${formatEuros(p.price)} = ${formatEuros(delta)}. Luego restamos: ${formatEuros(p.price)} − ${formatEuros(delta)} = ${formatEuros(finalPrice)}.`
				: `Primero calculamos el ${formatPercent(p.percent)} de ${formatEuros(p.price)} = ${formatEuros(delta)}. Luego sumamos: ${formatEuros(p.price)} + ${formatEuros(delta)} = ${formatEuros(finalPrice)}.`;
		}
	}
}

function refuerzoFor(p: PercentageProblem): PercentageStep {
	if (p.type === 'grid') {
		return {
			kind: 'explore',
			text: 'Cada cuadrito de la cuadrícula de 10 × 10 vale un 1\u00a0%. Cuenta las filas completas de 10 y los cuadritos sueltos.',
			widget: { kind: 'grid', percent: p.percent, showFraction: true, caption: formatPercent(p.percent) }
		};
	}
	if (p.type === 'benchmark') {
		return {
			kind: 'explore',
			text: `El ${formatPercent(p.percent)} es ${benchmarkFractionLabel(p.percent)}.`,
			widget: { kind: 'benchmark', percent: p.percent, total: p.total, caption: `${formatPercent(p.percent)} de ${formatSpNumber(p.total)}` }
		};
	}
	return {
		kind: 'explore',
		text:
			p.kind === 'discount'
				? 'En un descuento primero calculamos cuánto se rebaja y después lo restamos del precio.'
				: 'En una subida primero calculamos cuánto aumenta y después lo sumamos al precio.',
		widget: {
			kind: 'word',
			kindWord: p.kind,
			percent: p.percent,
			price: p.price,
			item: p.item,
			caption: formatPercent(p.percent)
		}
	};
}

export const percentages: Activity<PercentageProblem, PercentageDemo, null, PercentageAnswer> = {
	id: 'percentages',
	mistakes: PERCENT_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectPercentage,
	diagnose: (p, { answer }) => diagnosePercentage(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as PercentMistake),
	worked: workedPercentage,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Observa y responde.'
};

export { answerOfPercentage };
