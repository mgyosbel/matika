import { describe, expect, it } from 'vitest';
import { SHAPES, shapeCode, type ShapeKind } from './shapes';
import {
	answerOf,
	diagnoseSolids,
	faceOf,
	generateFace,
	generateName,
	generateObject,
	generateOdd,
	generateRolls,
	generateSurfaces,
	isCorrectSolids,
	nameCode,
	optionCode,
	SOLID_OBJECTS,
	SOLIDS,
	SURFACES,
	surfacesOf,
	rolls,
	type NameOption,
	type SolidDraw,
	type SolidKind,
	type SolidProblem
} from './solids';

/**
 * The mathematical truth, written out by hand and independently of the fact table in solids.ts:
 * every name that is true of a solid as it is drawn here (a rectangular or triangular prism that
 * is not a cube; a square-based pyramid). A cube is a prism. No solid is a flat shape.
 */
const TRUE_NAMES: Record<SolidKind, NameOption[]> = {
	cubo: ['cubo', 'prisma'],
	prisma: ['prisma'],
	piramide: ['piramide'],
	cilindro: ['cilindro'],
	cono: ['cono'],
	esfera: ['esfera']
};
/** Every flat shape the highlighted face truly is. A cube's face is a square, so also a rectangle and a rombo. */
const TRUE_FACES = (d: SolidDraw): ShapeKind[] => {
	switch (d.kind) {
		case 'cubo':
			return ['cuadrado', 'rectangulo', 'rombo'];
		case 'prisma':
			return d.base === 'triangulo' ? ['triangulo'] : ['rectangulo'];
		case 'piramide':
			return ['triangulo'];
		default:
			return ['circulo'];
	}
};
const TRUE_ROLLS: Record<SolidKind, boolean> = { cubo: false, prisma: false, piramide: false, cilindro: true, cono: true, esfera: true };
const TRUE_SURFACES: Record<SolidKind, (typeof SURFACES)[number]> = {
	cubo: 'planas',
	prisma: 'planas',
	piramide: 'planas',
	cilindro: 'mixtas',
	cono: 'mixtas',
	esfera: 'curva'
};

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7 + 1);
const all = (): SolidProblem[] =>
	SEEDS.flatMap((s) => [
		generateName(s, SOLIDS),
		generateFace(s, ['cubo', 'prisma', 'piramide', 'cilindro', 'cono']),
		generateRolls(s, SOLIDS),
		generateSurfaces(s, SOLIDS),
		generateObject(s),
		generateOdd(s)
	]);
const shown = (p: Extract<SolidProblem, { type: 'name' | 'object' }>) => (p.type === 'name' ? p.solid.kind : SOLID_OBJECTS[p.object].solid);

describe('solids facts', () => {
	it('knows which solids roll and which surfaces they have', () => {
		for (const k of SOLIDS) {
			expect(rolls(k)).toBe(TRUE_ROLLS[k]);
			expect(surfacesOf(k)).toBe(TRUE_SURFACES[k]);
		}
	});

	it('knows the shape of a highlighted face', () => {
		expect(faceOf({ kind: 'cubo', size: 1, ratio: 1, mirror: false })).toBe('cuadrado');
		expect(faceOf({ kind: 'prisma', size: 1, ratio: 1.6, mirror: false, base: 'rectangulo' })).toBe('rectangulo');
		expect(faceOf({ kind: 'prisma', size: 1, ratio: 1.6, mirror: false, base: 'triangulo' })).toBe('triangulo');
		expect(faceOf({ kind: 'piramide', size: 1, ratio: 1, mirror: false })).toBe('triangulo');
		expect(faceOf({ kind: 'cilindro', size: 1, ratio: 1, mirror: false })).toBe('circulo');
		expect(faceOf({ kind: 'cono', size: 1, ratio: 1, mirror: false })).toBe('circulo');
	});
});

describe('solids problems', () => {
	it('never offers as a wrong option a name that is also true of the shown solid', () => {
		for (const p of all()) {
			if (p.type === 'name' || p.type === 'object') {
				const truth = TRUE_NAMES[shown(p)];
				const offeredTrue = p.options.filter((o) => truth.includes(o));
				expect(offeredTrue).toEqual([shown(p)]);
			}
			if (p.type === 'face') {
				const truth = TRUE_FACES(p.solid);
				expect(p.options.filter((o) => truth.includes(o))).toEqual([faceOf(p.solid)]);
			}
		}
	});

	it('never offers "prisma" as a wrong option for a cube, and accepts it as right', () => {
		const cube = generateName(3, ['cubo']);
		expect(cube.options).not.toContain('prisma');
		expect(isCorrectSolids(cube, nameCode('prisma'))).toBe(true);
	});

	it('accepts every true answer and only those', () => {
		for (const p of all()) {
			if (p.type === 'name' || p.type === 'object')
				for (const o of [...SOLIDS, ...SHAPES]) expect(isCorrectSolids(p, optionCode(o))).toBe(TRUE_NAMES[shown(p)].includes(o));
			if (p.type === 'face') for (const k of SHAPES) expect(isCorrectSolids(p, shapeCode(k))).toBe(TRUE_FACES(p.solid).includes(k));
			if (p.type === 'rolls') expect(answerOf(p)).toBe(TRUE_ROLLS[p.solid.kind] ? 1 : 0);
			if (p.type === 'surfaces') expect(SURFACES[answerOf(p)]).toBe(TRUE_SURFACES[p.solid.kind]);
		}
	});

	it('offers 3 options, including a flat shape to tell a solid from its flat look-alike', () => {
		for (const p of all())
			if (p.type === 'name' || p.type === 'object') {
				expect(p.options).toHaveLength(3);
				expect(p.options.some((o) => (SHAPES as readonly string[]).includes(o))).toBe(true);
			}
	});

	it('draws a rectangular prism that is never a cube, and varies sizes and orientations', () => {
		const prisms = SEEDS.map((s) => generateName(s, ['prisma']).solid);
		for (const d of prisms) if (d.base !== 'triangulo') expect(Math.abs(d.ratio - 1)).toBeGreaterThan(0.3);
		expect(new Set(prisms.map((d) => d.mirror)).size).toBe(2);
		expect(new Set(prisms.map((d) => d.size)).size).toBeGreaterThan(2);
		const cyl = SEEDS.map((s) => generateName(s, ['cilindro']).solid);
		expect(new Set(cyl.map((d) => !!d.lying)).size).toBe(2);
	});

	it('finds one odd solid among three that share a kind, never a cube among prisms or the other way', () => {
		for (const s of SEEDS) {
			const p = generateOdd(s);
			const kinds = p.solids.map((d) => d.kind);
			const odd = answerOf(p);
			expect(kinds.filter((k) => k === kinds[odd])).toHaveLength(1);
			const same = kinds[(odd + 1) % 4];
			expect(kinds.filter((k) => k === same)).toHaveLength(3);
			expect(TRUE_NAMES[kinds[odd]]).not.toContain(same);
			expect(TRUE_NAMES[same]).not.toContain(kinds[odd]);
		}
	});
});

describe('diagnoseSolids', () => {
	const at = (kind: SolidKind, options: NameOption[], extra: Partial<SolidDraw> = {}): SolidProblem => ({
		type: 'name',
		solid: { kind, size: 1, ratio: 1.5, mirror: false, ...extra },
		options
	});

	it('spots a solid taken for its flat shape', () => {
		expect(diagnoseSolids(at('cubo', ['cubo', 'piramide', 'cuadrado']), optionCode('cuadrado'))).toBe('solids:flat-shape');
		expect(diagnoseSolids(at('esfera', ['esfera', 'cilindro', 'circulo']), optionCode('circulo'))).toBe('solids:flat-shape');
	});

	it('spots cylinder–cone and pyramid–prism mix-ups both ways', () => {
		expect(diagnoseSolids(at('cilindro', ['cilindro', 'cono', 'rectangulo']), nameCode('cono'))).toBe('solids:cylinder-cone');
		expect(diagnoseSolids(at('cono', ['cilindro', 'cono', 'triangulo']), nameCode('cilindro'))).toBe('solids:cylinder-cone');
		expect(diagnoseSolids(at('piramide', ['prisma', 'piramide', 'triangulo']), nameCode('prisma'))).toBe('solids:pyramid-prism');
		expect(diagnoseSolids(at('prisma', ['prisma', 'piramide', 'rectangulo'], { base: 'rectangulo' }), nameCode('piramide'))).toBe(
			'solids:pyramid-prism'
		);
	});

	it('spots a curved surface missed on rolling and surfaces questions', () => {
		const d = { kind: 'cilindro' as const, size: 1, ratio: 1, mirror: false };
		expect(diagnoseSolids({ type: 'rolls', solid: d }, 0)).toBe('solids:curved');
		expect(diagnoseSolids({ type: 'surfaces', solid: d }, SURFACES.indexOf('planas'))).toBe('solids:curved');
	});

	it('spots a face read as the look of the drawing (circle as oval)', () => {
		const p: SolidProblem = { type: 'face', solid: { kind: 'cilindro', size: 1, ratio: 1, mirror: false }, options: ['circulo', 'triangulo', 'cuadrado'] };
		expect(diagnoseSolids(p, shapeCode('ovalo'))).toBe('solids:face');
		expect(diagnoseSolids(p, shapeCode('cuadrado'))).toBe('solids:face');
	});
});
