import type { Activity, Step } from '$lib/engine/types';
import {
	diagnoseStat,
	isCorrectStat,
	maxOf,
	meanOf,
	minOf,
	modeOf,
	rangeOf,
	STATS_SUMMARY_MISTAKES,
	sumOf,
	type StatMeasure,
	type StatsSummaryMistake,
	type StatsSummaryProblem
} from '$lib/math/stats-summary';

export interface StatsSummaryDemo {
	kind: StatMeasure;
	title: string;
	unit: string;
	values: readonly number[];
	sorted?: boolean;
}

export type StatsSummaryStep = Step<StatsSummaryProblem, StatsSummaryDemo>;

const nbsp = '\u00a0';

export function question(p: StatsSummaryProblem): string {
	switch (p.kind) {
		case 'mean':
			return `¿Cuál es la media de estos ${p.unit}?`;
		case 'mode':
			return `¿Cuál es la moda de estos ${p.unit}?`;
		case 'range':
			return `¿Cuál es el rango de estos ${p.unit}?`;
	}
}

function hintFor(p: StatsSummaryProblem, mistake: StatsSummaryMistake | null): string {
	if (mistake === 'stats-summary:forgot-divide') {
		return `Ya has sumado todos los datos (${sumOf(p.values)}). Ahora divide ese total entre ${p.values.length} (cuántos datos hay).`;
	}
	if (mistake === 'stats-summary:wrong-divisor') {
		return `Cuenta bien cuántos datos hay: son ${p.values.length}. Divide la suma entre ${p.values.length}.`;
	}
	if (mistake === 'stats-summary:picked-median') {
		return 'La media no es solo el dato del medio: suma todos los datos y divide entre cuántos hay.';
	}
	if (mistake === 'stats-summary:picked-max') {
		return p.kind === 'mode'
			? 'La moda no es el número más grande, sino el que más veces se repite.'
			: 'El rango no es el número más grande: hay que restar el más pequeño al más grande.';
	}
	if (mistake === 'stats-summary:picked-frequency') {
		return 'No preguntamos cuántas veces se repite, sino qué valor es el que más veces aparece.';
	}
	if (mistake === 'stats-summary:added-min-max') {
		return 'Para el rango hay que restar el mínimo al máximo, no sumarlos.';
	}
	if (mistake === 'stats-summary:range-off-by-one') {
		return `Vuelve a restar: ${maxOf(p.values)} \u2212 ${minOf(p.values)}.`;
	}
	if (mistake === 'stats-summary:wrong-statistic') {
		if (p.kind === 'mean') return 'Ahora te pedimos la media: suma todos los datos y divide entre cuántos hay.';
		if (p.kind === 'mode') return 'Ahora te pedimos la moda: busca el dato que más se repite.';
		return 'Ahora te pedimos el rango: resta el dato más pequeño al más grande.';
	}

	switch (p.kind) {
		case 'mean':
			return `Suma todos los datos y divide el resultado entre ${p.values.length} (la cantidad de datos).`;
		case 'mode':
			return 'Cuenta cuántas veces aparece cada valor y elige el que más se repite.';
		case 'range':
			return 'Busca el dato más grande y el más pequeño, y réstalos.';
	}
}

function workedFor(p: StatsSummaryProblem): string {
	const vals = p.values;
	switch (p.kind) {
		case 'mean': {
			const s = sumOf(vals);
			const m = meanOf(vals);
			return `${vals.join(' + ')} = ${s}. Después, ${s}${nbsp}:${nbsp}${vals.length} = ${m}. La media es ${m} ${p.unit}.`;
		}
		case 'mode': {
			const mode = modeOf(vals);
			return `El valor que más veces se repite es ${mode}. La moda es ${mode} ${p.unit}.`;
		}
		case 'range': {
			const hi = maxOf(vals);
			const lo = minOf(vals);
			const r = rangeOf(vals);
			return `El mayor es ${hi} y el menor es ${lo}. ${hi} \u2212 ${lo} = ${r}. El rango es ${r} ${p.unit}.`;
		}
	}
}

export const statsSummary: Activity<StatsSummaryProblem, StatsSummaryDemo, null, number> = {
	id: 'stats-summary',
	mistakes: STATS_SUMMARY_MISTAKES,
	initialWork: () => null,
	key: (p) => `${p.kind}:${p.title}:${p.values.join(',')}`,
	isCorrect: isCorrectStat,
	diagnose: (p, attempt) => diagnoseStat(p, attempt.answer) ?? 'stats-summary:wrong-statistic',
	hint: (p, mistake) => hintFor(p, mistake as StatsSummaryMistake | null),
	worked: workedFor,
	refuerzo: () => null,
	checkInText: 'Observa los datos y responde a la pregunta.'
};
