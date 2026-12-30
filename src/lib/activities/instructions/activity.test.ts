import { describe, expect, it } from 'vitest';
import {
	answerOf,
	cellIndex,
	expand,
	generateChooseSequence,
	generateCompressLoop,
	generateFindBug,
	generateLoopTrace,
	generateTrace,
	INSTRUCTIONS_MISTAKES,
	simulate
} from '$lib/math/instructions';
import { expectNoMatch } from '$lib/testing/texts';
import { instructions, promptText } from './activity';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const work = (answer: number) => ({ answer, support: 'independent' as const, work: null });

describe('instructions Activity', () => {
	it('uses unique instructions:-prefixed mistake ids', () => {
		expect(instructions.mistakes).toEqual(INSTRUCTIONS_MISTAKES);
		for (const m of instructions.mistakes) expect(m).toMatch(/^instructions:/);
	});

	it('provides clear matching prompts for every problem type without G10 coordinate labels', () => {
		const ps = [generateTrace(1), generateChooseSequence(1), generateLoopTrace(1), generateCompressLoop(1), generateFindBug(1)];
		for (const p of ps) {
			const prompt = promptText(p);
			expect(prompt.length).toBeGreaterThan(10);
			expect(prompt).not.toMatch(/\b[A-E][1-5]\b/);
		}
		expect(promptText(ps[0])).toContain('S');
		expect(promptText(ps[1])).toContain('M');
		expect(promptText(ps[2])).toContain('bucle');
		expect(promptText(ps[3])).toContain('bucle');
		expect(promptText(ps[4])).toContain('equivocado');
	});

	it('grades and diagnoses all problem types', () => {
		const traceP = generateTrace(2, 4, 2);
		expect(instructions.isCorrect(traceP, answerOf(traceP))).toBe(true);
		expect(instructions.diagnose(traceP, work(cellIndex(traceP.obstacles[0])))).toBe('instructions:hit-obstacle');

		const chooseP = generateChooseSequence(3, 4);
		expect(instructions.isCorrect(chooseP, answerOf(chooseP))).toBe(true);
		const hitIdx = chooseP.options.findIndex((o) => o.mistake === 'instructions:hit-obstacle');
		expect(instructions.diagnose(chooseP, work(hitIdx))).toBe('instructions:hit-obstacle');

		const loopP = generateLoopTrace(4, false);
		expect(instructions.isCorrect(loopP, answerOf(loopP))).toBe(true);
		const ignored = simulate(loopP.start, expand(loopP.program.map((i) => (i.kind === 'loop' ? { ...i, times: 1 } : i))), loopP.obstacles);
		expect(instructions.diagnose(loopP, work(cellIndex(ignored.end)))).toBe('instructions:ignored-loop');

		const compressP = generateCompressLoop(5);
		expect(instructions.isCorrect(compressP, answerOf(compressP))).toBe(true);
		const wrongCount = compressP.options.findIndex((o) => o.mistake === 'instructions:wrong-repeat-count');
		expect(instructions.diagnose(compressP, work(wrongCount))).toBe('instructions:wrong-repeat-count');

		const bugP = generateFindBug(6, 'obstacle');
		expect(instructions.isCorrect(bugP, answerOf(bugP))).toBe(true);
		expect(instructions.diagnose(bugP, work(bugP.bugIndex === 0 ? 1 : 0))).toBe('instructions:hit-obstacle');
	});

	it('keeps hints, worked texts, and Refuerzo free of emoji and coordinate labels, and accurate at every Support level', () => {
		const ps = [
			generateTrace(1),
			generateChooseSequence(2),
			generateLoopTrace(3, true),
			generateCompressLoop(4),
			generateFindBug(5, 'obstacle'),
			generateFindBug(6, 'direction')
		];
		const texts: string[] = [];
		for (const p of ps) {
			texts.push(promptText(p));
			const worked = instructions.worked(p);
			texts.push(worked);
			expect(worked).not.toMatch(/^¡?Bien/i);
			const ref = instructions.refuerzo?.(p);
			expect(ref).toBeTruthy();
			expect(ref?.kind).toBe('explore');
			if (ref) texts.push(ref.text);
			for (const m of INSTRUCTIONS_MISTAKES) {
				for (const s of SUPPORTS) {
					const h = instructions.hint(p, m, s);
					texts.push(h);
					expect(h.length).toBeGreaterThan(10);
				}
			}
		}
		expectNoMatch(texts, /\p{Extended_Pictographic}/u, /\b[A-E][1-5]\b/);
	});

	it('uses accurate hints for loop-trace order, hit-obstacle per problem type, and gridless checkInText', () => {
		expect(instructions.checkInText).not.toContain('cuadrícula');

		const loopP = generateLoopTrace(1, true);
		const traceP = generateTrace(1);
		const chooseP = generateChooseSequence(1);
		for (const s of SUPPORTS) {
			const loopDefault = instructions.hint(loopP, 'instructions:unknown', s);
			expect(loopDefault).not.toContain('primero lo que dice el bloque');
			expect(loopDefault).toContain('en orden');

			expect(instructions.hint(traceP, 'instructions:hit-obstacle', s)).not.toContain('esquivando');
			expect(instructions.hint(loopP, 'instructions:hit-obstacle', s)).not.toContain('esquivando');
			expect(instructions.hint(chooseP, 'instructions:hit-obstacle', s)).toContain('sin pisar');
		}
	});
});
