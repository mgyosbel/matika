import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import { generateBack, generateCompare, generateDiff, generateFamily, generateMissing, generateStory, generateTake, type SubProblem } from '$lib/math/subtraction10';
import { subtraction10 } from './activity';

const at = (p: SubProblem, answer: number, attempt = 1) =>
	feedbackFor(subtraction10, p, { answer, attempt, support: 'independent', work: null });

const hintOf = (p: SubProblem, answer: number) => {
	const f = at(p, answer);
	return f.kind === 'hint' ? f.text : '';
};

describe('sub10 Activity', () => {
	it('prefixes every Diagnosed mistake id', () => {
		for (const m of subtraction10.mistakes) expect(m).toMatch(/^sub10:/);
	});

	it('marks the right answer correct', () => {
		expect(at({ type: 'diff', a: 8, b: 3 }, 5)).toEqual({ kind: 'correct' });
		expect(at({ type: 'missing', a: 8, b: 5 }, 3)).toEqual({ kind: 'correct' });
	});

	it('tells the child not to count the start number', () => {
		const f = at({ type: 'back', a: 8, b: 3 }, 6);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'sub10:counted-start' });
		expect(hintOf({ type: 'back', a: 8, b: 3 }, 6)).toContain('al 7');
	});

	it('hints that the result is smaller when the child added', () => {
		expect(at({ type: 'diff', a: 7, b: 2 }, 9)).toMatchObject({ mistake: 'sub10:added' });
		expect(hintOf({ type: 'diff', a: 7, b: 2 }, 9)).toContain('más pequeño que 7');
	});

	it('hints at what the question asks in word problems', () => {
		expect(hintOf({ type: 'story', a: 9, b: 2, story: 1 }, 2)).toContain('cuántas quedan');
		expect(hintOf({ type: 'compare', a: 7, b: 3, story: 2 }, 7)).toContain('cuántos más');
	});

	it('uses singular and plural correctly in hints', () => {
		expect(hintOf({ type: 'diff', a: 8, b: 1 }, 6)).toContain('1 salto ');
		expect(subtraction10.hint({ type: 'compare', a: 5, b: 1, story: 0 }, 'sub10:unknown', 'guided')).not.toMatch(/\b(los|las) 1\b/);
		expect(hintOf({ type: 'back', a: 8, b: 2 }, 5)).toContain('2 saltos ');
	});

	it('gives a hint for every mistake on every problem type and support', () => {
		const ps: SubProblem[] = [generateTake(1), generateBack(1), generateDiff(1), generateMissing(1), generateFamily(1), generateStory(1), generateCompare(1)];
		for (const p of ps)
			for (const m of subtraction10.mistakes)
				for (const s of ['guided', 'independent', 'paper'] as const) {
					const h = subtraction10.hint(p, m, s);
					expect(h.length).toBeGreaterThan(10);
					if (s === 'paper') expect(h).not.toMatch(/Toca|Mira|están tachad/);
				}
	});

	it('only mentions the stacked frames on guided comparing Steps', () => {
		const p: SubProblem = { type: 'compare', a: 7, b: 3, story: 0 };
		expect(subtraction10.hint(p, 'sub10:unknown', 'guided')).toMatch(/arriba/);
		for (const s of ['independent', 'paper'] as const) expect(subtraction10.hint(p, 'sub10:unknown', s)).not.toMatch(/arriba|abajo/);
	});

	it('gives a fact-family hint that holds at every support level', () => {
		const p: SubProblem = { type: 'family', a: 8, b: 5 };
		for (const s of ['guided', 'independent', 'paper'] as const) {
			const h = subtraction10.hint(p, 'sub10:unknown', s);
			expect(h).toContain('más 5 da 8');
			expect(h).not.toMatch(/Mira|arriba/);
		}
	});

	it('hints at what is left when a word problem is answered with the number taken away', () => {
		const p: SubProblem = { type: 'story', a: 9, b: 2, story: 0 };
		expect(at(p, 2)).toMatchObject({ kind: 'hint', mistake: 'sub10:swapped' });
		expect(hintOf(p, 2)).toBe('2 es lo que se quita. La pregunta es cuántos quedan.');
	});

	it('matches the gender of the things counted', () => {
		expect(hintOf({ type: 'story', a: 9, b: 2, story: 1 }, 2)).toContain('cuántas quedan');
		expect(hintOf({ type: 'story', a: 9, b: 2, story: 0 }, 2)).toContain('cuántos quedan');
		expect(hintOf({ type: 'compare', a: 7, b: 3, story: 0 }, 7)).toContain('cuántas más');
		expect(hintOf({ type: 'compare', a: 7, b: 3, story: 2 }, 7)).toContain('cuántos más');
		const canicas: SubProblem = { type: 'take', a: 7, b: 3, thing: 'canica' };
		const cromos: SubProblem = { type: 'take', a: 7, b: 3, thing: 'cromo' };
		for (const m of subtraction10.mistakes)
			for (const s of ['guided', 'independent', 'paper'] as const) {
				expect(subtraction10.hint(canicas, m, s)).not.toMatch(/\b(los|tachados|uno|cuántos)\b/i);
				expect(subtraction10.hint(cromos, m, s)).not.toMatch(/\b(las|tachadas|una|cuántas)\b/i);
			}
	});

	it('explains the answer after two wrong tries', () => {
		expect(at({ type: 'back', a: 8, b: 3 }, 1, 2)).toEqual({ kind: 'worked', text: expect.stringContaining('7, 6, 5') });
		expect(subtraction10.worked({ type: 'missing', a: 8, b: 5 })).toContain('5 + 3 = 8');
		expect(subtraction10.worked({ type: 'family', a: 8, b: 5 })).toContain('8 − 5 = 3');
	});

	it('offers taking away in a ten-frame as Refuerzo', () => {
		expect(subtraction10.refuerzo!({ type: 'diff', a: 7, b: 3 })).toMatchObject({ kind: 'explore', widget: { type: 'take', a: 7, b: 3 } });
	});
});

describe('subtraction10 to 20 (S3)', () => {
	const SUPPORTS = ['guided', 'independent', 'paper'] as const;
	const cross: SubProblem = { type: 'cross', a: 13, b: 5 };

	it('goes down to 10 first in every hint about the ten, at every support level', () => {
		for (const s of SUPPORTS) {
			for (const m of ['sub10:ignored-ten', 'sub10:off-by-one', 'sub10:unknown'] as const)
				expect(subtraction10.hint(cross, m, s)).toContain('13 − 3 = 10');
			expect(subtraction10.hint(cross, 'sub10:wrong-split', s)).toContain('3 del 5');
			for (const m of subtraction10.mistakes) expect(subtraction10.hint(cross, m, s)).not.toMatch(/Toca|Mira|tachad|\p{Extended_Pictographic}/u);
		}
	});

	it('agrees in number when 1 is used to go down to 10', () => {
		expect(subtraction10.hint({ type: 'cross', a: 11, b: 4 }, 'sub10:wrong-split', 'guided')).toContain('se usa 1 del 4');
		expect(subtraction10.hint(cross, 'sub10:wrong-split', 'guided')).toContain('se usan 3 del 5');
	});

	it('works the example through the ten: 13 − 5 = 13 − 3 − 2', () => {
		expect(subtraction10.worked(cross)).toBe('Bajamos al 10: 13 − 3 = 10. Del 5 quedan 2 por quitar: 10 − 2 = 8. Así que 13 − 5 = 8.');
	});

	it('says «quitar el resto» with the right number when one is left to take', () => {
		expect(subtraction10.worked({ type: 'cross', a: 11, b: 2 })).toBe(
			'Bajamos al 10: 11 − 1 = 10. Del 2 queda 1 por quitar: 10 − 1 = 9. Así que 11 − 2 = 9.'
		);
	});
});

describe('number agreement with 1', () => {
	it('says «falta 1» and «queda 1» in worked examples', () => {
		expect(subtraction10.worked({ type: 'missing', a: 8, b: 7 })).toMatch(/^Desde 7 hasta 8 falta 1:/);
		expect(subtraction10.worked({ type: 'take', a: 5, b: 4, thing: 'canica' })).toMatch(/^Había 5 y quitamos 4: queda 1\./);
		expect(subtraction10.worked({ type: 'take', a: 5, b: 3, thing: 'canica' })).toMatch(/quedan 2\./);
	});
});
