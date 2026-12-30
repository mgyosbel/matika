import type { Activity, Step } from '$lib/engine/types';
import {
	answerOf,
	diagnoseGraph,
	GRAPH_MISTAKES,
	isCorrectGraph,
	isLineProblem,
	type GraphMistake,
	type GraphProblem,
	type LineSeries,
	type PieChartData
} from '$lib/math/graphs';

export type GraphDemo = { type: 'line'; series: LineSeries } | { type: 'pie'; chart: PieChartData };

export type GraphStep = Step<GraphProblem, GraphDemo>;

const nbsp = '\u00a0';

export function question(p: GraphProblem): string {
	switch (p.kind) {
		case 'line-value':
			return `¿Cuántos ${p.series.unit} hubo en ${p.series.labels[p.pointIndex]}?`;
		case 'line-peak':
			return '¿En qué punto hubo el valor más alto?';
		case 'line-low':
			return '¿En qué punto hubo el valor más bajo?';
		case 'line-change':
			return `¿Cuántos ${p.series.unit} de diferencia hay entre ${p.series.labels[p.fromIndex]} y ${p.series.labels[p.toIndex]}?`;
		case 'line-trend':
			return `De ${p.series.labels[p.fromIndex]} a ${p.series.labels[p.toIndex]}, ¿la línea sube, baja o se mantiene igual?`;
		case 'pie-percent':
			return `¿Qué porcentaje corresponde a ${p.chart.sectors[p.sectorIndex].label}?`;
		case 'pie-missing':
			return `¿Qué porcentaje falta en el sector de ${p.chart.sectors[p.missingIndex].label}?`;
		case 'pie-fraction':
			return `¿Qué fracción del total representa ${p.chart.sectors[p.sectorIndex].label}?`;
		case 'pie-amount': {
			const s = p.chart.sectors[p.sectorIndex];
			return `De ${p.total} ${p.totalNoun}, ¿cuántos eligieron ${s.label} (${s.percent}${nbsp}%)?`;
		}
		case 'pie-most':
			return '¿Qué sector es el más grande?';
	}
}

function hintFor(p: GraphProblem, mistake: GraphMistake | null): string {
	if (mistake === 'graphs:off-by-step') {
		return 'Fíjate bien en de cuánto en cuánto avanzan los números del eje vertical.';
	}
	if (mistake === 'graphs:wrong-point') {
		return 'Sigue con el dedo desde la etiqueta que te preguntan hasta su punto y mira el eje vertical.';
	}
	if (mistake === 'graphs:peak-low-swapped') {
		return p.kind === 'line-peak' ? 'Busca el punto que queda más arriba en el gráfico.' : 'Busca el punto que queda más abajo en el gráfico.';
	}
	if (mistake === 'graphs:added-not-difference') {
		return 'Para hallar la diferencia hay que restar el valor menor al mayor, no sumarlos.';
	}
	if (mistake === 'graphs:wrong-trend') {
		return 'Compara la altura del primer punto con la del segundo: si acaba más alto, sube; si acaba más bajo, baja.';
	}
	if (mistake === 'graphs:not-complement-100') {
		return `Todos los sectores juntos suman 100${nbsp}%. Resta a 100 la suma de los demás.`;
	}
	if (mistake === 'graphs:wrong-fraction') {
		return `Recuerda: 50${nbsp}% es la mitad (1/2), 25${nbsp}% es un cuarto (1/4), 20${nbsp}% es un quinto (1/5) y 10${nbsp}% es un décimo (1/10).`;
	}
	if (mistake === 'graphs:percent-not-amount') {
		return 'El porcentaje no es la cantidad de personas. Calcula esa parte sobre el total.';
	}
	if (mistake === 'graphs:wrong-sector') {
		return 'Mira el nombre de cada sector y su porcentaje.';
	}

	switch (p.kind) {
		case 'line-value':
			return `Busca ${p.series.labels[p.pointIndex]} en el eje horizontal y sube hasta el punto.`;
		case 'line-peak':
			return 'Compara la altura de todos los puntos y elige el más alto.';
		case 'line-low':
			return 'Compara la altura de todos los puntos y elige el más bajo.';
		case 'line-change':
			return 'Lee el valor en cada uno de los dos puntos y réstalos.';
		case 'line-trend':
			return `Mira si el punto de ${p.series.labels[p.toIndex]} está más alto, más bajo o a la misma altura que ${p.series.labels[p.fromIndex]}.`;
		case 'pie-percent':
			return `Busca la etiqueta ${p.chart.sectors[p.sectorIndex].label} y lee su porcentaje.`;
		case 'pie-missing':
			return `Suma los porcentajes que conoces y calcula cuánto falta para llegar a 100${nbsp}%.`;
		case 'pie-fraction':
			return 'Piensa en qué parte del círculo ocupa ese sector.';
		case 'pie-amount':
			return 'Divide o usa el porcentaje para calcular la parte del total.';
		case 'pie-most':
			return 'El sector más grande es el que tiene mayor porcentaje.';
	}
}

function workedFor(p: GraphProblem): string {
	const ans = answerOf(p);
	switch (p.kind) {
		case 'line-value':
			return `En ${p.series.labels[p.pointIndex]} el punto está a la altura de ${ans} ${p.series.unit}.`;
		case 'line-peak':
			return `El punto más alto es ${p.series.labels[ans]}, con ${p.series.values[ans]} ${p.series.unit}.`;
		case 'line-low':
			return `El punto más bajo es ${p.series.labels[ans]}, con ${p.series.values[ans]} ${p.series.unit}.`;
		case 'line-change': {
			const a = p.series.values[p.fromIndex];
			const b = p.series.values[p.toIndex];
			const hi = Math.max(a, b);
			const lo = Math.min(a, b);
			return `La diferencia es ${hi} \u2212 ${lo} = ${ans} ${p.series.unit}.`;
		}
		case 'line-trend': {
			const a = p.series.values[p.fromIndex];
			const b = p.series.values[p.toIndex];
			return `Pasa de ${a} a ${b}: ${p.choices[ans].toLowerCase()}.`;
		}
		case 'pie-percent':
			return `${p.chart.sectors[p.sectorIndex].label} tiene ${ans}${nbsp}%.`;
		case 'pie-missing': {
			const rest = 100 - ans;
			return `Los demás suman ${rest}${nbsp}%, así que falta 100 \u2212 ${rest} = ${ans}${nbsp}%.`;
		}
		case 'pie-fraction':
			return `${p.chart.sectors[p.sectorIndex].percent}${nbsp}% equivale a ${p.choices[ans]}.`;
		case 'pie-amount': {
			const s = p.chart.sectors[p.sectorIndex];
			return `${s.percent}${nbsp}% de ${p.total} = ${ans} ${p.totalNoun}.`;
		}
		case 'pie-most':
			return `El sector más grande es ${p.chart.sectors[ans].label} (${p.chart.sectors[ans].percent}${nbsp}%).`;
	}
}

export const graphs: Activity<GraphProblem, GraphDemo, null, number> = {
	id: 'graphs',
	mistakes: GRAPH_MISTAKES,
	initialWork: () => null,
	key: (p) => {
		if (p.kind === 'line-value') return `lv:${p.series.title}:${p.pointIndex}:${p.series.values.join(',')}`;
		if (p.kind === 'line-peak') return `lp:${p.series.title}:${p.series.values.join(',')}`;
		if (p.kind === 'line-low') return `ll:${p.series.title}:${p.series.values.join(',')}`;
		if (p.kind === 'line-change') return `lc:${p.series.title}:${p.fromIndex}-${p.toIndex}:${p.series.values.join(',')}`;
		if (p.kind === 'line-trend') return `lt:${p.series.title}:${p.fromIndex}-${p.toIndex}:${p.series.values.join(',')}`;
		if (p.kind === 'pie-percent') return `pp:${p.chart.title}:${p.sectorIndex}:${p.chart.sectors.map((s) => s.percent).join(',')}`;
		if (p.kind === 'pie-missing') return `pm:${p.chart.title}:${p.missingIndex}:${p.chart.sectors.map((s) => s.percent).join(',')}`;
		if (p.kind === 'pie-fraction') return `pf:${p.chart.title}:${p.sectorIndex}:${p.chart.sectors.map((s) => s.percent).join(',')}`;
		if (p.kind === 'pie-amount') return `pa:${p.chart.title}:${p.sectorIndex}:${p.total}:${p.chart.sectors.map((s) => s.percent).join(',')}`;
		return `pmo:${p.chart.title}:${p.chart.sectors.map((s) => s.percent).join(',')}`;
	},
	isCorrect: isCorrectGraph,
	diagnose: (p, attempt) => diagnoseGraph(p, attempt.answer) ?? (isLineProblem(p) ? 'graphs:wrong-point' : 'graphs:wrong-sector'),
	hint: (p, mistake) => hintFor(p, mistake as GraphMistake),
	worked: workedFor,
	refuerzo: () => null,
	checkInText: 'Observa el gráfico y responde a la pregunta.'
};
