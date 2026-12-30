import type { Activity, Step } from '$lib/engine/types';
import {
	answerOfCompareDecimal,
	COMPARE_DECIMAL_MISTAKES,
	compareSign,
	diagnoseCompareDecimal,
	isCorrectCompareDecimal,
	roundToTenth100,
	roundToUnit100,
	type CompareDecimalAnswer,
	type CompareDecimalMistake,
	type CompareDecimalProblem
} from '$lib/math/compare-decimals';
import { decomposeDecimal, formatDecimal } from '$lib/math/decimals';

/** Demo Widget data for Explore Steps and Refuerzos. */
export type CompareDecimalDemo =
	| { kind: 'compare-grid'; a100: number; b100: number; caption?: string }
	| { kind: 'compare-table'; a100: number; b100: number; caption?: string }
	| { kind: 'round-line'; value100: number; target: 'unit' | 'tenth'; caption?: string };

export type CompareDecimalStep = Step<CompareDecimalProblem, CompareDecimalDemo>;

export function questionOf(p: CompareDecimalProblem): string {
	switch (p.type) {
		case 'compare':
			return `Compara ${formatDecimal(p.a100)} y ${formatDecimal(p.b100)}.`;
		case 'order':
			return p.direction === 'asc' ? 'Ordena de menor a mayor.' : 'Ordena de mayor a menor.';
		case 'round':
			return p.target === 'unit'
				? `Redondea ${formatDecimal(p.value100)} a la unidad más cercana.`
				: `Redondea ${formatDecimal(p.value100)} a la décima más cercana.`;
	}
}

export function verdictOf(p: CompareDecimalProblem): string {
	switch (p.type) {
		case 'compare': {
			const sign = compareSign(p.a100, p.b100);
			return `${formatDecimal(p.a100)} ${sign} ${formatDecimal(p.b100)}.`;
		}
		case 'order': {
			const sorted = p.choices[p.correct] ?? [];
			const sep = p.direction === 'asc' ? ' < ' : ' > ';
			return sorted.map((v) => formatDecimal(v)).join(sep);
		}
		case 'round': {
			const rounded = p.target === 'unit' ? roundToUnit100(p.value100) : roundToTenth100(p.value100);
			return `${formatDecimal(p.value100)} redondeado a la ${p.target === 'unit' ? 'unidad' : 'décima'} es ${formatDecimal(rounded)}.`;
		}
	}
}

function hintFor(p: CompareDecimalProblem, mistake: CompareDecimalMistake): string {
	switch (mistake) {
		case 'compare-decimals:longer-is-bigger':
			return '¡Ojo! Tener más cifras detrás de la coma no hace el número mayor. Rellena con un cero si hace falta: 0,4 es lo mismo que 0,40.';
		case 'compare-decimals:reversed-sign':
			return 'La punta del signo (< o >) siempre señala al número más pequeño, y la boca abierta al mayor.';
		case 'compare-decimals:wrong-order':
			return p.type === 'order' && p.direction === 'desc'
				? 'Compara primero las unidades, luego las décimas y después las centésimas. Pon primero el más grande.'
				: 'Compara primero las unidades, luego las décimas y después las centésimas. Pon primero el más pequeño.';
		case 'compare-decimals:wrong-round-direction':
			return p.type === 'round' && p.target === 'tenth'
				? 'Mira la cifra de las centésimas: si es 5 o más, sube una décima; si es menor que 5, se queda igual.'
				: 'Mira la cifra de las décimas: si es 5 o más, sube a la siguiente unidad; si es menor que 5, se queda igual.';
		case 'compare-decimals:unknown':
			return 'Compara las cifras de izquierda a derecha: unidades (U), coma, décimas (d) y centésimas (c).';
	}
}

export function workedCompareDecimals(p: CompareDecimalProblem): string {
	switch (p.type) {
		case 'compare': {
			const a = decomposeDecimal(p.a100);
			const b = decomposeDecimal(p.b100);
			const sign = compareSign(p.a100, p.b100);
			if (a.units !== b.units) {
				return `Comparamos las unidades: ${a.units} ${sign} ${b.units}, así que ${formatDecimal(p.a100)} ${sign} ${formatDecimal(p.b100)}.`;
			}
			if (a.tenths !== b.tenths) {
				return `Igual unidad (${a.units}). Comparamos las décimas: ${a.tenths} ${sign} ${b.tenths}, así que ${formatDecimal(p.a100)} ${sign} ${formatDecimal(p.b100)}.`;
			}
			return `Iguales unidades y décimas. Comparamos las centésimas: ${a.hundredths} ${sign} ${b.hundredths}, así que ${formatDecimal(p.a100)} ${sign} ${formatDecimal(p.b100)}.`;
		}
		case 'order': {
			const sorted = p.choices[p.correct] ?? [];
			const sep = p.direction === 'asc' ? ' < ' : ' > ';
			return `Comparamos U, luego d y luego c: ${sorted.map((v) => formatDecimal(v)).join(sep)}.`;
		}
		case 'round': {
			const parts = decomposeDecimal(p.value100);
			if (p.target === 'unit') {
				const r = roundToUnit100(p.value100);
				const dir = parts.tenths >= 5 ? 'es 5 o más, así que subimos' : 'es menor que 5, así que bajamos';
				return `Las décimas son ${parts.tenths} (${dir}): ${formatDecimal(p.value100)} ≈ ${formatDecimal(r)}.`;
			}
			const r = roundToTenth100(p.value100);
			const dir = parts.hundredths >= 5 ? 'es 5 o más, así que subimos' : 'es menor que 5, así que bajamos';
			return `Las centésimas son ${parts.hundredths} (${dir}): ${formatDecimal(p.value100)} ≈ ${formatDecimal(r)}.`;
		}
	}
}

function refuerzoFor(p: CompareDecimalProblem): CompareDecimalStep {
	if (p.type === 'compare') {
		return {
			kind: 'explore',
			text: 'Comparamos de izquierda a derecha: primero unidades (U), luego décimas (d) y después centésimas (c).',
			widget: { kind: 'compare-table', a100: p.a100, b100: p.b100, caption: `${formatDecimal(p.a100, true)} y ${formatDecimal(p.b100, true)}` }
		};
	}
	if (p.type === 'order') {
		const a = p.values100[0] ?? 0;
		const b = p.values100[1] ?? 0;
		return {
			kind: 'explore',
			text: 'Para ordenar decimales, alinea las comas y compara primero U, luego d y después c.',
			widget: { kind: 'compare-table', a100: a, b100: b, caption: `${formatDecimal(a, true)} y ${formatDecimal(b, true)}` }
		};
	}
	return {
		kind: 'explore',
		text:
			p.target === 'unit'
				? 'Para redondear a la unidad, mira las décimas: 5 o más sube, menos de 5 baja.'
				: 'Para redondear a la décima, mira las centésimas: 5 o más sube, menos de 5 baja.',
		widget: {
			kind: 'round-line',
			value100: p.value100,
			target: p.target,
			caption: formatDecimal(p.value100)
		}
	};
}

/**
 * Comparar y redondear decimales (F9): comparing with < = >, ordering sets,
 * and rounding to nearest whole unit or tenth (Spain decimal comma).
 */
export const compareDecimals: Activity<CompareDecimalProblem, CompareDecimalDemo, null, CompareDecimalAnswer> = {
	id: 'compare-decimals',
	mistakes: COMPARE_DECIMAL_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectCompareDecimal,
	diagnose: (p, { answer }) => diagnoseCompareDecimal(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as CompareDecimalMistake),
	worked: workedCompareDecimals,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Observa y responde.'
};

export { answerOfCompareDecimal };
