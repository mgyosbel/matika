import type { Activity, Step, Support } from '$lib/engine/types';
import {
	answerOf,
	buildDuplicateList,
	checkPairList,
	COMBINATION_MISTAKES,
	countCombinations,
	diagnoseCombinations,
	enumerateByRow,
	enumeratePairs,
	findItem,
	isCorrectCombinations,
	itemsOf,
	plural,
	problemItems,
	SCENARIOS,
	type CombinationMistake,
	type CombinationsProblem,
	type CombinationsWork,
	type ScenarioId
} from '$lib/math/combinations';

export type CombinationsDemo =
	| { kind: 'list'; scenario: ScenarioId; a: number; b: number; dupIndex?: number; seed?: number }
	| { kind: 'table'; scenario: ScenarioId; a: number; b: number; highlightSwap?: boolean }
	| { kind: 'tree'; scenario: ScenarioId; a: number; b: number }
	| { kind: 'multiply'; scenario: ScenarioId; a: number; b: number };

export type CombinationsStep = Step<CombinationsProblem, CombinationsDemo>;

const artOne = (fem: boolean) => (fem ? 'la' : 'el');
const artMany = (fem: boolean) => (fem ? 'las' : 'los');
const some = (fem: boolean) => (fem ? 'alguna' : 'algún');
const repeated = (fem: boolean) => (fem ? 'repetida' : 'repetido');
const allWord = (fem: boolean) => (fem ? 'todas' : 'todos');
const eachWord = (fem: boolean) => `cada ${fem ? 'una' : 'uno'}`;
const distinctMany = (fem: boolean) => (fem ? 'distintas' : 'distintos');

function countPhrase(scenario: ScenarioId, a: number, b: number): { first: string; second: string; result: string } {
	const s = SCENARIOS[scenario];
	const total = countCombinations(itemsOf(scenario, 'first', a), itemsOf(scenario, 'second', b));
	return {
		first: plural(a, s.firstOne, s.firstMany),
		second: plural(b, s.secondOne, s.secondMany),
		result: plural(total, s.resultOne, s.resultMany)
	};
}

/** Human-readable name for one pair, matching the scenario's phrasing. */
export function describePair(scenario: ScenarioId, firstId: string, secondId: string): string {
	const a = findItem(scenario, 'first', firstId);
	const b = findItem(scenario, 'second', secondId);
	if (scenario === 'ropa') return `camiseta ${a.label} y pantalón ${b.label}`;
	if (scenario === 'helado') return `${a.label} abajo y ${b.label} arriba`;
	return `${a.label} y ${b.label}`;
}

/** Short label for compact UI chips. */
export function shortPair(scenario: ScenarioId, firstId: string, secondId: string): string {
	const a = findItem(scenario, 'first', firstId);
	const b = findItem(scenario, 'second', secondId);
	return `${a.short} + ${b.short}`;
}

/** The exact question asked for a problem (used in Practice and Check-in). */
export function questionOf(p: CombinationsProblem): string {
	const s = SCENARIOS[p.scenario];
	const { first, second } = countPhrase(p.scenario, p.a, p.b);
	const orderNote = s.orderedSameSet ? ' (se puede repetir; importa el orden: abajo y arriba)' : '';
	switch (p.type) {
		case 'build':
			if (s.orderedSameSet) {
				return `Haz todos los ${s.resultMany} distintos con ${plural(p.a, 'sabor', 'sabores')}${orderNote}.`;
			}
			return `Haz ${allWord(s.resultFem)} ${artMany(s.resultFem)} ${s.resultMany} ${distinctMany(s.resultFem)} con ${first} y ${second}.`;
		case 'count-list':
			return `¿Cuánt${s.resultFem ? 'as' : 'os'} ${s.resultMany} ${distinctMany(s.resultFem)} hay en esta lista?`;
		case 'table':
		case 'tree':
		case 'multiply':
		case 'paper':
			if (s.orderedSameSet) {
				return `${plural(p.a, 'sabor', 'sabores')} abajo y ${plural(p.b, 'sabor', 'sabores')} arriba (se puede repetir; importa el orden). ¿Cuántos ${s.resultMany} distintos hay?`;
			}
			return `Con ${first} y ${second}, ¿cuánt${s.resultFem ? 'as' : 'os'} ${s.resultMany} ${distinctMany(s.resultFem)} hay?`;
	}
}

/** Label shown right before the answer box (kept short so NumberEntry stays compact beside the picture). */
export function entryLabel(_p: CombinationsProblem): string {
	return 'Total:';
}

/** Guided hint caption linking tables and trees to X1's equal groups. */
export function groupsCaption(p: CombinationsProblem): string {
	const s = SCENARIOS[p.scenario];
	const { first, second } = problemItems(p);
	const rows = enumerateByRow(first, second);
	const rowWord = rows.length === 1 ? 'grupo' : 'grupos';
	return `${rows.length} ${rowWord} de ${rows[0].length} ${s.resultMany}`;
}

export function hintCombinations(p: CombinationsProblem, mistake: CombinationMistake, _support: Support): string {
	const s = SCENARIOS[p.scenario];
	const { first, second } = problemItems(p);
	const a = first.length;
	const b = second.length;
	const secondAll = s.orderedSameSet
		? 'todos los sabores de arriba'
		: `${allWord(s.secondFem)} ${artMany(s.secondFem)} ${s.secondMany}`;
	const rowWord = a === 1 ? 'grupo' : 'grupos';
	const repeatedSum = Array.from({ length: a }, () => b).join(' + ');

	switch (mistake) {
		case 'combinations:added-instead':
			return `Has sumado ${a} + ${b}. Cada ${s.firstOne} se junta con ${secondAll}: son ${a} ${rowWord} de ${b} (${repeatedSum}), no una suma.`;
		case 'combinations:one-branch':
			return `Has contado solo una parte del diagrama de árbol. Cada rama principal llega a ${b} opciones: hay que contar las hojas de todas las ramas juntas.`;
		case 'combinations:duplicate-pair':
			return `En tu cuenta hay ${some(s.resultFem)} ${s.resultOne} ${repeated(s.resultFem)}. Cada ${s.resultOne} ${s.resultFem ? 'distinta' : 'distinto'} se cuenta una sola vez.`;
		case 'combinations:missed-pair':
			return `Te falta ${some(s.resultFem)} ${s.resultOne}. Empareja cada ${s.firstOne} con ${secondAll}, sin saltarte ${s.secondFem ? 'ninguna' : 'ninguno'}.`;
		case 'combinations:wrong-count':
			return `Revisa tu cuenta: con ${a} en el primer grupo y ${b} en el segundo, ${eachWord(s.firstFem)} forma ${b} ${s.resultMany}. Son ${a} ${rowWord} de ${b}: revisa cuánto da ${repeatedSum}.`;
	}
}

export function workedCombinations(p: CombinationsProblem): string {
	const s = SCENARIOS[p.scenario];
	const { first, second } = problemItems(p);
	const a = first.length;
	const b = second.length;
	const total = countCombinations(first, second);
	const rowWord = a === 1 ? 'grupo' : 'grupos';
	const repeatedSum = Array.from({ length: a }, () => b).join(' + ');

	if (p.type === 'count-list') {
		const { duplicate } = buildDuplicateList(first, second, p.dupIndex, p.seed);
		const dupText = describePair(p.scenario, duplicate[0], duplicate[1]);
		const capArt = artOne(s.resultFem)[0].toUpperCase() + artOne(s.resultFem).slice(1);
		return `${capArt} ${s.resultOne} «${dupText}» aparece dos veces, así que se cuenta solo una vez. En total hay ${repeatedSum} = ${a} × ${b} = ${plural(total, s.resultOne, s.resultMany)}.`;
	}

	if (p.type === 'tree') {
		return `Del inicio salen ${a} ramas principales y de cada una salen ${b} ramas más: ${a} ${rowWord} de ${b}. En total hay ${repeatedSum} = ${a} × ${b} = ${plural(total, s.resultOne, s.resultMany)}.`;
	}

	if (p.type === 'table') {
		return `En la tabla hay ${a} ${a === 1 ? 'fila' : 'filas'} con ${b} ${s.resultMany} en cada fila: ${a} ${rowWord} de ${b} = ${repeatedSum} = ${a} × ${b} = ${plural(total, s.resultOne, s.resultMany)}.`;
	}

	if (p.type === 'build') {
		const sample = enumeratePairs(first, second)
			.slice(0, 2)
			.map(([x, y]) => describePair(p.scenario, x, y))
			.join('; ');
		return `Emparejando cada ${s.firstOne} con ${allWord(s.secondFem)} ${artMany(s.secondFem)} ${s.secondMany} (${sample}…), salen ${a} ${rowWord} de ${b} = ${a} × ${b} = ${plural(total, s.resultOne, s.resultMany)}.`;
	}

	return `Hay ${a} ${rowWord} de ${b}: ${repeatedSum} = ${a} × ${b} = ${plural(total, s.resultOne, s.resultMany)}.`;
}

function guideFor(p: CombinationsProblem, work: { support: Support; work: CombinationsWork }): string | null {
	if (work.support !== 'guided') return null;
	if (p.type === 'build') {
		const { first, second } = problemItems(p);
		const s = SCENARIOS[p.scenario];
		const status = checkPairList(work.work.built, first, second);
		if (status.isComplete) return `¡Ya tienes ${allWord(s.resultFem)} ${artMany(s.resultFem)} ${s.resultMany}! Pulsa Comprobar.`;
		if (work.work.pickA === null) return `Elige primero ${s.firstFem ? 'una' : 'un'} ${s.firstOne}.`;
		return `Ahora elige ${s.secondFem ? 'una' : 'un'} ${s.secondOne} para completar ${artOne(s.resultFem)} ${s.resultOne}.`;
	}
	return null;
}

function refuerzoFor(p: CombinationsProblem): CombinationsStep {
	const s = SCENARIOS[p.scenario];
	const { first, second } = problemItems(p);
	const total = countCombinations(first, second);
	const a = first.length;
	const b = second.length;
	if (p.type === 'tree' && a <= 3 && b <= 4) {
		return {
			kind: 'explore',
			text: `Mira las ${a} ramas grandes del árbol. Cada rama tiene ${b} hojas: ${a} × ${b} = ${total}.`,
			widget: { kind: 'tree', scenario: p.scenario, a, b }
		};
	}
	if (a <= 4 && b <= 4) {
		return {
			kind: 'explore',
			text: `Ordenamos ${artMany(s.resultFem)} ${s.resultMany} en una tabla de ${a} ${a === 1 ? 'fila' : 'filas'} y ${b} ${b === 1 ? 'columna' : 'columnas'}: en total hay ${plural(total, s.resultOne, s.resultMany)}.`,
			widget: { kind: 'table', scenario: p.scenario, a, b }
		};
	}
	return {
		kind: 'explore',
		text: `Son ${a} grupos iguales de ${b} ${s.resultMany}: ${a} × ${b} = ${plural(total, s.resultOne, s.resultMany)}.`,
		widget: { kind: 'multiply', scenario: p.scenario, a, b }
	};
}

/** Contar posibilidades (E7): lists, tables, Rough.js tree diagrams, and multiplication for distinct-role pairs. */
export const combinations: Activity<CombinationsProblem, CombinationsDemo, CombinationsWork> = {
	id: 'combinations',
	mistakes: COMBINATION_MISTAKES,
	initialWork: () => ({ built: [], pickA: null }),
	key: (p) => JSON.stringify(p),
	isCorrect: (p, answer) => isCorrectCombinations(p, answer),
	diagnose: (p, { answer, work }) => diagnoseCombinations(p, answer, work),
	hint: (p, mistake, support) => hintCombinations(p, mistake as CombinationMistake, support),
	worked: workedCombinations,
	guide: guideFor,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: '¿Cuántas posibilidades distintas hay?'
};
