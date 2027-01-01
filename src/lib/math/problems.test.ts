import { describe, expect, it } from 'vitest';
import { needsRegrouping } from './column';
import { answerOfStory, barModel, diagnoseSolve, generateStory, isTrue, opOf, solveModel, STORY_TYPES, storyParts, type BarModel } from './problems';

const stories = () => STORY_TYPES.flatMap((type) => Array.from({ length: 150 }, (_, seed) => generateStory(seed, type)));

describe('generateStory', () => {
	it('keeps every number and answer from 2 to 99, without Regrouping (S4)', () => {
		for (const s of stories()) {
			const c = answerOfStory(s);
			for (const n of [s.x, s.y, c]) {
				expect(n).toBeGreaterThanOrEqual(2);
				expect(n).toBeLessThanOrEqual(99);
			}
			expect(s.x).toBeGreaterThan(s.y);
			expect(s.x - s.y).toBeGreaterThanOrEqual(2);
			expect(needsRegrouping(opOf(s.type), s.x, s.y)).toBe(false);
		}
	});

	it('adds only to join and «más que», subtracts in the rest', () => {
		expect(STORY_TYPES.filter((t) => opOf(t) === '+')).toEqual(['join', 'more']);
	});
});

const parts = (m: BarModel) => (m.kind === 'ppw' ? [m.whole, ...m.parts] : [m.rows[0].cell, m.rows[1].cell, m.diff]);

describe('barModel', () => {
	it('is always true: the whole is the sum of its parts, the longer bar is the shorter plus the difference', () => {
		for (const s of stories())
			for (const which of ['right', 'wrong'] as const) {
				const m = barModel(s, which);
				expect(isTrue(m)).toBe(true);
				if (m.kind === 'ppw') expect(m.whole.value).toBe(m.parts[0].value + m.parts[1].value);
				else expect(m.rows[0].cell.value).toBe(m.rows[1].cell.value + m.diff.value);
				expect(parts(m).filter((c) => c.role === 'q')).toHaveLength(1);
				expect(parts(m).filter((c) => c.role === 'x')).toHaveLength(1);
				expect(parts(m).filter((c) => c.role === 'y')).toHaveLength(1);
			}
	});

	it('puts the story numbers where they belong, and its ? is the answer', () => {
		for (const s of stories()) {
			const m = barModel(s, 'right');
			for (const c of parts(m)) if (c.role !== 'q') expect(c.value).toBe(c.role === 'x' ? s.x : s.y);
			expect(solveModel(m)).toBe(answerOfStory(s));
		}
	});

	it('never offers a second model that also fits: the wrong one gives another answer', () => {
		for (const s of stories()) expect(solveModel(barModel(s, 'wrong'))).not.toBe(answerOfStory(s));
	});

	it('uses a comparison model exactly for the compare stories', () => {
		for (const s of stories()) expect(barModel(s, 'right').kind === 'compare').toBe(['compare', 'more', 'less'].includes(s.type));
	});
});

describe('stories', () => {
	it('end in a question asking for the unknown, and the other questions are answered in the story', () => {
		for (const s of stories()) {
			const t = storyParts(s);
			expect(t.question).toMatch(/^¿.*\?$/);
			expect(t.known).toHaveLength(2);
			for (const k of t.known) expect(k).not.toBe(t.question);
			expect(t.statement).toContain(String(s.x));
			expect(t.statement).toContain(String(s.y));
			expect(t.statement).not.toContain('?');
		}
	});

	it('use no money and no emoji', () => {
		for (const s of stories()) {
			const t = storyParts(s);
			for (const line of [t.statement, t.question, ...t.known, t.frame.join(' ')]) {
				expect(line).not.toMatch(/\p{Extended_Pictographic}|euro|€|céntimo|dinero/u);
			}
		}
	});

	it('set «más» in the question of a subtraction as the keyword trap', () => {
		const trapped = new Set(
			stories()
				.filter((s) => storyParts(s).trap)
				.map((s) => s.type)
		);
		expect(trapped).toEqual(new Set(['compare', 'part']));
		for (const s of stories()) if (storyParts(s).trap) expect(storyParts(s).question).toMatch(/\bmás\b/);
	});
});

describe('diagnoseSolve', () => {
	const d = (s: ReturnType<typeof generateStory>, a: number) => diagnoseSolve(s, a);

	it('names the keyword trap, adding all the numbers, the wrong operation and answering a part', () => {
		for (const s of stories()) {
			const { x, y } = s;
			if (opOf(s.type) === '-') expect(d(s, x + y)).toBe(storyParts(s).trap ? 'problems:keyword-trap' : 'problems:added-all');
			else expect(d(s, x - y)).toBe('problems:wrong-op');
			if (x - y !== y) expect(d(s, y)).toBe('problems:answered-part');
			expect(d(s, x)).toBe('problems:answered-part');
		}
	});

	it('names a slip in the right sum as a calculation mistake', () => {
		const s = { type: 'join' as const, ctx: 0, x: 34, y: 25 };
		expect(d(s, 69)).toBe('problems:calculation');
		expect(d(s, 13)).toBe('problems:unknown');
	});
});
