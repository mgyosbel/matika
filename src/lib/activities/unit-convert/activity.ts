import type { Activity, Step } from '$lib/engine/types';
import { formatNumber } from '$lib/math/format';
import {
	answerOfConvert,
	diagnoseConvert,
	directionOf,
	factorBetween,
	factorSpoken,
	formatFactor,
	isCorrectConvert,
	qty,
	qtySpoken,
	qtyWords,
	UNIT_CONVERT_MISTAKES,
	UNIT_META,
	unitPlural,
	type ConvertFactor,
	type ConvertOp,
	type MetricUnit,
	type UnitConvertMistake,
	type UnitConvertProblem
} from '$lib/math/unit-convert';

/** Demo Widget: an interactive metric staircase stepping from `from` to `to`, with an optional `remainder` for mixed conversions. */
export type UnitConvertDemo =
	{ type: 'ladder'; value: number; from: MetricUnit; to: MetricUnit } | { type: 'mixed'; major: number; from: MetricUnit; remainder: number; to: MetricUnit };

export type UnitConvertStep = Step<UnitConvertProblem, UnitConvertDemo>;

export function question(p: UnitConvertProblem): string {
	switch (p.type) {
		case 'convert':
			return `¿Cuántos ${unitPlural(p.to)} son ${qtyWords(p.value, p.from)}?`;
		case 'mixed':
			return `¿Cuántos ${unitPlural(p.to)} son ${qtyWords(p.major, p.from)} y ${qtyWords(p.remainder, p.to)}?`;
		case 'factor':
			return `Para pasar de ${unitPlural(p.from)} a ${unitPlural(p.to)}, ¿qué hay que hacer?`;
	}
}

/** Symbolic equation for `convert` and `mixed` problems, e.g. «3 km = ? m» or «2 m y 35 cm = 235 cm». */
export function equation(p: Extract<UnitConvertProblem, { type: 'convert' | 'mixed' }>, reveal = false): string {
	const rhs = reveal ? qty(answerOfConvert(p), p.to) : `?\u00a0${p.to}`;
	if (p.type === 'convert') return `${qty(p.value, p.from)} = ${rhs}`;
	return `${qty(p.major, p.from)} y ${qty(p.remainder, p.to)} = ${rhs}`;
}

/** Spoken label for the symbolic equation, without leaking the answer before `reveal`. */
export function equationSpoken(p: Extract<UnitConvertProblem, { type: 'convert' | 'mixed' }>, reveal = false): string {
	const rhs = reveal ? qtySpoken(answerOfConvert(p), p.to) : `cuántos ${unitPlural(p.to)}`;
	if (p.type === 'convert') return `${qtySpoken(p.value, p.from)} igual a ${rhs}`;
	return `${qtySpoken(p.major, p.from)} y ${qtySpoken(p.remainder, p.to)} igual a ${rhs}`;
}

/** Options for a `factor` choice problem; null for numeric problems. */
export function options(p: UnitConvertProblem): { label: string; spoken: string; value: number }[] | null {
	if (p.type !== 'factor') return null;
	return p.options.map((c, value) => ({ label: formatFactor(c), spoken: factorSpoken(c), value }));
}

function equivalence(from: MetricUnit, to: MetricUnit): { big: MetricUnit; small: MetricUnit; factor: ConvertFactor; op: ConvertOp } {
	const op = directionOf(from, to);
	const factor = factorBetween(from, to);
	return { big: op === 'mul' ? from : to, small: op === 'mul' ? to : from, factor, op };
}

function missingZeroHint(p: UnitConvertProblem): string {
	if (p.type !== 'mixed') return 'Revisa los lugares y cuenta bien todas las cifras del resultado.';
	const factor = factorBetween(p.from, p.to);
	const gaps = String(factor).length - 1 - String(p.remainder).length;
	const endsInZero = answerOfConvert(p) % 10 === 0;
	if (gaps === 0) return 'Revisa los ceros del final: el resultado termina en 0. Cuenta bien todas sus cifras.';
	if (endsInZero) return 'Revisa todos los lugares: no olvides ningún 0, ni en los huecos de en medio ni al final.';
	return gaps === 1
		? 'Revisa los lugares: la parte pequeña no llena todas las posiciones, y el hueco se escribe con un 0.'
		: 'Revisa los lugares: la parte pequeña no llena todas las posiciones, y los huecos se escriben con ceros.';
}

/** Hints never reference the ladder, so they stay true at every Support level (including Independent and Paper). */
function hintFor(p: UnitConvertProblem, mistake: UnitConvertMistake): string {
	const { big, small, factor, op } = equivalence(p.from, p.to);
	if (p.type === 'factor') {
		if (mistake === 'unit-convert:wrong-direction') {
			return op === 'mul'
				? 'Pasas de una unidad más grande a una más pequeña: caben más, así que hay que multiplicar.'
				: 'Pasas de una unidad más pequeña a una más grande: caben menos, así que hay que dividir.';
		}
		return 'Piensa cuántas unidades pequeñas hacen 1 unidad grande, y si el resultado tiene que ser mayor o menor.';
	}
	const eq = `1 ${UNIT_META[big].singular} son ${formatNumber(factor)} ${UNIT_META[small].plural}.`;
	switch (mistake) {
		case 'unit-convert:wrong-direction':
			return op === 'mul'
				? `Al pasar a una unidad más pequeña caben más: hay que multiplicar. ${eq}`
				: `Al pasar a una unidad más grande caben menos: hay que dividir. ${eq}`;
		case 'unit-convert:forgot-remainder':
			return p.type === 'mixed'
				? `No olvides sumar también la parte más pequeña (${qtyWords(p.remainder, p.to)}).`
				: 'No olvides sumar también la parte más pequeña.';
		case 'unit-convert:missing-zero':
			return missingZeroHint(p);
		case 'unit-convert:wrong-factor':
			return `Revisa la equivalencia: ${eq}`;
		case 'unit-convert:unknown':
			if (p.type === 'mixed') {
				return `Pasa primero ${qtyWords(p.major, p.from)} a ${unitPlural(p.to)} (${eq}) y luego suma ${qtyWords(p.remainder, p.to)}.`;
			}
			return `Piensa si hay que multiplicar o dividir y recuerda: ${eq}`;
	}
}

export function workedConvert(p: UnitConvertProblem): string {
	const { big, small, factor, op } = equivalence(p.from, p.to);
	if (p.type === 'factor') {
		const action = op === 'mul' ? 'bajamos a una unidad más pequeña, así que multiplicamos por' : 'subimos a una unidad más grande, así que dividimos entre';
		return `De ${unitPlural(p.from)} a ${unitPlural(p.to)} ${action} ${formatNumber(factor)} (${formatFactor({ op, factor })}).`;
	}
	const ans = answerOfConvert(p);
	const eq = `1 ${UNIT_META[big].singular} son ${formatNumber(factor)} ${UNIT_META[small].plural}.`;
	if (p.type === 'mixed') {
		const part = p.major * factor;
		return `${eq} ${qtyWords(p.major, p.from)} son ${qtyWords(part, p.to)}. Sumamos ${qtyWords(p.remainder, p.to)}: ${formatNumber(part)} + ${formatNumber(p.remainder)} = ${formatNumber(ans)}. ¡Son ${qtyWords(ans, p.to)}!`;
	}
	const sign = op === 'mul' ? '×' : ':';
	const verb = op === 'mul' ? 'Multiplicamos' : 'Dividimos';
	return `${eq} ${verb}: ${formatNumber(p.value)} ${sign} ${formatNumber(factor)} = ${formatNumber(ans)}. ¡Son ${qtyWords(ans, p.to)}!`;
}

function refuerzo(p: UnitConvertProblem): UnitConvertStep {
	if (p.type === 'mixed') {
		return {
			kind: 'explore',
			text: `Vamos a verlo paso a paso. Primero pasa ${qtyWords(p.major, p.from)} a ${unitPlural(p.to)} y después suma ${qtyWords(p.remainder, p.to)}.`,
			widget: { type: 'mixed', major: p.major, from: p.from, remainder: p.remainder, to: p.to }
		};
	}
	if (p.type === 'factor') {
		const op = directionOf(p.from, p.to);
		const factor = factorBetween(p.from, p.to);
		const sample = op === 'mul' ? 2 : 2 * factor;
		return {
			kind: 'explore',
			text: `Mira cómo se pasa de ${unitPlural(p.from)} a ${unitPlural(p.to)} en la escalera. Toca el botón.`,
			widget: { type: 'ladder', value: sample, from: p.from, to: p.to }
		};
	}
	return {
		kind: 'explore',
		text: `Mira cómo pasa ${qtyWords(p.value, p.from)} a ${unitPlural(p.to)} en la escalera. Toca el botón.`,
		widget: { type: 'ladder', value: p.value, from: p.from, to: p.to }
	};
}

/**
 * Unit conversion (M9): whole-number conversions across km/m/cm/mm, kg/g and l/ml,
 * plus mixed (complex -> simple) conversions using X11's ×10, ×100, ×1000 and :10, :100, :1000.
 */
export const unitConvert: Activity<UnitConvertProblem, UnitConvertDemo, null> = {
	id: 'unit-convert',
	mistakes: UNIT_CONVERT_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectConvert,
	diagnose: (p, { answer }) => diagnoseConvert(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as UnitConvertMistake),
	worked: workedConvert,
	demoNeedsDone: () => true,
	refuerzo,
	checkInText: 'Cambia de unidad y responde.'
};
