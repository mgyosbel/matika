import { describe, expect, it } from 'vitest';
import { feedbackFor } from '$lib/engine/feedback';
import { RELATIONS, type LinesProblem, type Pair } from '$lib/math/lines';
import { lines, workedLines } from './activity';

const at = (p: LinesProblem, answer: number) => feedbackFor(lines, p, { answer, attempt: 1, support: 'independent', work: null });
const R = (r: (typeof RELATIONS)[number]) => RELATIONS.indexOf(r);

describe('lines Activity', () => {
	it('prefixes every Diagnosed mistake id', () => {
		for (const m of lines.mistakes) expect(m).toMatch(/^lines:/);
	});

	it('tells a child who thinks perpendicular means upright about the square corner', () => {
		const tilted: Pair = { a: [-70, -50, 70, 50], b: [50, -70, -50, 70], rel: 'perpendiculares' };
		const f = at({ type: 'pair', pair: tilted }, R('secantes'));
		expect(f).toMatchObject({ kind: 'hint', mistake: 'lines:vertical' });
		if (f.kind === 'hint') expect(f.text).toContain('esquina cuadrada');
	});

	it('explains that short segments that would meet are not parallel', () => {
		const apart: Pair = { a: [-90, -60, -10, -60], b: [10, -40, 70, 60], rel: 'secantes' };
		expect(at({ type: 'pair', pair: apart }, R('paralelas'))).toMatchObject({ kind: 'hint', mistake: 'lines:short-segments' });
		expect(workedLines({ type: 'pair', pair: apart })).toMatch(/^Si las alargas, se cortan/);
	});

	it('links a closed poligonal line to polygons', () => {
		expect(workedLines({ type: 'closure', line: { kind: 'poligonal', closed: true, rot: 0, n: 4, amp: 10 } })).toContain('polígono');
	});

	it('uses masculine words for sides', () => {
		expect(workedLines({ type: 'shape', shape: { kind: 'rectangulo', rot: 30 }, sides: [0, 2] })).toContain('paralelos');
		expect(workedLines({ type: 'shape', shape: { kind: 'cuadrado', rot: 30 }, sides: [0, 1] })).toContain('perpendiculares');
		expect(workedLines({ type: 'shape', shape: { kind: 'rombo', rot: 30 }, sides: [0, 1] })).toContain('ni paralelos ni perpendiculares');
	});

	it('offers a Refuerzo demo for every problem type', () => {
		const pair: Pair = { a: [-70, -50, 70, 50], b: [50, -70, -50, 70], rel: 'perpendiculares' };
		const ps: LinesProblem[] = [
			{ type: 'kind', line: { kind: 'curva', closed: false, rot: 0, n: 3, amp: 30 } },
			{ type: 'closure', line: { kind: 'curva', closed: true, rot: 0, n: 6, amp: 20 } },
			{ type: 'pair', pair },
			{ type: 'shape', shape: { kind: 'rombo', rot: 10 }, sides: [0, 1] },
			{ type: 'object', object: 'tijeras' },
			{ type: 'pick', pairs: [pair], target: 'perpendiculares' }
		];
		for (const p of ps) expect(lines.refuerzo?.(p)).toMatchObject({ kind: 'explore' });
	});
});
