import { between, rng } from './random';
import { SHAPE_INFO, SHAPES, shapeCode, type ShapeKind } from './shapes';

/** Solids (G3): recognise and name them, tell which roll and which surfaces they have, the flat shape of a face, spot them in everyday objects. */

/** Every solid, in a fixed order: a solid's index is its multiple-choice answer (see nameCode). */
export const SOLIDS = ['cubo', 'prisma', 'piramide', 'cilindro', 'cono', 'esfera'] as const;
export type SolidKind = (typeof SOLIDS)[number];

/** What its surfaces are: all flat, flat and curved, or one curved surface only. Its index is the answer. */
export const SURFACES = ['planas', 'mixtas', 'curva'] as const;
export type Surfaces = (typeof SURFACES)[number];

/** Highlight colour for a face in face problems, and its Spanish name for prompts. */
export const FACE_COLOR = '#f5c542';
export const FACE_COLOR_NAME = 'amarilla';

/**
 * Everything known about each solid: its UI name, plural and grammatical gender, its surfaces (so
 * whether it rolls), the other solid names that are also true of it (a cube is a prism, so "prisma"
 * is never a wrong option for it), the look-alike solid offered as a wrong option, and the flat
 * shape a child may take it for.
 */
export const SOLID_INFO: Record<
	SolidKind,
	{ name: string; plural: string; feminine: boolean; surfaces: Surfaces; alsoIs: SolidKind[]; lookalike: SolidKind; flat: ShapeKind }
> = {
	cubo: { name: 'cubo', plural: 'cubos', feminine: false, surfaces: 'planas', alsoIs: ['prisma'], lookalike: 'piramide', flat: 'cuadrado' },
	prisma: { name: 'prisma', plural: 'prismas', feminine: false, surfaces: 'planas', alsoIs: [], lookalike: 'piramide', flat: 'rectangulo' },
	piramide: { name: 'pirámide', plural: 'pirámides', feminine: true, surfaces: 'planas', alsoIs: [], lookalike: 'prisma', flat: 'triangulo' },
	cilindro: { name: 'cilindro', plural: 'cilindros', feminine: false, surfaces: 'mixtas', alsoIs: [], lookalike: 'cono', flat: 'circulo' },
	cono: { name: 'cono', plural: 'conos', feminine: false, surfaces: 'mixtas', alsoIs: [], lookalike: 'cilindro', flat: 'triangulo' },
	esfera: { name: 'esfera', plural: 'esferas', feminine: true, surfaces: 'curva', alsoIs: [], lookalike: 'cilindro', flat: 'circulo' }
};

export const SOLID_NAME = Object.fromEntries(SOLIDS.map((k) => [k, SOLID_INFO[k].name])) as Record<SolidKind, string>;

/**
 * One drawn solid: its kind, size (≤ 1), height over width (1 for a cube), whether it is drawn
 * from the left instead of the right, and its variant: a prism's base shape, a cylinder or a
 * prism lying down, a cone with its point down.
 */
export type SolidDraw = {
	kind: SolidKind;
	size: number;
	ratio: number;
	mirror: boolean;
	base?: 'rectangulo' | 'triangulo';
	lying?: boolean;
	down?: boolean;
};

/** Everyday objects (in Spain) that have the form of a solid; `icon` is their picture in icons.ts. */
export const SOLID_OBJECTS = {
	dado: { name: 'un dado', solid: 'cubo' },
	caja: { name: 'una caja de zapatos', solid: 'prisma' },
	tienda: { name: 'una tienda de campaña', solid: 'prisma', base: 'triangulo' },
	tejado: { name: 'el tejado de una torre', solid: 'piramide' },
	lata: { name: 'una lata de refresco', solid: 'cilindro' },
	cucurucho: { name: 'un cucurucho de helado', solid: 'cono' },
	balon: { name: 'un balón', solid: 'esfera' }
} as const satisfies Record<string, { name: string; solid: SolidKind; base?: 'triangulo' }>;
export type SolidObjectId = keyof typeof SOLID_OBJECTS;

/** A name offered for a solid: a solid, or the flat shape it may be taken for. */
export type NameOption = SolidKind | ShapeKind;

export type SolidProblem =
	/** What is this solid called? Answered with optionCode. */
	| { type: 'name'; solid: SolidDraw; options: NameOption[] }
	/** Does it roll? 1 yes, 0 no. */
	| { type: 'rolls'; solid: SolidDraw }
	/** Are its surfaces all flat, flat and curved, or curved? Answered with the SURFACES index. */
	| { type: 'surfaces'; solid: SolidDraw }
	/** What flat shape is the coloured face? Answered with shapeCode. */
	| { type: 'face'; solid: SolidDraw; options: ShapeKind[] }
	/** Which one is different? Answered with its position. */
	| { type: 'odd'; solids: SolidDraw[] }
	/** What solid does this everyday object look like? Answered with optionCode. */
	| { type: 'object'; object: SolidObjectId; options: NameOption[] };

export const SOLIDS_MISTAKES = ['solids:flat-shape', 'solids:cylinder-cone', 'solids:pyramid-prism', 'solids:curved', 'solids:face', 'solids:unknown'] as const;
export type SolidsMistake = (typeof SOLIDS_MISTAKES)[number];

/** Flat shapes are coded after the solids, so a name answer is never ambiguous. */
const SHAPE_OFFSET = 10;
export const nameCode = (k: SolidKind) => SOLIDS.indexOf(k);
export const optionCode = (o: NameOption) => ((SOLIDS as readonly string[]).includes(o) ? nameCode(o as SolidKind) : SHAPE_OFFSET + shapeCode(o as ShapeKind));
const optionOf = (code: number): NameOption | undefined => (code >= SHAPE_OFFSET ? SHAPES[code - SHAPE_OFFSET] : SOLIDS[code]);

export const surfacesOf = (k: SolidKind) => SOLID_INFO[k].surfaces;
/** A solid rolls when it has a curved surface. */
export const rolls = (k: SolidKind) => surfacesOf(k) !== 'planas';

/** The flat shape of the face drawn in colour: the front face, or the top or front circle of a round solid. */
export function faceOf(d: SolidDraw): ShapeKind {
	switch (d.kind) {
		case 'cubo':
			return 'cuadrado';
		case 'prisma':
			return d.base === 'triangulo' ? 'triangulo' : 'rectangulo';
		case 'piramide':
			return 'triangulo';
		default:
			return 'circulo';
	}
}

/** The flat shape a solid may be taken for. */
const flatOf = (k: SolidKind, base?: 'rectangulo' | 'triangulo'): ShapeKind => (k === 'prisma' && base === 'triangulo' ? 'triangulo' : SOLID_INFO[k].flat);

const kindAsked = (p: Extract<SolidProblem, { type: 'name' | 'object' }>) => (p.type === 'name' ? p.solid.kind : SOLID_OBJECTS[p.object].solid);

export function answerOf(p: SolidProblem): number {
	switch (p.type) {
		case 'name':
		case 'object':
			return nameCode(kindAsked(p));
		case 'rolls':
			return rolls(p.solid.kind) ? 1 : 0;
		case 'surfaces':
			return SURFACES.indexOf(surfacesOf(p.solid.kind));
		case 'face':
			return shapeCode(faceOf(p.solid));
		case 'odd': {
			const kinds = p.solids.map((d) => d.kind);
			return kinds.findIndex((k) => kinds.filter((o) => o === k).length === 1);
		}
	}
}

/** True for the expected answer, and for another name that is also true (a cube is a prism; a square face is a rectangle). */
export function isCorrectSolids(p: SolidProblem, answer: number): boolean {
	if (answer === answerOf(p)) return true;
	if (p.type === 'name' || p.type === 'object') return SOLID_INFO[kindAsked(p)].alsoIs.some((k) => nameCode(k) === answer);
	if (p.type === 'face') return SHAPE_INFO[faceOf(p.solid)].alsoIs.some((k) => shapeCode(k) === answer);
	return false;
}

const pair = (a: SolidKind, b: SolidKind, x: SolidKind, y: SolidKind) => (a === x && b === y) || (a === y && b === x);

export function diagnoseSolids(p: SolidProblem, answer: number): SolidsMistake {
	if (isCorrectSolids(p, answer)) return 'solids:unknown';
	switch (p.type) {
		case 'name':
		case 'object': {
			const said = optionOf(answer);
			const kind = kindAsked(p);
			if (!said) return 'solids:unknown';
			if ((SHAPES as readonly string[]).includes(said)) return 'solids:flat-shape';
			const s = said as SolidKind;
			if (pair(kind, s, 'cilindro', 'cono')) return 'solids:cylinder-cone';
			if (pair(kind, s, 'piramide', 'prisma') || pair(kind, s, 'piramide', 'cubo')) return 'solids:pyramid-prism';
			return 'solids:unknown';
		}
		case 'rolls':
		case 'surfaces':
			return 'solids:curved';
		case 'face':
			return 'solids:face';
		case 'odd': {
			const picked = p.solids[answer]?.kind;
			const odd = p.solids[answerOf(p)].kind;
			if (!picked) return 'solids:unknown';
			if (pair(picked, odd, 'cilindro', 'cono')) return 'solids:cylinder-cone';
			if (pair(picked, odd, 'piramide', 'prisma')) return 'solids:pyramid-prism';
			return 'solids:unknown';
		}
	}
}

const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

/** A solid of `kind` with a random size, proportion, side and variant. A rectangular prism is never drawn as a cube. */
export function randomSolid(r: () => number, kind: SolidKind): SolidDraw {
	const size = between(r, 7, 10) / 10;
	const mirror = r() < 0.5;
	switch (kind) {
		case 'cubo':
		case 'esfera':
			return { kind, size, ratio: 1, mirror };
		case 'prisma': {
			const base = r() < 0.35 ? 'triangulo' : 'rectangulo';
			const ratio = base === 'triangulo' ? between(r, 8, 12) / 10 : pick(r, [0.5, 0.6, 1.5, 1.8, 2]);
			return { kind, size, ratio, mirror, base, lying: base === 'triangulo' };
		}
		case 'piramide':
			return { kind, size, ratio: between(r, 9, 14) / 10, mirror };
		case 'cilindro':
			return { kind, size, ratio: between(r, 8, 16) / 10, mirror, lying: r() < 0.4 };
		case 'cono':
			return { kind, size, ratio: between(r, 12, 18) / 10, mirror, down: r() < 0.3 };
	}
}

/** The answer, its look-alike solid and its flat look-alike: 3 options in a fixed order, never another true name. */
function nameOptions(kind: SolidKind, base?: 'rectangulo' | 'triangulo'): NameOption[] {
	const out = new Set<NameOption>([kind, SOLID_INFO[kind].lookalike, flatOf(kind, base)]);
	return [...SOLIDS, ...SHAPES].filter((o) => out.has(o) && !SOLID_INFO[kind].alsoIs.includes(o as SolidKind));
}

export function generateName(seed: number, kinds: readonly SolidKind[]): Extract<SolidProblem, { type: 'name' }> {
	const r = rng(seed);
	const solid = randomSolid(r, pick(r, kinds));
	return { type: 'name', solid, options: nameOptions(solid.kind, solid.base) };
}

export function generateRolls(seed: number, kinds: readonly SolidKind[]): Extract<SolidProblem, { type: 'rolls' }> {
	const r = rng(seed);
	return { type: 'rolls', solid: randomSolid(r, pick(r, kinds)) };
}

export function generateSurfaces(seed: number, kinds: readonly SolidKind[]): Extract<SolidProblem, { type: 'surfaces' }> {
	const r = rng(seed);
	return { type: 'surfaces', solid: randomSolid(r, pick(r, kinds)) };
}

/** Flat shapes offered for a face. The óvalo is left out: a round face is a circle even when drawn in perspective. */
const FACE_CHOICES: ShapeKind[] = ['circulo', 'triangulo', 'cuadrado', 'rectangulo'];

/** A solid with one face in colour. A cylinder lies with its round face towards us, and a cone points down, so the face is in front or on top. */
export function generateFace(seed: number, kinds: readonly SolidKind[]): Extract<SolidProblem, { type: 'face' }> {
	const r = rng(seed);
	const flat = kinds.filter((k) => k !== 'esfera');
	const base = randomSolid(r, pick(r, flat.length ? flat : ['cubo']));
	const solid: SolidDraw =
		base.kind === 'cilindro'
			? { ...base, lying: true }
			: base.kind === 'cono'
				? { ...base, down: true }
				: base.kind === 'prisma'
					? { ...base, lying: base.base === 'triangulo' }
					: base;
	const face = faceOf(solid);
	const wrong = FACE_CHOICES.filter((k) => k !== face && !SHAPE_INFO[face].alsoIs.includes(k));
	const out = new Set<ShapeKind>([face]);
	while (out.size < 3) out.add(pick(r, wrong));
	return { type: 'face', solid, options: SHAPES.filter((k) => out.has(k)) };
}

/** Pairs [the three, the odd one]; never a cube with prisms, since a cube is a prism. */
const ODD_PAIRS: [SolidKind, SolidKind][] = [
	['cilindro', 'cono'],
	['cono', 'cilindro'],
	['piramide', 'prisma'],
	['prisma', 'piramide'],
	['esfera', 'cilindro'],
	['cubo', 'piramide'],
	['cubo', 'esfera']
];

export function generateOdd(seed: number): Extract<SolidProblem, { type: 'odd' }> {
	const r = rng(seed);
	const [same, other] = pick(r, ODD_PAIRS);
	const at = between(r, 0, 3);
	return { type: 'odd', solids: Array.from({ length: 4 }, (_, i) => randomSolid(r, i === at ? other : same)) };
}

export function generateObject(
	seed: number,
	ids: readonly SolidObjectId[] = Object.keys(SOLID_OBJECTS) as SolidObjectId[]
): Extract<SolidProblem, { type: 'object' }> {
	const r = rng(seed);
	const object = pick(r, ids);
	const o: { solid: SolidKind; base?: 'triangulo' } = SOLID_OBJECTS[object];
	return { type: 'object', object, options: nameOptions(o.solid, o.base) };
}
