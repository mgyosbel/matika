import { describe, expect, it } from 'vitest';
import {
	answerOf,
	cellIndex,
	COLS,
	diagnoseInstructions,
	expand,
	FALLBACK_CHOOSE_SEQUENCE,
	FALLBACK_FIND_BUG_DIRECTION,
	FALLBACK_FIND_BUG_OBSTACLE,
	generateChooseSequence,
	generateCompressLoop,
	generateFindBug,
	generateLoopTrace,
	generateTrace,
	hasPos,
	hasUniqueBugFix,
	inBounds,
	INSTRUCTIONS_MISTAKES,
	pasos,
	ROWS,
	samePos,
	simulate,
	veces,
	type Instr,
	type Pos
} from './instructions';

describe('expand & simulate', () => {
	it('expands flat steps and Repetir N veces loops in order', () => {
		const program: Instr[] = [
			{ kind: 'step', dir: 'right' },
			{ kind: 'loop', times: 3, body: ['up', 'right'] },
			{ kind: 'step', dir: 'down' }
		];
		expect(expand(program)).toEqual(['right', 'up', 'right', 'up', 'right', 'up', 'right', 'down']);
	});

	it('simulates a valid path to the ending square', () => {
		const start: Pos = { x: 0, y: 4 };
		const res = simulate(start, ['right', 'right', 'up'], [{ x: 1, y: 3 }]);
		expect(res.valid).toBe(true);
		expect(res.end).toEqual({ x: 2, y: 3 });
		expect(res.hitObstacleAt).toBeNull();
		expect(res.outOfBoundsAt).toBeNull();
		expect(res.path).toEqual([
			{ x: 0, y: 4 },
			{ x: 1, y: 4 },
			{ x: 2, y: 4 },
			{ x: 2, y: 3 }
		]);
	});

	it('stops and reports obstacle collisions and out-of-bounds moves', () => {
		const hit = simulate({ x: 0, y: 2 }, ['right', 'right', 'up'], [{ x: 2, y: 2 }]);
		expect(hit.valid).toBe(false);
		expect(hit.hitObstacleAt).toBe(1);
		expect(hit.outOfBoundsAt).toBeNull();
		expect(hit.end).toEqual({ x: 1, y: 2 });

		const oob = simulate({ x: 0, y: 0 }, ['up', 'right'], []);
		expect(oob.valid).toBe(false);
		expect(oob.outOfBoundsAt).toBe(0);
		expect(oob.hitObstacleAt).toBeNull();
		expect(oob.end).toEqual({ x: 0, y: 0 });
	});

	it('formats Spanish singular and plural correctly', () => {
		expect(pasos(1)).toBe('1 paso');
		expect(pasos(3)).toBe('3 pasos');
		expect(veces(1)).toBe('1 vez');
		expect(veces(4)).toBe('4 veces');
	});
});

describe('generators', () => {
	it('generates deterministic, valid trace problems across seeds', () => {
		expect(generateTrace(7, 4, 2)).toEqual(generateTrace(7, 4, 2));
		for (let seed = 0; seed < 40; seed++) {
			const p = generateTrace(seed, 4, 2);
			const sim = simulate(p.start, p.moves, p.obstacles);
			expect(sim.valid).toBe(true);
			expect(samePos(sim.end, p.start)).toBe(false);
			expect(hasPos(p.obstacles, p.start)).toBe(false);
			expect(hasPos(p.obstacles, sim.end)).toBe(false);
			expect(answerOf(p)).toBe(cellIndex(sim.end));
		}
	});

	it('generates choose-sequence problems with one valid path to goal and distinct distractors', () => {
		for (let seed = 0; seed < 40; seed++) {
			const p = generateChooseSequence(seed, seed % 2 === 0 ? 4 : 5);
			expect(p.options).toHaveLength(3);
			const validIdx = p.options.filter((o) => {
				const sim = simulate(p.start, o.moves, p.obstacles);
				return sim.valid && samePos(sim.end, p.goal);
			});
			expect(validIdx).toHaveLength(1);
			expect(p.options.filter((o) => o.mistake === null)).toHaveLength(1);
			const serialized = p.options.map((o) => o.moves.join(','));
			expect(new Set(serialized).size).toBe(3);
			expect(p.options.some((o) => o.mistake === 'instructions:hit-obstacle')).toBe(true);
			expect(answerOf(p)).toBe(p.options.findIndex((o) => o.mistake === null));
		}
	});

	it('generates loop-trace problems whose loop mistakes are distinct and diagnosable', () => {
		for (let seed = 0; seed < 40; seed++) {
			const p = generateLoopTrace(seed, seed % 2 === 0);
			const sim = simulate(p.start, expand(p.program), p.obstacles);
			expect(sim.valid).toBe(true);
			expect(samePos(sim.end, p.start)).toBe(false);
			expect(answerOf(p)).toBe(cellIndex(sim.end));

			const loop = p.program.find((i) => i.kind === 'loop');
			expect(loop).toBeTruthy();
			const ignored = simulate(p.start, expand(p.program.map((i) => (i.kind === 'loop' ? { ...i, times: 1 } : i))), p.obstacles);
			expect(ignored.valid).toBe(true);
			expect(samePos(ignored.end, sim.end)).toBe(false);
			expect(diagnoseInstructions(p, cellIndex(ignored.end))).toBe('instructions:ignored-loop');

			const less = simulate(p.start, expand(p.program.map((i) => (i.kind === 'loop' ? { ...i, times: i.times - 1 } : i))), p.obstacles);
			if (less.valid && !samePos(less.end, sim.end) && !samePos(less.end, ignored.end)) {
				expect(diagnoseInstructions(p, cellIndex(less.end))).toBe('instructions:wrong-repeat-count');
			}
		}
	});

	it('generates compress-loop problems where only the right loop matches the expanded steps', () => {
		for (let seed = 0; seed < 40; seed++) {
			const p = generateCompressLoop(seed);
			expect(p.options).toHaveLength(3);
			const matching = p.options.filter((o) => expand([o.loop]).join(',') === p.expanded.join(','));
			expect(matching).toHaveLength(1);
			expect(p.options.filter((o) => o.mistake === null)).toHaveLength(1);
			expect(p.options.some((o) => o.mistake === 'instructions:wrong-repeat-count')).toBe(true);
			expect(answerOf(p)).toBe(p.options.findIndex((o) => o.mistake === null));
		}
	});

	it('generates find-bug problems with a unique single-step fix across 200 seeds', () => {
		let sawObstacle = false;
		let sawDirection = false;
		for (let seed = 0; seed < 200; seed++) {
			for (const kind of ['obstacle', 'direction'] as const) {
				const p = generateFindBug(seed, kind);
				if (p.bugKind === 'obstacle') sawObstacle = true;
				if (p.bugKind === 'direction') sawDirection = true;

				const badSim = simulate(p.start, p.moves, p.obstacles);
				if (p.bugKind === 'obstacle') {
					expect(badSim.hitObstacleAt).toBe(p.bugIndex);
				} else {
					expect(samePos(badSim.end, p.goal) && badSim.valid).toBe(false);
				}

				const fixed = p.moves.map((d, i) => (i === p.bugIndex ? p.fixDir : d));
				const goodSim = simulate(p.start, fixed, p.obstacles);
				expect(goodSim.valid).toBe(true);
				expect(samePos(goodSim.end, p.goal)).toBe(true);
				expect(p.moves[p.bugIndex]).not.toBe(p.fixDir);
				expect(hasUniqueBugFix(p.start, p.goal, p.obstacles, p.moves, p.bugIndex), `seed=${seed} kind=${kind}`).toBe(true);
				expect(answerOf(p)).toBe(p.bugIndex);
				expect(inBounds(p.goal, COLS, ROWS)).toBe(true);
			}
		}
		expect(sawObstacle).toBe(true);
		expect(sawDirection).toBe(true);
	});

	it('validates all exported fallbacks directly', () => {
		const cs = FALLBACK_CHOOSE_SEQUENCE;
		expect(cs.options.filter((o) => o.mistake === null)).toHaveLength(1);
		for (const opt of cs.options) {
			const sim = simulate(cs.start, opt.moves, cs.obstacles);
			if (opt.mistake === null) {
				expect(sim.valid).toBe(true);
				expect(samePos(sim.end, cs.goal)).toBe(true);
			} else if (opt.mistake === 'instructions:hit-obstacle') {
				expect(sim.hitObstacleAt).not.toBeNull();
			} else {
				expect(sim.valid).toBe(true);
				expect(samePos(sim.end, cs.goal)).toBe(false);
			}
		}

		for (const fb of [FALLBACK_FIND_BUG_OBSTACLE, FALLBACK_FIND_BUG_DIRECTION]) {
			const bad = simulate(fb.start, fb.moves, fb.obstacles);
			if (fb.bugKind === 'obstacle') expect(bad.hitObstacleAt).toBe(fb.bugIndex);
			else expect(bad.valid && samePos(bad.end, fb.goal)).toBe(false);
			const fixed = fb.moves.map((d, i) => (i === fb.bugIndex ? fb.fixDir : d));
			const good = simulate(fb.start, fixed, fb.obstacles);
			expect(good.valid).toBe(true);
			expect(samePos(good.end, fb.goal)).toBe(true);
			expect(hasUniqueBugFix(fb.start, fb.goal, fb.obstacles, fb.moves, fb.bugIndex)).toBe(true);
		}
	});
});

describe('diagnoseInstructions', () => {
	it('reports all instructions:-prefixed mistake ids accurately', () => {
		expect(INSTRUCTIONS_MISTAKES).toEqual([
			'instructions:ignored-loop',
			'instructions:wrong-repeat-count',
			'instructions:wrong-direction',
			'instructions:hit-obstacle',
			'instructions:unknown'
		]);

		// Obstacle tap on trace
		const traceP = generateTrace(2, 4, 2);
		expect(diagnoseInstructions(traceP, cellIndex(traceP.obstacles[0]))).toBe('instructions:hit-obstacle');

		// Flip one direction on trace → wrong-direction
		const flipped = [...traceP.moves];
		flipped[0] = flipped[0] === 'right' ? 'left' : flipped[0] === 'left' ? 'right' : flipped[0] === 'up' ? 'down' : 'up';
		const flipSim = simulate(traceP.start, flipped, traceP.obstacles);
		if (flipSim.valid && !samePos(flipSim.end, simulate(traceP.start, traceP.moves, traceP.obstacles).end)) {
			expect(diagnoseInstructions(traceP, cellIndex(flipSim.end))).toBe('instructions:wrong-direction');
		}

		// Out of range / random cell → unknown
		expect(diagnoseInstructions(traceP, -1)).toBe('instructions:unknown');

		// Choose sequence uses option mistake
		const chooseP = generateChooseSequence(3, 4);
		const hitIdx = chooseP.options.findIndex((o) => o.mistake === 'instructions:hit-obstacle');
		expect(diagnoseInstructions(chooseP, hitIdx)).toBe('instructions:hit-obstacle');

		// Find bug wrong pick reports bugKind-specific mistake
		const bugObs = generateFindBug(2, 'obstacle');
		const otherObs = bugObs.bugIndex === 0 ? 1 : 0;
		expect(diagnoseInstructions(bugObs, otherObs)).toBe('instructions:hit-obstacle');

		const bugDir = generateFindBug(3, 'direction');
		const otherDir = bugDir.bugIndex === 0 ? 1 : 0;
		expect(diagnoseInstructions(bugDir, otherDir)).toBe('instructions:wrong-direction');
	});
});
