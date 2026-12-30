import { instructions, promptText, type InstructionsDemo, type InstructionsStep } from '$lib/activities/instructions/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateChooseSequence,
	generateCompressLoop,
	generateFindBug,
	generateLoopTrace,
	generateTrace,
	type InstructionsProblem
} from '$lib/math/instructions';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: InstructionsProblem): InstructionsStep => ({
	kind: 'practice',
	text,
	support,
	problem
});

const explore = (text: string, widget: InstructionsDemo): InstructionsStep => ({ kind: 'explore', text, widget });

const TRACE_TEXT: Record<Support, string> = {
	guided: 'La casilla S no cuenta. Sigue cada flecha y toca dónde acaba.',
	independent: promptText({ type: 'trace', start: { x: 0, y: 0 }, obstacles: [], moves: [] }),
	paper: 'En tu cuaderno, dibuja la cuadrícula y sigue las flechas desde S. Toca aquí dónde acaba.'
};

const CHOOSE_TEXT: Record<Support, string> = {
	guided: 'Prueba cada camino desde S. Elige el que llega a M sin chocar con ×.',
	independent: promptText({ type: 'choose-sequence', start: { x: 0, y: 0 }, goal: { x: 1, y: 0 }, obstacles: [], options: [] }),
	paper: 'En tu cuaderno, dibuja la cuadrícula y prueba los caminos desde S hasta M.'
};

const LOOP_TRACE_TEXT: Record<Support, string> = {
	guided: 'Haz el bloque «Repetir» todas las veces que dice y toca dónde acaba.',
	independent: promptText({ type: 'loop-trace', start: { x: 0, y: 0 }, obstacles: [], program: [] }),
	paper: 'En tu cuaderno, escribe todas las flechas del bucle y síguelas desde S. Toca dónde acaba.'
};

const COMPRESS_TEXT: Record<Support, string> = {
	guided: 'Busca el grupo que se repite y cuenta cuántas veces sale.',
	independent: promptText({ type: 'compress-loop', start: { x: 0, y: 0 }, obstacles: [], expanded: [], options: [] }),
	paper: 'Copia la secuencia en tu cuaderno, rodea el grupo repetido y elige su bucle.'
};

const BUG_TEXT: Record<Support, string> = {
	guided: 'Sigue las flechas desde S una a una. Toca el paso equivocado.',
	independent: promptText({
		type: 'find-bug',
		start: { x: 0, y: 0 },
		goal: { x: 1, y: 0 },
		obstacles: [],
		moves: [],
		bugIndex: 0,
		fixDir: 'right',
		bugKind: 'direction'
	}),
	paper: 'En tu cuaderno, dibuja la cuadrícula y busca la flecha que falla. Luego tócala aquí.'
};

/**
 * Unit P4 · Instrucciones paso a paso: computational thinking with sequences, obstacles,
 * «Repetir N veces» loops, and finding a bug in a short instruction list.
 */
export function unitP4(seed = Date.now()): Unit<InstructionsProblem, InstructionsDemo> {
	let seen = new Set<string>();
	const fresh = <P extends InstructionsProblem>(gen: (s: number) => P, s: number): P => {
		for (let k = s; ; k += 97) {
			const p = gen(k);
			const key = instructions.key(p);
			if (!seen.has(key)) {
				seen.add(key);
				return p;
			}
		}
	};

	const trace = (s: number, support: Support, length = 4, obs = 2) =>
		step(
			TRACE_TEXT[support],
			support,
			fresh((x) => generateTrace(x, length, obs), seed + s)
		);
	const choose = (s: number, support: Support, length = 4) =>
		step(
			CHOOSE_TEXT[support],
			support,
			fresh((x) => generateChooseSequence(x, length), seed + s)
		);
	const loopTrace = (s: number, support: Support, withExtra = false) =>
		step(
			LOOP_TRACE_TEXT[support],
			support,
			fresh((x) => generateLoopTrace(x, withExtra), seed + s)
		);
	const compress = (s: number, support: Support) =>
		step(
			COMPRESS_TEXT[support],
			support,
			fresh((x) => generateCompressLoop(x), seed + s)
		);
	const bug = (s: number, support: Support, kind: 'obstacle' | 'direction') =>
		step(
			BUG_TEXT[support],
			support,
			fresh((x) => generateFindBug(x, kind), seed + s)
		);

	const introWalk = generateTrace(seed + 100, 3, 2);
	const introLoop = generateLoopTrace(seed + 200, false);
	const introCompress = generateCompressLoop(seed + 300);
	const introBug = generateFindBug(seed + 400, 'obstacle');
	const introChoose = generateChooseSequence(seed + 500, 4);
	const introChooseMoves = introChoose.options.find((o) => o.mistake === null)!.moves;

	return {
		id: 'p4',
		title: 'Instrucciones paso a paso',
		lessons: [
			{
				id: 'p4-l1',
				title: 'Seguir instrucciones',
				steps: [
					explore('Un programa es una lista de pasos en orden. Pulsa «Siguiente paso» desde S.', {
						type: 'walk',
						start: introWalk.start,
						obstacles: introWalk.obstacles,
						moves: introWalk.moves
					}),
					explore('Las casillas con × son obstáculos: el robot las esquiva.', {
						type: 'walk',
						start: introChoose.start,
						obstacles: introChoose.obstacles,
						moves: introChooseMoves,
						goal: introChoose.goal
					}),
					trace(1, 'guided', 3, 1),
					trace(2, 'guided', 3, 2),
					trace(3, 'independent', 4, 2),
					trace(4, 'independent', 4, 2),
					trace(5, 'independent', 5, 2),
					trace(6, 'paper', 4, 2)
				]
			},
			{
				id: 'p4-l2',
				title: 'Elegir el camino',
				steps: [
					explore('Para llegar a M hay que seguir las flechas sin pisar ningún obstáculo (×).', {
						type: 'walk',
						start: introChoose.start,
						obstacles: introChoose.obstacles,
						moves: introChooseMoves,
						goal: introChoose.goal
					}),
					choose(11, 'guided', 4),
					choose(12, 'guided', 4),
					choose(13, 'independent', 4),
					choose(14, 'independent', 5),
					choose(15, 'independent', 5),
					trace(16, 'independent', 5, 2),
					choose(17, 'paper', 4)
				]
			},
			{
				id: 'p4-l3',
				title: 'Bucles: repetir pasos',
				steps: [
					explore('Cuando unas flechas se repiten igual, usamos un bucle: «Repetir».', {
						type: 'loop-walk',
						start: introLoop.start,
						obstacles: introLoop.obstacles,
						program: introLoop.program
					}),
					explore('Mira cómo varias flechas iguales se agrupan en un solo bloque.', {
						type: 'compress',
						start: introCompress.start,
						obstacles: introCompress.obstacles,
						loop: introCompress.options.find((o) => o.mistake === null)!.loop
					}),
					compress(21, 'guided'),
					loopTrace(22, 'guided', false),
					compress(23, 'independent'),
					loopTrace(24, 'independent', false),
					compress(25, 'independent'),
					loopTrace(26, 'independent', true),
					loopTrace(27, 'paper', true)
				]
			},
			{
				id: 'p4-l4',
				title: 'Encontrar el fallo',
				steps: [
					explore('Si un programa falla, lo revisamos paso a paso para encontrar la flecha errónea.', {
						type: 'debug',
						start: introBug.start,
						goal: introBug.goal,
						obstacles: introBug.obstacles,
						moves: introBug.moves,
						bugIndex: introBug.bugIndex,
						fixDir: introBug.fixDir,
						bugKind: introBug.bugKind
					}),
					bug(31, 'guided', 'obstacle'),
					bug(32, 'guided', 'direction'),
					bug(33, 'independent', 'obstacle'),
					bug(34, 'independent', 'direction'),
					choose(35, 'independent', 5),
					loopTrace(36, 'independent', true),
					bug(37, 'paper', 'obstacle')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => InstructionsProblem)[] = [
	(s) => generateTrace(s, 4, 2),
	(s) => generateChooseSequence(s, 4),
	(s) => generateLoopTrace(s, false),
	(s) => generateCompressLoop(s),
	(s) => generateFindBug(s, 'obstacle'),
	(s) => generateTrace(s, 5, 2),
	(s) => generateChooseSequence(s, 5),
	(s) => generateLoopTrace(s, true)
];

/** Fresh problems for the P4 Unit Check-in (UI: Reto): 8 mixed problems without repeats. */
export function checkInP4(seed = Date.now()): InstructionsProblem[] {
	return checkInProblems(instructions, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const p4 = defineUnit({ activity: instructions, unit: unitP4, checkIn: checkInP4 });
