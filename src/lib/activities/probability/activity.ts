import type { Activity, Step, Support } from '$lib/engine/types';
import {
	answerOf,
	countsSummary,
	diagnoseProbability,
	dieTargetText,
	favorableOf,
	PLURAL,
	PROBABILITY_MISTAKES,
	totalOf,
	type Colour,
	type ProbabilityMistake,
	type ProbabilityProblem,
	type Source
} from '$lib/math/probability';

/** Demo Widget: a spinner, bag, or die with optional caption. */
export type ProbabilityDemo = { source: Source; caption?: string };

export type ProbabilityStep = Step<ProbabilityProblem, ProbabilityDemo>;

export function questionOf(p: ProbabilityProblem): string {
	if (p.type === 'word') return p.story;
	if (p.type === 'compare') {
		const noun = p.source.kind === 'bag' ? 'sacar una canica' : 'que salga';
		return `¿Qué es más probable: ${noun} ${p.first}, ${p.second} o igual de probable?`;
	}
	if (p.source.kind === 'die') {
		return `Lanzamos un dado de ${p.source.sides} caras. ¿Cuál es la probabilidad de sacar ${dieTargetText(p.source)}?`;
	}
	const t = p.target as Colour;
	const action = p.source.kind === 'bag' ? `sacar una canica ${t}` : `que salga ${t}`;
	return `¿Qué fracción representa la probabilidad de ${action}?`;
}

function hintFor(p: ProbabilityProblem, mistake: ProbabilityMistake): string {
	if (p.type === 'compare' || (p.type === 'word' && p.ask === 'compare')) {
		if (p.source.kind === 'die') return 'Cuenta las caras favorables.';
		const a = p.source.counts[p.first];
		const b = p.source.counts[p.second];
		if (mistake === 'probability:missed-equal') {
			return `Hay ${a} ${PLURAL[p.first]} y ${b} ${PLURAL[p.second]}: es la misma cantidad, así que es igual de probable.`;
		}
		if (mistake === 'probability:wrong-equal') {
			return `No hay la misma cantidad: hay ${a} ${PLURAL[p.first]} y ${b} ${PLURAL[p.second]}.`;
		}
		return `Compara: hay ${a} ${PLURAL[p.first]} y ${b} ${PLURAL[p.second]}. Es más probable el color con más casos.`;
	}

	const tot = totalOf(p.source);
	const fav = favorableOf(p.source, p.target);
	switch (mistake) {
		case 'probability:flipped-fraction':
			return `La fracción de probabilidad es casos favorables arriba (${fav}) y total abajo (${tot}).`;
		case 'probability:complement':
			return `Has contado los casos contrarios. Arriba van los casos favorables (${fav}) y abajo el total (${tot}).`;
		case 'probability:wrong-total':
			return `El denominador es el total de casos posibles: ${tot}.`;
		default:
			return `Cuenta cuántos casos son favorables (${fav}) y cuántos hay en total (${tot}).`;
	}
}

export function workedProbability(p: ProbabilityProblem): string {
	if (p.type === 'compare' || (p.type === 'word' && p.ask === 'compare')) {
		if (p.source.kind === 'die') return 'Todas las caras tienen la misma probabilidad.';
		const a = p.source.counts[p.first];
		const b = p.source.counts[p.second];
		if (a === b) return `Hay ${a} ${PLURAL[p.first]} y ${b} ${PLURAL[p.second]}: es igual de probable.`;
		const win = a > b ? p.first : p.second;
		const lose = a > b ? p.second : p.first;
		return `Hay más ${PLURAL[win]} (${Math.max(a, b)}) que ${PLURAL[lose]} (${Math.min(a, b)}), así que es más probable ${win}.`;
	}
	const fav = favorableOf(p.source, p.target);
	const tot = totalOf(p.source);
	return `Hay ${fav} casos favorables de ${tot} en total: la probabilidad es ${fav}/${tot}.`;
}

function refuerzoFor(p: ProbabilityProblem): ProbabilityStep {
	if (p.source.kind === 'die') {
		return {
			kind: 'explore',
			text: `Un dado de ${p.source.sides} caras tiene ${p.source.sides} resultados igual de probables. ${workedProbability(p)}`,
			widget: { source: p.source }
		};
	}
	return {
		kind: 'explore',
		text: `En total hay ${countsSummary(p.source.counts)}. ${workedProbability(p)}`,
		widget: { source: p.source }
	};
}

/** Más o menos probable (E5): compare likelihoods and express simple probability as a fraction. */
export const probability: Activity<ProbabilityProblem, ProbabilityDemo, null> = {
	id: 'probability',
	mistakes: PROBABILITY_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseProbability(p, answer),
	hint: (p, mistake, _support: Support) => hintFor(p, mistake as ProbabilityMistake),
	worked: workedProbability,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Compara probabilidades y elige la fracción correcta.'
};
