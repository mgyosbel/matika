import type { Activity, Step, Support } from '$lib/engine/types';
import {
	answerOf,
	diagnoseInstructions,
	DIR_LABEL,
	DIR_TOWARDS,
	expand,
	INSTRUCTIONS_MISTAKES,
	loopText,
	narrateMoves,
	pasos,
	simulate,
	veces,
	type Dir,
	type Instr,
	type InstructionsMistake,
	type InstructionsProblem,
	type LoopInstr,
	type Pos
} from '$lib/math/instructions';

/**
 * Demo Widget data for P4 · Instrucciones paso a paso:
 * - walk: plays a flat sequence step by step from S
 * - loop-walk: plays a program with a loop, iteration by iteration
 * - compress: folds a repeated arrow strip into a «Repetir N veces» loop block
 * - debug: steps through a buggy sequence, spots the wrong arrow, and previews the fix
 */
export type InstructionsDemo =
	| { type: 'walk'; start: Pos; obstacles: Pos[]; moves: Dir[]; goal?: Pos }
	| { type: 'loop-walk'; start: Pos; obstacles: Pos[]; program: Instr[] }
	| { type: 'compress'; start: Pos; obstacles: Pos[]; loop: LoopInstr }
	| { type: 'debug'; start: Pos; goal: Pos; obstacles: Pos[]; moves: Dir[]; bugIndex: number; fixDir: Dir; bugKind: 'obstacle' | 'direction' };

export type InstructionsStep = Step<InstructionsProblem, InstructionsDemo>;

/** Clear, concise prompt matching each problem (shown in both Lesson and Reto). */
export function promptText(p: InstructionsProblem): string {
	switch (p.type) {
		case 'trace':
			return 'Sigue las flechas desde S y toca dónde acaba.';
		case 'choose-sequence':
			return '¿Qué camino lleva de S a M sin chocar con ×?';
		case 'loop-trace':
			return 'Sigue el programa con bucle y toca dónde acaba.';
		case 'compress-loop':
			return '¿Qué bucle hace exactamente estas flechas?';
		case 'find-bug':
			return 'Toca el paso equivocado para llegar a M.';
	}
}

function hintFor(p: InstructionsProblem, mistake: InstructionsMistake, _support: Support): string {
	switch (mistake) {
		case 'instructions:ignored-loop':
			return 'Ojo con el bloque «Repetir»: no hagas sus flechas solo 1 vez. Repítelas todas las veces que dice el número.';
		case 'instructions:wrong-repeat-count':
			if (p.type === 'compress-loop') {
				return 'Cuenta cuántas veces seguidas se repite el mismo grupo de flechas.';
			}
			return 'Cuenta bien cada vuelta del bucle: lleva el dedo en cada repetición hasta completar el número.';
		case 'instructions:hit-obstacle':
			if (p.type === 'find-bug') {
				return 'Sigue las flechas desde S una a una y mira cuál lleva a un obstáculo (×).';
			}
			if (p.type === 'trace' || p.type === 'loop-trace') {
				return 'Las casillas con × son obstáculos y no se pueden pisar. Repasa las flechas desde S: el camino no termina en una ×.';
			}
			return 'Las casillas con × son obstáculos y no se pueden pisar. Elige un camino desde S que llegue a M sin pisar ninguna ×.';
		case 'instructions:wrong-direction':
			if (p.type === 'compress-loop') {
				return 'Mira el orden y el sentido de las flechas dentro del grupo que se repite.';
			}
			if (p.type === 'find-bug') {
				return 'Sigue las flechas desde S paso a paso: cambia la que te desvía de la meta (M).';
			}
			return 'Comprueba bien cada flecha: arriba, abajo, izquierda y derecha. La casilla S no cuenta como paso.';
		default:
			if (p.type === 'loop-trace') {
				return 'Sigue los bloques en orden desde S, sin contar la salida. Cada bloque «Repetir» se hace tantas veces como indica.';
			}
			if (p.type === 'compress-loop') {
				return 'Busca el grupo corto de flechas que se repite y cuenta cuántas veces aparece.';
			}
			if (p.type === 'find-bug') {
				return 'Recorre las flechas desde S con el dedo y toca el paso que falla.';
			}
			return 'Empieza en S sin contar la salida y avanza casilla a casilla siguiendo cada flecha.';
	}
}

export function workedInstructions(p: InstructionsProblem): string {
	switch (p.type) {
		case 'trace':
			return `Desde S, sigue ${pasos(p.moves.length)}: ${narrateMoves(p.moves)}. Acaba en la casilla marcada.`;
		case 'choose-sequence': {
			const right = p.options[answerOf(p)];
			return `El camino correcto es ${narrateMoves(right.moves)}. Llega a M sin tocar ninguna ×.`;
		}
		case 'loop-trace': {
			const parts = p.program.map((instr) => {
				if (instr.kind === 'step') return `1 paso ${DIR_TOWARDS[instr.dir]}`;
				return `${veces(instr.times)} [${narrateMoves(instr.body)}]`;
			});
			const total = expand(p.program).length;
			return `En total son ${pasos(total)}: ${parts.join(' y ')}. Acaba en la casilla marcada.`;
		}
		case 'compress-loop': {
			const right = p.options[answerOf(p)].loop;
			return `El grupo [${narrateMoves(right.body)}] se repite ${veces(right.times)}: ${loopText(right)}.`;
		}
		case 'find-bug': {
			const stepNum = p.bugIndex + 1;
			const why = p.bugKind === 'obstacle' ? 'choca con un obstáculo (×)' : 'se desvía de la meta (M)';
			return `El paso ${stepNum} (${DIR_LABEL[p.moves[p.bugIndex]]}) ${why}. Cambiándolo por ${DIR_LABEL[p.fixDir]}, llega a M.`;
		}
	}
}

function problemKey(p: InstructionsProblem): string {
	switch (p.type) {
		case 'trace':
			return `trace:${p.start.x},${p.start.y}:${p.moves.join('')}:${p.obstacles.map((o) => `${o.x}${o.y}`).join('-')}`;
		case 'choose-sequence':
			return `choose:${p.start.x},${p.start.y}:${p.goal.x},${p.goal.y}:${p.options.map((o) => o.moves.join('')).join('|')}`;
		case 'loop-trace':
			return `loop-trace:${p.start.x},${p.start.y}:${JSON.stringify(p.program)}`;
		case 'compress-loop':
			return `compress:${p.expanded.join('')}:${p.options.map((o) => `${o.loop.times}:${o.loop.body.join('')}`).join('|')}`;
		case 'find-bug':
			return `bug:${p.start.x},${p.start.y}:${p.goal.x},${p.goal.y}:${p.moves.join('')}:${p.bugIndex}`;
	}
}

function refuerzoFor(p: InstructionsProblem): InstructionsStep {
	switch (p.type) {
		case 'trace':
			return {
				kind: 'explore',
				text: 'Pulsa «Siguiente paso» para ver cómo avanza el robot casilla a casilla desde S.',
				widget: { type: 'walk', start: p.start, obstacles: p.obstacles, moves: p.moves }
			};
		case 'choose-sequence': {
			const right = p.options[answerOf(p)];
			return {
				kind: 'explore',
				text: 'Mira paso a paso el camino que llega a M sin pisar ninguna ×.',
				widget: { type: 'walk', start: p.start, obstacles: p.obstacles, moves: right.moves, goal: p.goal }
			};
		}
		case 'loop-trace':
			return {
				kind: 'explore',
				text: 'Pulsa «Siguiente vuelta» para ver cada repetición del bucle paso a paso.',
				widget: { type: 'loop-walk', start: p.start, obstacles: p.obstacles, program: p.program }
			};
		case 'compress-loop': {
			const right = p.options[answerOf(p)].loop;
			return {
				kind: 'explore',
				text: 'Pulsa «Agrupar en bucle» para ver cómo se repite el mismo trozo de flechas.',
				widget: { type: 'compress', start: p.start, obstacles: p.obstacles, loop: right }
			};
		}
		case 'find-bug':
			return {
				kind: 'explore',
				text: 'Pulsa «Siguiente paso» para ver dónde falla el camino y qué flecha lo arregla.',
				widget: {
					type: 'debug',
					start: p.start,
					goal: p.goal,
					obstacles: p.obstacles,
					moves: p.moves,
					bugIndex: p.bugIndex,
					fixDir: p.fixDir,
					bugKind: p.bugKind
				}
			};
	}
}

/**
 * Unit P4 · Instrucciones paso a paso: computational thinking with sequences, obstacles,
 * «Repetir N veces» loops, and finding a bug in a short instruction list.
 */
export const instructions: Activity<InstructionsProblem, InstructionsDemo, null, number> = {
	id: 'instructions',
	mistakes: INSTRUCTIONS_MISTAKES,
	initialWork: () => null,
	key: problemKey,
	isCorrect: (p, answer) => Number.isInteger(answer) && answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseInstructions(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as InstructionsMistake, support),
	worked: workedInstructions,
	demoNeedsDone: () => true,
	refuerzo: refuerzoFor,
	checkInText: 'Lee las instrucciones y responde.'
};

/** Helper to check whether a trace/loop-trace simulation ends cleanly. */
export const endOfMoves = (start: Pos, moves: readonly Dir[], obstacles: readonly Pos[]) => simulate(start, moves, obstacles).end;
