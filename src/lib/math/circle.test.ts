import { describe, expect, it } from 'vitest';
import {
	answerOf,
	CIRCLE_MISTAKES,
	classifySegment,
	diagnoseCircle,
	diagnoseMeasure,
	generateMeasure,
	generatePart,
	generateSegment,
	generateThrough,
	isCorrectCircle,
	MEASURE_PRECEDENCE,
	NO,
	offered,
	onCircle,
	PART,
	R,
	SEG,
	segmentFor,
	YES,
	type Pt
} from './circle';

const at = (deg: number, r = R): Pt => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];

describe('classifySegment', () => {
	it('names a radius: one end at the centre, the other on the circumference', () => {
		expect(classifySegment([[0, 0], at(37)])).toBe('radio');
		expect(classifySegment([at(200), [0, 0]])).toBe('radio');
	});
	it('names a diameter: both ends on the circumference, through the centre', () => {
		expect(classifySegment([at(10), at(190)])).toBe('diametro');
	});
	it('names a chord: both ends on the circumference, clearly away from the centre', () => {
		expect(classifySegment([at(0), at(90)])).toBe('cuerda');
	});
	it('refuses ambiguous segments: near-centre chords, ends off the circle, tiny chords', () => {
		expect(classifySegment([at(0), at(170)])).toBeNull();
		expect(classifySegment([[0, 0], at(30, R - 10)])).toBeNull();
		expect(classifySegment([[5, 0], at(30)])).toBeNull();
		expect(classifySegment([at(0), at(15)])).toBeNull();
	});
	it('checks points on the circumference', () => {
		expect(onCircle(at(123))).toBe(true);
		expect(onCircle(at(123, R - 3))).toBe(false);
	});
});

describe('generators', () => {
	const seeds = Array.from({ length: 200 }, (_, i) => i * 7 + 1);
	it('draws every segment as its kind, with clear margins', () => {
		for (const s of seeds)
			for (const k of SEG) {
				const p = generateSegment(s, [k]);
				expect(classifySegment(p.seg)).toBe(k);
			}
		for (const s of seeds) {
			const p = generateThrough(s);
			expect(classifySegment(p.seg)).not.toBeNull();
			expect(classifySegment(p.seg)).not.toBe('radio');
		}
	});
	it('always offers radio, diámetro and cuerda for segment problems so the button count never leaks the answer', () => {
		for (const s of seeds)
			for (const k of SEG) {
				const p = generateSegment(s, [k]);
				expect(offered(p)).toEqual([0, 1, 2]);
			}
	});
	it('offers the answer and only one correct option, all distinct', () => {
		for (const s of seeds) {
			for (const p of [generatePart(s), generateSegment(s), generateThrough(s), generateMeasure(s, 'r2d'), generateMeasure(s, 'd2r')]) {
				const o = offered(p);
				expect(new Set(o).size).toBe(o.length);
				expect(o.filter((a) => isCorrectCircle(p, a))).toEqual([answerOf(p)]);
			}
		}
	});
	it('keeps numbers within X2 range: diameters up to 20', () => {
		for (const s of seeds)
			for (const dir of ['r2d', 'd2r'] as const) {
				const p = generateMeasure(s, dir);
				expect(p.r).toBeGreaterThanOrEqual(3);
				expect(2 * p.r).toBeLessThanOrEqual(20);
			}
	});
	it('places a measured segment as its kind', () => {
		expect(classifySegment(segmentFor('radio', 30))).toBe('radio');
		expect(classifySegment(segmentFor('diametro', 30))).toBe('diametro');
	});
});

describe('diagnosis', () => {
	const seg = (k: (typeof SEG)[number]) => generateSegment(5, [k]);
	const said = (k: (typeof SEG)[number]) => SEG.indexOf(k);

	it('swapping circunferencia and círculo', () => {
		const p = generatePart(3);
		const wrong = answerOf(p) === PART.indexOf('circunferencia') ? PART.indexOf('circulo') : PART.indexOf('circunferencia');
		expect(diagnoseCircle(p, wrong)).toBe('circle:line-region');
	});
	it('segments', () => {
		expect(diagnoseCircle(seg('radio'), said('diametro'))).toBe('circle:radius-diameter');
		expect(diagnoseCircle(seg('diametro'), said('radio'))).toBe('circle:radius-diameter');
		expect(diagnoseCircle(seg('diametro'), said('cuerda'))).toBe('circle:chord-centre');
		expect(diagnoseCircle(seg('radio'), said('cuerda'))).toBe('circle:radius-centre');
		expect(diagnoseCircle(seg('cuerda'), said('radio'))).toBe('circle:radius-centre');
		expect(diagnoseCircle(seg('cuerda'), said('diametro'))).toBe('circle:chord-off-centre');
	});
	it('a chord through the centre not recognised as a diameter', () => {
		for (let s = 1; s < 60; s++) {
			const p = generateThrough(s);
			if (answerOf(p) === YES) expect(diagnoseCircle(p, NO)).toBe('circle:chord-centre');
			else expect(diagnoseCircle(p, YES)).toBe('circle:chord-off-centre');
		}
	});
	it('measures, with a fixed precedence when values coincide', () => {
		expect(diagnoseMeasure('r2d', 5, 7)).toBe('circle:plus-two');
		expect(diagnoseMeasure('r2d', 5, 5)).toBe('circle:radius-diameter');
		expect(diagnoseMeasure('d2r', 10, 8)).toBe('circle:plus-two');
		expect(diagnoseMeasure('d2r', 10, 20)).toBe('circle:radius-diameter');
		expect(diagnoseMeasure('d2r', 10, 10)).toBe('circle:radius-diameter');
		expect(diagnoseMeasure('r2d', 5, 3)).toBe('circle:unknown');
		// r = 2: r + 2 = 2r. Plus-two comes first, but the answer is correct anyway.
		expect(MEASURE_PRECEDENCE).toEqual(['circle:plus-two', 'circle:radius-diameter']);
		expect(diagnoseMeasure('d2r', 4, 2)).toBe('circle:unknown');
		expect(diagnoseMeasure('r2d', 2, 4)).toBe('circle:unknown');
	});
	it('every id is prefixed and listed', () => {
		for (const m of CIRCLE_MISTAKES) expect(m).toMatch(/^circle:/);
	});
});
