import { describe, expect, it } from 'vitest';
import {
	answerOf,
	AREA_MISTAKES,
	areaOf,
	areaText,
	classifyCells,
	cutCorner,
	diagnoseArea,
	generateGrid,
	generateHalfGrid,
	generateRectangle,
	generateSquare,
	generateTriangle,
	generateWord,
	isAxisAligned,
	isCorrectArea,
	lShape,
	offered,
	perimeterOf,
	PRECEDENCE,
	rect,
	rightTri,
	sayArea,
	wordOf,
	wordValue,
	type AreaProblem
} from './area';

describe('units and speech', () => {
	it('formats written units with superscript and spoken units in words without superscript', () => {
		expect(areaText(1, 'cm')).toBe('1\u00a0cm²');
		expect(areaText(12, 'cm')).toBe('12\u00a0cm²');
		expect(areaText(24, 'm')).toBe('24\u00a0m²');
		expect(sayArea(1, 'cm')).toBe('1 centímetro cuadrado');
		expect(sayArea(1, 'm')).toBe('1 metro cuadrado');
		expect(sayArea(12, 'cm')).toBe('12 centímetros cuadrados');
		expect(sayArea(24, 'm')).toBe('24 metros cuadrados');
		expect(sayArea(12, 'cm')).not.toContain('²');
		expect(sayArea(1, 'm')).not.toContain('²');
	});
});

describe('grid geometry', () => {
	it('computes exact area and perimeter of rectangles, squares and L-shapes', () => {
		expect(areaOf(rect(5, 3))).toBe(15);
		expect(perimeterOf(rect(5, 3))).toBe(16);
		expect(isAxisAligned(rect(5, 3))).toBe(true);

		const l = lShape(6, 4, 2, 1);
		expect(areaOf(l)).toBe(22);
		expect(perimeterOf(l)).toBe(20);
		expect(isAxisAligned(l)).toBe(true);
	});

	it('classifies full and exact diagonal half squares cleanly', () => {
		const tri = rightTri(4, 4);
		expect(isAxisAligned(tri)).toBe(false);
		expect(areaOf(tri)).toBe(8);
		const cellsTri = classifyCells(tri);
		expect(cellsTri.full).toHaveLength(6);
		expect(cellsTri.half).toHaveLength(4);
		expect(cellsTri.full.length + cellsTri.half.length / 2).toBe(areaOf(tri));

		const cut = cutCorner(5, 4, 2);
		expect(isAxisAligned(cut)).toBe(false);
		expect(areaOf(cut)).toBe(18);
		const cellsCut = classifyCells(cut);
		expect(cellsCut.full).toHaveLength(17);
		expect(cellsCut.half).toHaveLength(2);
		expect(cellsCut.full.length + cellsCut.half.length / 2).toBe(areaOf(cut));
	});
});

describe('diagnosis', () => {
	it('prefixes every mistake id with area: and keeps them unique', () => {
		for (const m of AREA_MISTAKES) expect(m.startsWith('area:')).toBe(true);
		expect(new Set(AREA_MISTAKES).size).toBe(AREA_MISTAKES.length);
	});

	it('diagnoses perimeter, off-by-one and unknown on a grid rectangle', () => {
		const p: AreaProblem = { type: 'grid', pts: rect(5, 3), unit: 'cm' };
		expect(answerOf(p)).toBe(15);
		expect(isCorrectArea(p, 15)).toBe(true);
		expect(diagnoseArea(p, 16)).toBe('area:used-perimeter');
		expect(diagnoseArea(p, 14)).toBe('area:off-by-one');
		expect(diagnoseArea(p, 99)).toBe('area:unknown');
	});

	it('diagnoses counted-half-as-full and forgot-half on a grid right triangle', () => {
		const p: AreaProblem = { type: 'grid', pts: rightTri(4, 4), unit: 'cm' };
		expect(answerOf(p)).toBe(8);
		expect(diagnoseArea(p, 10)).toBe('area:counted-half-as-full');
		expect(diagnoseArea(p, 16)).toBe('area:forgot-half');
		expect(diagnoseArea(p, 7)).toBe('area:off-by-one');
		expect(diagnoseArea(p, 9)).toBe('area:off-by-one');
	});

	it('diagnoses used-perimeter, added-sides and off-by-one on rectangles and squares', () => {
		const r: AreaProblem = { type: 'rectangle', base: 7, height: 3, unit: 'm' };
		expect(answerOf(r)).toBe(21);
		expect(diagnoseArea(r, 20)).toBe('area:used-perimeter');
		expect(diagnoseArea(r, 10)).toBe('area:added-sides');
		expect(diagnoseArea(r, 22)).toBe('area:off-by-one');

		const sq: AreaProblem = { type: 'square', side: 5, unit: 'cm' };
		expect(answerOf(sq)).toBe(25);
		expect(diagnoseArea(sq, 20)).toBe('area:used-perimeter');
		expect(diagnoseArea(sq, 10)).toBe('area:added-sides');
		expect(diagnoseArea(sq, 24)).toBe('area:off-by-one');
	});

	it('diagnoses forgot-half, used-perimeter and added-sides on a triangle', () => {
		const t: AreaProblem = { type: 'triangle', base: 6, height: 4, unit: 'cm', style: 'iso' };
		expect(answerOf(t)).toBe(12);
		expect(diagnoseArea(t, 24)).toBe('area:forgot-half');
		expect(diagnoseArea(t, 20)).toBe('area:used-perimeter');
		expect(diagnoseArea(t, 10)).toBe('area:added-sides');
		expect(diagnoseArea(t, 11)).toBe('area:off-by-one');
	});

	it('prefers conceptual mistakes over off-by-one when they coincide', () => {
		const r: AreaProblem = { type: 'rectangle', base: 2, height: 3, unit: 'cm' };
		expect(diagnoseArea(r, 5)).toBe('area:added-sides');
		expect(PRECEDENCE.indexOf('area:added-sides')).toBeLessThan(PRECEDENCE.indexOf('area:off-by-one'));
		expect(PRECEDENCE.indexOf('area:used-perimeter')).toBeLessThan(PRECEDENCE.indexOf('area:off-by-one'));
		expect(PRECEDENCE.indexOf('area:forgot-half')).toBeLessThan(PRECEDENCE.indexOf('area:off-by-one'));
	});

	it('diagnoses wrong unit, perimeter and added-sides in a word problem', () => {
		const w: AreaProblem = { type: 'word', story: 'cesped', base: 8, height: 5, unit: 'm' };
		expect(answerOf(w)).toBe(wordValue(40, 'm'));
		expect(diagnoseArea(w, wordValue(40, 'cm'))).toBe('area:wrong-unit');
		expect(diagnoseArea(w, wordValue(26, 'm'))).toBe('area:used-perimeter');
		expect(diagnoseArea(w, wordValue(13, 'm'))).toBe('area:added-sides');
	});
});

describe('generators', () => {
	const seeds = Array.from({ length: 300 }, (_, i) => i * 11 + 3);
	const all = seeds.flatMap((s) => [
		generateGrid(s, false),
		generateGrid(s, true),
		generateHalfGrid(s),
		generateRectangle(s),
		generateSquare(s),
		generateTriangle(s, 'right'),
		generateTriangle(s, 'iso'),
		generateWord(s)
	]);

	it('never diagnoses the correct answer as a mistake', () => {
		for (const p of all) {
			expect(diagnoseArea(p, answerOf(p))).toBe('area:unknown');
		}
	});

	it('keeps every grid shape strictly made of full squares and even pairs of half squares', () => {
		for (const p of all) {
			if (p.type !== 'grid') continue;
			const { full, half } = classifyCells(p.pts);
			expect(half.length % 2).toBe(0);
			expect(full.length + half.length / 2).toBe(areaOf(p.pts));
			expect(answerOf(p)).toBe(areaOf(p.pts));
			if (isAxisAligned(p.pts)) {
				expect(areaOf(p.pts)).not.toBe(perimeterOf(p.pts));
			}
		}
	});

	it('keeps squares, rectangles and triangles free of area/perimeter/sum collisions', () => {
		for (const p of all) {
			if (p.type === 'square') {
				expect(p.side).not.toBe(4);
				expect(p.side).not.toBe(2);
				expect(answerOf(p)).toBe(p.side * p.side);
			}
			if (p.type === 'rectangle') {
				expect(p.base).not.toBe(p.height);
				expect(p.base * p.height).not.toBe(2 * (p.base + p.height));
				expect(p.base * p.height).not.toBe(p.base + p.height);
			}
			if (p.type === 'triangle') {
				expect((p.base * p.height) % 2).toBe(0);
				if (p.style === 'iso') expect(p.base % 2).toBe(0);
				const a = (p.base * p.height) / 2;
				expect(a).not.toBe(2 * (p.base + p.height));
				expect(a).not.toBe(p.base + p.height);
			}
		}
	});

	it('offers word problems 4 distinct options with the answer exactly once and every distractor diagnosed', () => {
		for (const p of all.filter((x) => x.type === 'word')) {
			const opts = offered(p);
			expect(opts).toHaveLength(4);
			expect(new Set(opts).size).toBe(4);
			expect(opts.filter((v) => v === answerOf(p))).toHaveLength(1);
			for (const v of opts) {
				if (v === answerOf(p)) continue;
				const m = diagnoseArea(p, v);
				expect(m).not.toBe('area:unknown');
				const { n, unit } = wordOf(v);
				if (m === 'area:wrong-unit') expect(n === p.base * p.height && unit !== p.unit).toBe(true);
			}
		}
	});
});
