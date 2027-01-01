import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import {
	answerOf,
	generateHand,
	generateRoute,
	generateSide,
	generateWhere,
	generateWhich,
	OPPOSITE,
	REL_CODE,
	RELATIONS,
	type PosProblem
} from '$lib/math/position';
import { position, sayOf, workedPosition } from './activity';

const at = (p: PosProblem, answer: number, support: 'guided' | 'independent' = 'independent') =>
	feedbackFor(position, p, { answer, attempt: 1, support, work: null });

describe('position Activity', () => {
	it('prefixes every Diagnosed mistake id', () => {
		for (const m of position.mistakes) expect(m).toMatch(/^position:/);
	});

	it('says where a thing is, with its article: "El libro está encima de la mesa."', () => {
		const p: PosProblem = {
			type: 'where',
			scene: { anchor: { kind: 'mesa', x: 105, bottom: 80, size: 130 }, items: [{ icon: 'libro', x: 70, bottom: 80, size: 36 }] },
			item: 0,
			ref: -1,
			options: ['encima', 'debajo']
		};
		expect(workedPosition(p)).toContain('El libro está encima de la mesa.');
		expect(sayOf(p.type === 'where' ? p.scene : (null as never), 0)).toBe('El libro está encima de la mesa.');
	});

	it('uses "del" and "de la" correctly', () => {
		for (let s = 1; s < 60; s++) {
			const p = generateSide(s, 'which');
			const t = workedPosition(p);
			expect(t).not.toMatch(/de el /);
			expect(t).not.toMatch(/a el /);
		}
	});

	it('hints left and right from the viewer, and the character view only in hand problems', () => {
		const side = generateSide(3, 'where');
		if (side.type !== 'where') throw new Error();
		const wrong = REL_CODE[OPPOSITE[RELATIONS[answerOf(side)]]];
		for (const support of ['guided', 'independent'] as const) {
			const f = at(side, wrong, support);
			expect(f).toMatchObject({ kind: 'hint', mistake: 'position:left-right' });
			if (f.kind === 'hint') expect(f.text).toContain('desde donde estás tú');
		}
		const hand = generateHand(4);
		if (hand.type !== 'hand') throw new Error();
		const f = at(hand, REL_CODE[hand.side]);
		expect(f).toMatchObject({ kind: 'hint', mistake: 'position:viewer-view' });
		if (f.kind === 'hint') expect(f.text).toMatch(/nos mira/);
	});

	it('never states the answer in a hint, and never names a wrong one as right', () => {
		for (let s = 1; s < 80; s++) {
			const ps = [
				generateWhere(s, 'mesa'),
				generateWhich(s, 'caja'),
				generateWhere(s, 'arbol'),
				generateWhich(s, 'cerca'),
				generateSide(s, 'which'),
				generateRoute(s, { turns: true })
			];
			for (const p of ps) {
				const n = p.type === 'route' ? p.options.length : p.type === 'which' ? 3 : RELATIONS.length;
				for (let a = 0; a < n; a++) {
					if (a === answerOf(p)) continue;
					if (p.type === 'which' && !p.options.includes(a)) continue;
					const f = at(p, a);
					if (f.kind !== 'hint') continue;
					expect(f.text).not.toMatch(/Está (encima|debajo|dentro|fuera|delante|detrás|cerca|lejos)/);
				}
			}
		}
	});

	it('walks a route move by move in its worked explanation, ending at the right letter', () => {
		const p = generateRoute(9, { turns: true });
		if (p.type !== 'route') throw new Error();
		const t = workedPosition(p);
		expect(t).toContain('Avanza');
		expect(t).toMatch(new RegExp(`casilla ${'ABC'[answerOf(p)]}\\.$`));
		expect(t).toContain('La casilla de salida no cuenta');
	});

	it('offers a Refuerzo for every problem type', () => {
		const ps = [generateWhere(1, 'caja'), generateWhich(2, 'mesa'), generateSide(3, 'where'), generateHand(4), generateRoute(5, { turns: true })];
		for (const p of ps) expect(position.refuerzo?.(p)).toMatchObject({ kind: 'explore' });
	});
});
