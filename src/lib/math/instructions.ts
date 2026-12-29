import { between, pick, rng } from './random';

/**
 * Computational thinking (P4 · Instrucciones paso a paso):
 * A 5 × 5 grid indexed left-to-right (x: 0..COLS-1) and top-to-bottom (y: 0..ROWS-1).
 * Independent of G10 coordinates because P4's only prerequisite is G1.
 */

export const COLS = 5;
export const ROWS = 5;

export type Dir = 'up' | 'down' | 'left' | 'right';
export type Pos = { x: number; y: number };

export type StepInstr = { kind: 'step'; dir: Dir };
export type LoopInstr = { kind: 'loop'; times: number; body: Dir[] };
export type Instr = StepInstr | LoopInstr;

export const DIRS: readonly Dir[] = ['up', 'down', 'left', 'right'];

export const DELTA: Record<Dir, Pos> = {
	up: { x: 0, y: -1 },
	down: { x: 0, y: 1 },
	left: { x: -1, y: 0 },
	right: { x: 1, y: 0 }
};

export const OPPOSITE: Record<Dir, Dir> = {
	up: 'down',
	down: 'up',
	left: 'right',
	right: 'left'
};

export const DIR_LABEL: Record<Dir, string> = {
	up: 'arriba',
	down: 'abajo',
	left: 'izquierda',
	right: 'derecha'
};

export const DIR_TOWARDS: Record<Dir, string> = {
	up: 'arriba',
	down: 'abajo',
	left: 'a la izquierda',
	right: 'a la derecha'
};

export const DIR_ARROW: Record<Dir, string> = {
	up: '↑',
	down: '↓',
	left: '←',
	right: '→'
};

export const pasos = (n: number): string => `${n} ${n === 1 ? 'paso' : 'pasos'}`;
export const veces = (n: number): string => `${n} ${n === 1 ? 'vez' : 'veces'}`;

export const cellIndex = (p: Pos, cols = COLS): number => p.y * cols + p.x;
export const indexToPos = (index: number, cols = COLS): Pos => ({ x: index % cols, y: Math.floor(index / cols) });
export const samePos = (a: Pos, b: Pos): boolean => a.x === b.x && a.y === b.y;
export const inBounds = (p: Pos, cols = COLS, rows = ROWS): boolean => p.x >= 0 && p.x < cols && p.y >= 0 && p.y < rows;
export const hasPos = (list: readonly Pos[], p: Pos): boolean => list.some((q) => samePos(q, p));
export const stepPos = (p: Pos, dir: Dir): Pos => ({ x: p.x + DELTA[dir].x, y: p.y + DELTA[dir].y });

export const INSTRUCTIONS_MISTAKES = [
	'instructions:ignored-loop',
	'instructions:wrong-repeat-count',
	'instructions:wrong-direction',
	'instructions:hit-obstacle',
	'instructions:unknown'
] as const;
export type InstructionsMistake = (typeof INSTRUCTIONS_MISTAKES)[number];

export type SequenceOption = { moves: Dir[]; mistake: InstructionsMistake | null };
export type LoopOption = { loop: LoopInstr; mistake: InstructionsMistake | null };

export type InstructionsProblem =
	| { type: 'trace'; start: Pos; obstacles: Pos[]; moves: Dir[] }
	| { type: 'choose-sequence'; start: Pos; goal: Pos; obstacles: Pos[]; options: SequenceOption[] }
	| { type: 'loop-trace'; start: Pos; obstacles: Pos[]; program: Instr[] }
	| { type: 'compress-loop'; start: Pos; obstacles: Pos[]; expanded: Dir[]; options: LoopOption[] }
	| {
			type: 'find-bug';
			start: Pos;
			goal: Pos;
			obstacles: Pos[];
			moves: Dir[];
			bugIndex: number;
			fixDir: Dir;
			bugKind: 'obstacle' | 'direction';
	  };

/** Flattens a program (steps and loops) into individual directional moves. */
export function expand(program: readonly Instr[]): Dir[] {
	const out: Dir[] = [];
	for (const instr of program) {
		if (instr.kind === 'step') out.push(instr.dir);
		else {
			for (let i = 0; i < instr.times; i++) {
				for (const dir of instr.body) out.push(dir);
			}
		}
	}
	return out;
}

export type SimResult = {
	path: Pos[];
	end: Pos;
	hitObstacleAt: number | null;
	outOfBoundsAt: number | null;
	valid: boolean;
};

/** Executes a flat list of moves from `start`, stopping before the first obstacle or wall. */
export function simulate(start: Pos, moves: readonly Dir[], obstacles: readonly Pos[], cols = COLS, rows = ROWS): SimResult {
	const path: Pos[] = [{ ...start }];
	let cur: Pos = { ...start };
	for (let i = 0; i < moves.length; i++) {
		const next = stepPos(cur, moves[i]);
		if (!inBounds(next, cols, rows)) {
			return { path, end: cur, hitObstacleAt: null, outOfBoundsAt: i, valid: false };
		}
		if (hasPos(obstacles, next)) {
			return { path, end: cur, hitObstacleAt: i, outOfBoundsAt: null, valid: false };
		}
		cur = next;
		path.push(cur);
	}
	return { path, end: cur, hitObstacleAt: null, outOfBoundsAt: null, valid: true };
}

/** The canonical numeric answer (cell index, option index, or buggy step index). */
export function answerOf(p: InstructionsProblem): number {
	switch (p.type) {
		case 'trace':
			return cellIndex(simulate(p.start, p.moves, p.obstacles).end);
		case 'loop-trace':
			return cellIndex(simulate(p.start, expand(p.program), p.obstacles).end);
		case 'choose-sequence':
			return p.options.findIndex((o) => o.mistake === null);
		case 'compress-loop':
			return p.options.findIndex((o) => o.mistake === null);
		case 'find-bug':
			return p.bugIndex;
	}
}

/** Describes a move list concisely in Spanish words without emoji. */
export function movesText(moves: readonly Dir[]): string {
	return moves.map((d) => DIR_ARROW[d]).join(' ');
}

/** Describes a loop concisely in Spanish: «Repetir 3 veces: → ↑». */
export function loopText(loop: LoopInstr): string {
	return `Repetir ${veces(loop.times)}: ${movesText(loop.body)}`;
}

/** Describes a list of moves as grouped readable phrases: «2 pasos a la derecha, 1 paso arriba». */
export function narrateMoves(moves: readonly Dir[]): string {
	if (!moves.length) return '';
	const groups: { dir: Dir; n: number }[] = [];
	for (const dir of moves) {
		const last = groups[groups.length - 1];
		if (last && last.dir === dir) last.n++;
		else groups.push({ dir, n: 1 });
	}
	return groups.map((g) => `${pasos(g.n)} ${DIR_TOWARDS[g.dir]}`).join(', ');
}

/** Diagnoses a wrong answer using the fixed precedence order of INSTRUCTIONS_MISTAKES. */
export function diagnoseInstructions(p: InstructionsProblem, answer: number): InstructionsMistake {
	if (!Number.isInteger(answer) || answer < 0) return 'instructions:unknown';
	if (answer === answerOf(p)) return 'instructions:unknown';

	if (p.type === 'choose-sequence' || p.type === 'compress-loop') {
		return p.options[answer]?.mistake ?? 'instructions:unknown';
	}

	if (p.type === 'find-bug') {
		return p.bugKind === 'obstacle' ? 'instructions:hit-obstacle' : 'instructions:wrong-direction';
	}

	if (answer >= COLS * ROWS) return 'instructions:unknown';
	const picked = indexToPos(answer);
	if (hasPos(p.obstacles, picked)) return 'instructions:hit-obstacle';

	if (p.type === 'loop-trace') {
		const ignoredMoves = expand(p.program.map((i) => (i.kind === 'loop' ? { ...i, times: 1 } : i)));
		const ignored = simulate(p.start, ignoredMoves, p.obstacles);
		if (ignored.valid && samePos(ignored.end, picked)) return 'instructions:ignored-loop';

		for (const delta of [-1, 1]) {
			const wrongMoves = expand(p.program.map((i) => (i.kind === 'loop' ? { ...i, times: Math.max(1, i.times + delta) } : i)));
			const wrong = simulate(p.start, wrongMoves, p.obstacles);
			if (wrong.valid && samePos(wrong.end, picked)) return 'instructions:wrong-repeat-count';
		}

		// Any single direction changed inside expanded moves
		const flat = expand(p.program);
		if (matchesSingleDirError(p.start, flat, p.obstacles, picked)) return 'instructions:wrong-direction';
		return 'instructions:unknown';
	}

	// trace
	if (matchesSingleDirError(p.start, p.moves, p.obstacles, picked)) return 'instructions:wrong-direction';
	return 'instructions:unknown';
}

function matchesSingleDirError(start: Pos, moves: readonly Dir[], obstacles: readonly Pos[], target: Pos): boolean {
	for (let i = 0; i < moves.length; i++) {
		for (const alt of DIRS) {
			if (alt === moves[i]) continue;
			const copy = [...moves];
			copy[i] = alt;
			const sim = simulate(start, copy, obstacles);
			if (sim.valid && samePos(sim.end, target)) return true;
		}
	}
	return false;
}

/** Spreads neighbouring seeds apart, so Steps seeded n and n + 1 differ noticeably. */
function mix(seed: number): number {
	let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
	h ^= h >>> 13;
	h = Math.imul(h, 0xc2b2ae35);
	return (h ^ (h >>> 16)) >>> 0;
}

function shuffle<T>(r: () => number, items: T[]): T[] {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

function allCells(): Pos[] {
	const out: Pos[] = [];
	for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) out.push({ x, y });
	return out;
}

function randomWalk(r: () => number, start: Pos, length: number, obstacles: readonly Pos[] = []): Dir[] | null {
	const moves: Dir[] = [];
	const visited: Pos[] = [start];
	let cur = start;
	for (let i = 0; i < length; i++) {
		const prev = moves[moves.length - 1];
		const choices = DIRS.filter((d) => {
			if (prev && d === OPPOSITE[prev]) return false;
			const next = stepPos(cur, d);
			if (!inBounds(next)) return false;
			if (hasPos(obstacles, next)) return false;
			if (hasPos(visited, next)) return false;
			return true;
		});
		if (!choices.length) return null;
		const dir = pick(r, choices);
		moves.push(dir);
		cur = stepPos(cur, dir);
		visited.push(cur);
	}
	return moves;
}

/** Generates a flat sequence trace problem (tap the ending square). */
export function generateTrace(seed: number, length = 4, obstacleCount = 2): Extract<InstructionsProblem, { type: 'trace' }> {
	const r = rng(mix(seed * 17 + length * 3 + obstacleCount));
	for (let attempt = 0; attempt < 200; attempt++) {
		const start: Pos = { x: between(r, 0, COLS - 1), y: between(r, 0, ROWS - 1) };
		const moves = randomWalk(r, start, length);
		if (!moves) continue;
		const sim = simulate(start, moves, []);
		if (!sim.valid || samePos(sim.end, start)) continue;
		const free = shuffle(
			r,
			allCells().filter((c) => !hasPos(sim.path, c))
		);
		const obstacles = free.slice(0, Math.min(obstacleCount, free.length));
		// Also keep at least one obstacle adjacent to the path when possible, so obstacles feel relevant.
		return { type: 'trace', start, obstacles, moves };
	}
	return {
		type: 'trace',
		start: { x: 0, y: 3 },
		obstacles: [
			{ x: 1, y: 2 },
			{ x: 3, y: 3 }
		].slice(0, obstacleCount),
		moves: (['right', 'right', 'up', 'right'] as Dir[]).slice(0, length)
	};
}

/** Generates a choose-sequence problem (3 paths: 1 hits goal cleanly, 1 hits an obstacle, 1 goes wrong way). */
export function generateChooseSequence(seed: number, length = 4): Extract<InstructionsProblem, { type: 'choose-sequence' }> {
	const r = rng(mix(seed * 29 + length * 5 + 1));
	for (let attempt = 0; attempt < 300; attempt++) {
		const start: Pos = { x: between(r, 0, COLS - 1), y: between(r, 0, ROWS - 1) };
		const moves = randomWalk(r, start, length);
		if (!moves) continue;
		const goodSim = simulate(start, moves, []);
		if (!goodSim.valid || samePos(goodSim.end, start)) continue;
		const goal = goodSim.end;

		// Build a distractor that hits an obstacle placed off the valid path.
		const freeOffPath = shuffle(
			r,
			allCells().filter((c) => !hasPos(goodSim.path, c))
		);
		let obsCandidate: Pos | null = null;
		let hitMoves: Dir[] | null = null;
		for (let i = 1; i < moves.length && !hitMoves; i++) {
			for (const alt of DIRS) {
				if (alt === moves[i]) continue;
				const next = stepPos(goodSim.path[i], alt);
				if (!inBounds(next) || hasPos(goodSim.path, next)) continue;
				const candidate = [...moves];
				candidate[i] = alt;
				obsCandidate = next;
				hitMoves = candidate;
				break;
			}
		}
		if (!hitMoves || !obsCandidate) continue;

		const obstacles: Pos[] = [obsCandidate];
		for (const c of freeOffPath) {
			if (obstacles.length >= 2) break;
			if (!samePos(c, obsCandidate)) obstacles.push(c);
		}
		const hitSim = simulate(start, hitMoves, obstacles);
		if (hitSim.hitObstacleAt === null) continue;

		// Build a wrong-direction distractor that differs from both and misses goal cleanly.
		let wrongMoves: Dir[] | null = null;
		for (let i = 0; i < moves.length && !wrongMoves; i++) {
			for (const alt of shuffle(r, [...DIRS])) {
				if (alt === moves[i]) continue;
				const candidate = [...moves];
				candidate[i] = alt;
				if (candidate.join(',') === hitMoves.join(',')) continue;
				const ws = simulate(start, candidate, obstacles);
				if (ws.valid && !samePos(ws.end, goal)) {
					wrongMoves = candidate;
					break;
				}
			}
		}
		if (!wrongMoves) continue;

		const options = shuffle<SequenceOption>(r, [
			{ moves, mistake: null },
			{ moves: hitMoves, mistake: 'instructions:hit-obstacle' },
			{ moves: wrongMoves, mistake: 'instructions:wrong-direction' }
		]);
		return { type: 'choose-sequence', start, goal, obstacles, options };
	}

	return FALLBACK_CHOOSE_SEQUENCE;
}

/** Exported fallback used when random search exhausts attempts; tested directly. */
export const FALLBACK_CHOOSE_SEQUENCE: Extract<InstructionsProblem, { type: 'choose-sequence' }> = {
	type: 'choose-sequence',
	start: { x: 0, y: 3 },
	goal: { x: 2, y: 1 },
	obstacles: [
		{ x: 1, y: 2 },
		{ x: 3, y: 3 }
	],
	options: [
		{ moves: ['right', 'right', 'up', 'up'], mistake: null },
		{ moves: ['right', 'up', 'right', 'up'], mistake: 'instructions:hit-obstacle' },
		{ moves: ['up', 'up', 'right', 'up'], mistake: 'instructions:wrong-direction' }
	]
};

const LOOP_BODIES: readonly Dir[][] = [
	['right', 'up'],
	['right', 'down'],
	['left', 'up'],
	['left', 'down'],
	['up', 'right'],
	['down', 'right'],
	['up', 'left'],
	['down', 'left'],
	['right', 'right', 'up'],
	['right', 'right', 'down'],
	['up', 'right', 'right'],
	['down', 'left', 'left'],
	['right'],
	['left'],
	['up'],
	['down']
];

/** Generates a loop-trace problem («Repetir N veces: [...]» plus optional extra step). */
export function generateLoopTrace(seed: number, withExtraStep = false): Extract<InstructionsProblem, { type: 'loop-trace' }> {
	const r = rng(mix(seed * 37 + (withExtraStep ? 11 : 3)));
	const bodies = LOOP_BODIES.filter((b) => b.length <= 2);
	for (let attempt = 0; attempt < 300; attempt++) {
		const body = pick(r, bodies);
		const times = body.length === 1 ? between(r, 3, 4) : between(r, 2, 3);
		const start: Pos = { x: between(r, 0, COLS - 1), y: between(r, 0, ROWS - 1) };
		const loop: LoopInstr = { kind: 'loop', times, body: [...body] };
		let program: Instr[] = [loop];
		if (withExtraStep) {
			const baseSim = simulate(start, expand([loop]), []);
			if (!baseSim.valid) continue;
			const extraCandidates = DIRS.filter((d) => inBounds(stepPos(baseSim.end, d)));
			if (!extraCandidates.length) continue;
			const extra: StepInstr = { kind: 'step', dir: pick(r, extraCandidates) };
			program = r() < 0.5 ? [loop, extra] : [extra, loop];
		}

		const flat = expand(program);
		const sim = simulate(start, flat, []);
		if (!sim.valid || samePos(sim.end, start)) continue;

		const ignored = simulate(start, expand(program.map((i) => (i.kind === 'loop' ? { ...i, times: 1 } : i))), []);
		if (!ignored.valid || samePos(ignored.end, sim.end)) continue;

		const less = simulate(start, expand(program.map((i) => (i.kind === 'loop' ? { ...i, times: i.times - 1 } : i))), []);
		if (!less.valid || samePos(less.end, sim.end)) continue;

		const protectedCells = [...sim.path, ...ignored.path, ...less.path];
		const free = shuffle(
			r,
			allCells().filter((c) => !hasPos(protectedCells, c))
		);
		const obstacles = free.slice(0, Math.min(1, free.length));
		return { type: 'loop-trace', start, obstacles, program };
	}

	return {
		type: 'loop-trace',
		start: { x: 0, y: 4 },
		obstacles: [{ x: 4, y: 0 }],
		program: withExtraStep
			? [
					{ kind: 'loop', times: 2, body: ['right', 'up'] },
					{ kind: 'step', dir: 'right' }
				]
			: [{ kind: 'loop', times: 3, body: ['right', 'up'] }]
	};
}

/** Generates a compress-loop problem: match an expanded repeated pattern to its `Repetir N veces` loop. */
export function generateCompressLoop(seed: number): Extract<InstructionsProblem, { type: 'compress-loop' }> {
	const r = rng(mix(seed * 41 + 13));
	const candidates = LOOP_BODIES.filter((b) => b.length === 2);
	for (let attempt = 0; attempt < 200; attempt++) {
		const body = [...pick(r, candidates)];
		const times = between(r, 2, 3);
		const start: Pos = { x: between(r, 0, COLS - 1), y: between(r, 0, ROWS - 1) };
		const rightLoop: LoopInstr = { kind: 'loop', times, body };
		const expanded = expand([rightLoop]);
		const sim = simulate(start, expanded, []);
		if (!sim.valid) continue;

		const wrongCount: LoopInstr = { kind: 'loop', times: times === 2 ? 3 : 2, body };
		const wrongDirBody = r() < 0.5 ? [body[1], body[0]] : [body[0], OPPOSITE[body[1]]];
		const wrongDir: LoopInstr = { kind: 'loop', times, body: wrongDirBody };

		const rightKey = expand([rightLoop]).join(',');
		if (expand([wrongCount]).join(',') === rightKey || expand([wrongDir]).join(',') === rightKey) continue;

		const free = shuffle(
			r,
			allCells().filter((c) => !hasPos(sim.path, c))
		);
		const obstacles = free.slice(0, Math.min(1, free.length));
		const options = shuffle<LoopOption>(r, [
			{ loop: rightLoop, mistake: null },
			{ loop: wrongCount, mistake: 'instructions:wrong-repeat-count' },
			{ loop: wrongDir, mistake: 'instructions:wrong-direction' }
		]);
		return { type: 'compress-loop', start, obstacles, expanded, options };
	}

	return {
		type: 'compress-loop',
		start: { x: 0, y: 4 },
		obstacles: [{ x: 4, y: 0 }],
		expanded: ['right', 'up', 'right', 'up', 'right', 'up'],
		options: [
			{ loop: { kind: 'loop', times: 3, body: ['right', 'up'] }, mistake: null },
			{ loop: { kind: 'loop', times: 2, body: ['right', 'up'] }, mistake: 'instructions:wrong-repeat-count' },
			{ loop: { kind: 'loop', times: 3, body: ['up', 'right'] }, mistake: 'instructions:wrong-direction' }
		]
	};
}

/** True when `bugIndex` is the only step whose single-direction change reaches `goal` cleanly. */
export function hasUniqueBugFix(start: Pos, goal: Pos, obstacles: readonly Pos[], moves: readonly Dir[], bugIndex: number): boolean {
	for (let j = 0; j < moves.length; j++) {
		if (j === bugIndex) continue;
		for (const alt of DIRS) {
			if (alt === moves[j]) continue;
			const copy = moves.map((d, i) => (i === j ? alt : d));
			const sim = simulate(start, copy, obstacles);
			if (sim.valid && samePos(sim.end, goal)) return false;
		}
	}
	return true;
}

/** Exported fallbacks used when random search exhausts attempts; tested directly. */
export const FALLBACK_FIND_BUG_OBSTACLE: Extract<InstructionsProblem, { type: 'find-bug' }> = {
	type: 'find-bug',
	start: { x: 0, y: 3 },
	goal: { x: 3, y: 2 },
	obstacles: [{ x: 1, y: 2 }],
	moves: ['right', 'up', 'up', 'right'],
	bugIndex: 1,
	fixDir: 'right',
	bugKind: 'obstacle'
};

export const FALLBACK_FIND_BUG_DIRECTION: Extract<InstructionsProblem, { type: 'find-bug' }> = {
	type: 'find-bug',
	start: { x: 0, y: 3 },
	goal: { x: 3, y: 2 },
	obstacles: [{ x: 1, y: 1 }],
	moves: ['right', 'right', 'down', 'right'],
	bugIndex: 2,
	fixDir: 'up',
	bugKind: 'direction'
};

/** Generates a find-bug problem where exactly one step can be changed to reach `goal` cleanly. */
export function generateFindBug(
	seed: number,
	bugKind: 'obstacle' | 'direction' = seed % 2 === 0 ? 'obstacle' : 'direction'
): Extract<InstructionsProblem, { type: 'find-bug' }> {
	const r = rng(mix(seed * 53 + (bugKind === 'obstacle' ? 7 : 19)));
	for (let attempt = 0; attempt < 600; attempt++) {
		const length = between(r, 4, 5);
		const start: Pos = { x: between(r, 0, COLS - 1), y: between(r, 0, ROWS - 1) };
		const goodMoves = randomWalk(r, start, length);
		if (!goodMoves) continue;
		const goodSim = simulate(start, goodMoves, []);
		if (!goodSim.valid || samePos(goodSim.end, start)) continue;
		const goal = goodSim.end;

		if (bugKind === 'obstacle') {
			const bugIndex = between(r, 1, length - 1);
			const before = goodSim.path[bugIndex];
			const alts = shuffle(
				r,
				DIRS.filter((d) => {
					if (d === goodMoves[bugIndex]) return false;
					const next = stepPos(before, d);
					return inBounds(next) && !hasPos(goodSim.path, next);
				})
			);
			if (!alts.length) continue;
			const badDir = alts[0];
			const obs = stepPos(before, badDir);
			const extra = shuffle(
				r,
				allCells().filter((c) => !hasPos(goodSim.path, c) && !samePos(c, obs))
			).slice(0, 1);
			const obstacles = [obs, ...extra];
			const badMoves = goodMoves.map((d, i) => (i === bugIndex ? badDir : d));
			const badSim = simulate(start, badMoves, obstacles);
			if (badSim.hitObstacleAt !== bugIndex) continue;
			if (!hasUniqueBugFix(start, goal, obstacles, badMoves, bugIndex)) continue;
			return {
				type: 'find-bug',
				start,
				goal,
				obstacles,
				moves: badMoves,
				bugIndex,
				fixDir: goodMoves[bugIndex],
				bugKind: 'obstacle'
			};
		}

		// bugKind === 'direction'
		const bugIndex = between(r, 0, length - 1);
		const freeOffPath = shuffle(
			r,
			allCells().filter((c) => !hasPos(goodSim.path, c))
		);
		const obstacles = freeOffPath.slice(0, 1);
		const alts = shuffle(
			r,
			DIRS.filter((d) => d !== goodMoves[bugIndex])
		);
		for (const badDir of alts) {
			const badMoves = goodMoves.map((d, i) => (i === bugIndex ? badDir : d));
			const badSim = simulate(start, badMoves, obstacles);
			if (badSim.hitObstacleAt !== null) continue;
			if (badSim.valid && samePos(badSim.end, goal)) continue;
			if (!hasUniqueBugFix(start, goal, obstacles, badMoves, bugIndex)) continue;
			return {
				type: 'find-bug',
				start,
				goal,
				obstacles,
				moves: badMoves,
				bugIndex,
				fixDir: goodMoves[bugIndex],
				bugKind: 'direction'
			};
		}
	}

	return bugKind === 'obstacle' ? FALLBACK_FIND_BUG_OBSTACLE : FALLBACK_FIND_BUG_DIRECTION;
}
