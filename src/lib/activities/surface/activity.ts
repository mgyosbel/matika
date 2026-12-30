import type { Activity, Step } from '$lib/engine/types';
import { formatNumber } from '$lib/math/format';
import {
	answerOfSurface,
	diagnoseSurface,
	directionOf,
	factorBetween,
	factorSpoken,
	formatFactor,
	isCorrectSurface,
	qty,
	qtySpoken,
	qtyWords,
	SURFACE_META,
	SURFACE_MISTAKES,
	unitPlural,
	type SurfaceFactor,
	type SurfaceMistake,
	type SurfaceOp,
	type SurfaceProblem,
	type SurfaceUnit,
	type SurfaceWordContext
} from '$lib/math/surface';

export type SurfaceDemo =
	{ type: 'ladder'; value: number; from: SurfaceUnit; to: SurfaceUnit } | { type: 'grid'; rows: number; cols: number; unit: 'cm2' | 'm2' };

export type SurfaceStep = Step<SurfaceProblem, SurfaceDemo>;

const CONTEXT_TEMPLATES: Record<SurfaceWordContext, (q: string, toPlural: string) => string> = {
	patio: (q, to) => `El patio del colegio mide ${q}. ¿Cuántos ${to} son?`,
	huerto: (q, to) => `Un huerto tiene una superficie de ${q}. ¿Cuántos ${to} son?`,
	parque: (q, to) => `Un parque natural ocupa ${q}. ¿Cuántos ${to} son?`,
	finca: (q, to) => `Una finca mide ${q}. ¿Cuántos ${to} son?`,
	cartulina: (q, to) => `Una cartulina mide ${q}. ¿Cuántos ${to} son?`,
	campo: (q, to) => `Un campo de fútbol mide ${q}. ¿Cuántos ${to} son?`
};

export function question(p: SurfaceProblem): string {
	switch (p.type) {
		case 'convert':
			return `¿Cuántos ${unitPlural(p.to)} son ${qtyWords(p.value, p.from)}?`;
		case 'factor':
			return `Para pasar de ${unitPlural(p.from)} a ${unitPlural(p.to)}, ¿qué hay que hacer?`;
		case 'word':
			return CONTEXT_TEMPLATES[p.context](qtyWords(p.value, p.from), unitPlural(p.to));
	}
}

export function equation(p: Extract<SurfaceProblem, { type: 'convert' | 'word' }>, reveal = false): string {
	const rhs = reveal ? qty(answerOfSurface(p), p.to) : `?\u00a0${SURFACE_META[p.to].symbol}`;
	return `${qty(p.value, p.from)} = ${rhs}`;
}

export function equationSpoken(p: Extract<SurfaceProblem, { type: 'convert' | 'word' }>, reveal = false): string {
	const rhs = reveal ? qtySpoken(answerOfSurface(p), p.to) : `cuántos ${unitPlural(p.to)}`;
	return `${qtySpoken(p.value, p.from)} igual a ${rhs}`;
}

export function options(p: SurfaceProblem): { label: string; spoken: string; value: number }[] | null {
	if (p.type !== 'factor') return null;
	return p.options.map((c, value) => ({ label: formatFactor(c), spoken: factorSpoken(c), value }));
}

function equivalence(
	from: SurfaceUnit,
	to: SurfaceUnit
): {
	big: SurfaceUnit;
	small: SurfaceUnit;
	factor: SurfaceFactor;
	op: SurfaceOp;
} {
	const op = directionOf(from, to);
	const factor = factorBetween(from, to);
	return { big: op === 'mul' ? from : to, small: op === 'mul' ? to : from, factor, op };
}

function hintFor(p: SurfaceProblem, mistake: SurfaceMistake): string {
	const { big, small, factor, op } = equivalence(p.from, p.to);
	const eq = `1 ${SURFACE_META[big].singular} son ${formatNumber(factor)} ${SURFACE_META[small].plural}.`;

	if (p.type === 'factor') {
		if (mistake === 'surface:linear-factor') {
			return `En superficie cada escalón va de 100 en 100, no de 10 en 10. ${eq}`;
		}
		if (mistake === 'surface:wrong-direction') {
			return op === 'mul'
				? 'Pasas de una unidad más grande a una más pequeña: caben más, así que hay que multiplicar.'
				: 'Pasas de una unidad más pequeña a una más grande: caben menos, así que hay que dividir.';
		}
		return `Recuerda: ${eq}`;
	}

	switch (mistake) {
		case 'surface:linear-factor':
			return `Cuidado: en superficie multiplicamos o dividimos de 100 en 100 por cada escalón, no de 10 en 10. ${eq}`;
		case 'surface:wrong-direction':
			return op === 'mul'
				? `Al pasar a una unidad más pequeña caben más: hay que multiplicar. ${eq}`
				: `Al pasar a una unidad más grande caben menos: hay que dividir. ${eq}`;
		case 'surface:wrong-factor':
			return `Revisa el número de ceros y la equivalencia: ${eq}`;
		case 'surface:unknown':
			return `Piensa si hay que multiplicar o dividir y recuerda: ${eq}`;
	}
}

export function workedSurface(p: SurfaceProblem): string {
	const { big, small, factor, op } = equivalence(p.from, p.to);
	if (p.type === 'factor') {
		const action = op === 'mul' ? 'bajamos a una unidad más pequeña, así que multiplicamos por' : 'subimos a una unidad más grande, así que dividimos entre';
		return `De ${unitPlural(p.from)} a ${unitPlural(p.to)} ${action} ${formatNumber(factor)} (${formatFactor({ op, factor })}).`;
	}
	const ans = answerOfSurface(p);
	const eq = `1 ${SURFACE_META[big].singular} son ${formatNumber(factor)} ${SURFACE_META[small].plural}.`;
	const sym = op === 'mul' ? '×' : ':';
	return `${eq} ${formatNumber(p.value)} ${sym} ${formatNumber(factor)} = ${qty(ans, p.to)}.`;
}

export function spokenText(p: SurfaceProblem): string {
	if (p.type === 'factor') return question(p);
	return `${question(p)} ${equationSpoken(p, false)}.`;
}

function refuerzo(p: SurfaceProblem): SurfaceStep {
	if (p.type === 'factor') {
		const op = directionOf(p.from, p.to);
		const factor = factorBetween(p.from, p.to);
		const sample = op === 'mul' ? 2 : 2 * factor;
		return {
			kind: 'explore',
			text: `Mira cómo se pasa de ${unitPlural(p.from)} a ${unitPlural(p.to)} en la escalera.`,
			widget: { type: 'ladder', value: sample, from: p.from, to: p.to }
		};
	}
	return {
		kind: 'explore',
		text: `Mira cómo pasa ${qtyWords(p.value, p.from)} a ${unitPlural(p.to)} en la escalera.`,
		widget: { type: 'ladder', value: p.value, from: p.from, to: p.to }
	};
}

export const surface: Activity<SurfaceProblem, SurfaceDemo, null> = {
	id: 'surface',
	mistakes: SURFACE_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectSurface,
	diagnose: (p, { answer }) => diagnoseSurface(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as SurfaceMistake),
	worked: workedSurface,
	refuerzo,
	checkInText: 'Cambia de unidad de superficie y responde.'
};
