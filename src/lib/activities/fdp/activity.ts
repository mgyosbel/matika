import type { Activity, Step } from '$lib/engine/types';
import {
	answerOfFdp,
	diagnoseFdp,
	FDP_MISTAKES,
	fdpLabel,
	formatDecimal,
	formatPercent,
	isCorrectFdp,
	type FdpAnswer,
	type FdpKind,
	type FdpMistake,
	type FdpProblem,
	type FdpValue
} from '$lib/math/fdp';

/** Demo Widget data for Explore Steps and Refuerzos. */
export type FdpDemo = {
	kind: 'trio' | 'compare';
	percent: number;
	fraction: { num: number; den: number };
	decimal: number;
	visual?: 'grid' | 'bar';
	caption?: string;
};

export type FdpStep = Step<FdpProblem, FdpDemo>;

const TARGET_LABEL: Record<FdpKind, string> = {
	fraction: 'fracción',
	decimal: 'número decimal',
	percent: 'porcentaje'
};

export function questionOf(p: FdpProblem): string {
	switch (p.type) {
		case 'convert':
			return `¿Cuál es la equivalencia de ${fdpLabel(p.given)} en ${TARGET_LABEL[p.to]}?`;
		case 'compare':
			return p.goal === 'max' ? '¿Cuál de estas cantidades es mayor?' : '¿Cuál de estas cantidades es menor?';
		case 'word':
			return p.story;
	}
}

export function verdictOf(p: FdpProblem): string {
	const right = p.choices[p.correct];
	switch (p.type) {
		case 'convert':
			return `${fdpLabel(p.given)} equivale a ${fdpLabel(right)}.`;
		case 'compare':
			return p.goal === 'max' ? `La mayor cantidad es ${fdpLabel(right)}.` : `La menor cantidad es ${fdpLabel(right)}.`;
		case 'word':
			return `La respuesta correcta es ${fdpLabel(right)}.`;
	}
}

function hintFor(p: FdpProblem, mistake: FdpMistake): string {
	switch (mistake) {
		case 'fdp:decimal-comma-shift':
			return '¡Ojo con la coma decimal! Multiplica o divide entre 100 para pasar entre decimal y porcentaje: 0,5 es 50\u00a0%, no 5\u00a0%.';
		case 'fdp:complement-error':
			return 'Te has fijado en la parte que falta para llegar al total. Mira la parte que se indica.';
		case 'fdp:fraction-confusion':
			return 'Recuerda que el denominador indica en cuántas partes iguales dividimos el total: 1/2 = 0,5 = 50\u00a0% y 1/4 = 0,25 = 25\u00a0%.';
		case 'fdp:wrong-order':
			return 'Pasa todas las opciones a la misma forma (por ejemplo, a porcentaje) para compararlas con facilidad.';
		case 'fdp:wrong-conversion':
			return 'Usa la cuadrícula de 100 partes: cada fila completa vale 10\u00a0% (o 0,10).';
		case 'fdp:unknown':
			return 'Puedes pasar entre fracción, decimal y porcentaje usando partes de 100.';
	}
}

export function workedFdp(p: FdpProblem): string {
	const right = p.choices[p.correct];
	if (p.type === 'convert') {
		return `${fdpLabel(p.given)} = ${fdpLabel(right)} (${formatDecimal(p.percent / 100)} = ${formatPercent(p.percent)}).`;
	}
	if (p.type === 'compare') {
		const list = p.choices.map((c: FdpValue) => fdpLabel(c)).join(', ');
		return `Al comparar ${list} en porcentaje, la respuesta es ${fdpLabel(right)}.`;
	}
	return `${fdpLabel(right)} representa la misma cantidad (${formatPercent(p.percent)}).`;
}

function refuerzoFor(p: FdpProblem): FdpStep {
	const percent = p.type === 'compare' ? 50 : p.percent;
	return {
		kind: 'explore',
		text: 'Una misma cantidad se puede escribir como fracción, número decimal o porcentaje.',
		widget: {
			kind: 'trio',
			percent,
			fraction: percent === 25 ? { num: 1, den: 4 } : percent === 50 ? { num: 1, den: 2 } : percent === 75 ? { num: 3, den: 4 } : { num: percent, den: 100 },
			decimal: percent / 100,
			visual: 'grid',
			caption: `${formatDecimal(percent / 100)} = ${formatPercent(percent)}`
		}
	};
}

export const fdp: Activity<FdpProblem, FdpDemo, null, FdpAnswer> = {
	id: 'fdp',
	mistakes: FDP_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectFdp,
	diagnose: (p, { answer }) => diagnoseFdp(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as FdpMistake),
	worked: workedFdp,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Observa y responde.'
};

export { answerOfFdp };
