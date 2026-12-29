import { askOf, solidParts, type SolidPartsDemo, type SolidPartsStep } from '$lib/activities/solid-parts/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateCount,
	generateSurfaces,
	generateVolume,
	POLYHEDRA,
	ROUND_SOLIDS,
	SOLID_PARTS_IDS,
	type SolidPart,
	type SolidPartId,
	type SolidPartsProblem
} from '$lib/math/solid-parts';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: SolidPartsProblem): SolidPartsStep => ({
	kind: 'practice',
	text,
	support,
	problem
});

const explore = (text: string, widget?: SolidPartsDemo): SolidPartsStep => ({
	kind: 'explore',
	text,
	widget
});

const count = (support: Support, solid: SolidPartId, part: SolidPart, extra?: string): SolidPartsStep => {
	const problem: SolidPartsProblem = { type: 'count', solid, part };
	const base = askOf(problem);
	return step(extra ? `${extra} ${base}` : base, support, problem);
};

const randCount = (seed: number, support: Support, solids: readonly SolidPartId[], parts: readonly SolidPart[], extra?: string): SolidPartsStep => {
	const problem = generateCount(seed, solids, parts);
	const base = askOf(problem);
	return step(extra ? `${extra} ${base}` : base, support, problem);
};

const surfaces = (support: Support, solid: SolidPartId, extra?: string): SolidPartsStep => {
	const problem: SolidPartsProblem = { type: 'surfaces', solid };
	const base = askOf(problem);
	return step(extra ? `${extra} ${base}` : base, support, problem);
};

const volume = (support: Support, l: number, w: number, h: number, extra?: string): SolidPartsStep => {
	const problem: SolidPartsProblem = { type: 'volume', l, w, h };
	const base = askOf(problem);
	return step(extra ? `${extra} ${base}` : base, support, problem);
};

const PRISMS: readonly SolidPartId[] = ['cubo', 'prisma-rectangular', 'prisma-triangular'];
const PYRAMIDS: readonly SolidPartId[] = ['piramide-cuadrada', 'piramide-triangular'];
const POLY_PARTS: readonly SolidPart[] = ['caras', 'aristas', 'vertices'];

/** Unit G12 · Caras, aristas y vértices (and volume by counting unit cubes). */
export function unitG12(seed = Date.now()): Unit<SolidPartsProblem, SolidPartsDemo> {
	return {
		id: 'g12',
		title: 'Caras, aristas y vértices',
		lessons: [
			{
				id: 'g12-l1',
				title: 'Caras, aristas y vértices',
				steps: [
					explore(
						'En un cubo, una cara es una superficie plana, una arista es el segmento donde se juntan dos caras y un vértice es el pico donde se juntan las aristas. Toca cada botón.',
						{ type: 'parts', solid: 'cubo' }
					),
					explore('Ahora mira un prisma triangular. Las líneas discontinuas muestran las aristas que quedan detrás.', {
						type: 'parts',
						solid: 'prisma-triangular'
					}),
					count('guided', 'cubo', 'caras', 'Cuenta también las caras de atrás, la de abajo y la de la izquierda.'),
					count('guided', 'prisma-rectangular', 'aristas', 'Usa las líneas discontinuas para no olvidar ninguna.'),
					count('guided', 'prisma-triangular', 'vertices', 'Recuerda contar también el vértice escondido atrás.'),
					count('independent', 'cubo', 'aristas'),
					count('independent', 'prisma-rectangular', 'vertices'),
					count('independent', 'prisma-triangular', 'caras'),
					randCount(seed + 1, 'independent', PRISMS, POLY_PARTS),
					count('paper', 'prisma-triangular', 'aristas', 'En tu cuaderno, dibuja un prisma triangular y cuenta sus aristas.')
				]
			},
			{
				id: 'g12-l2',
				title: 'Pirámides y cuerpos redondos',
				steps: [
					explore('Una pirámide cuadrada tiene una base cuadrada y caras triangulares que se juntan arriba en un vértice. Toca cada botón.', {
						type: 'parts',
						solid: 'piramide-cuadrada'
					}),
					explore('En los cuerpos redondos, una cara siempre es plana. Una superficie curva es redonda y no es una cara. Toca cada cuerpo.', {
						type: 'surfaces',
						solids: [...ROUND_SOLIDS]
					}),
					count('guided', 'piramide-cuadrada', 'caras', 'No olvides la base ni las caras de atrás.'),
					count('guided', 'cilindro', 'caras', 'Cuenta solo las caras planas: la superficie curva no es una cara.'),
					count('guided', 'piramide-triangular', 'aristas', 'Cuenta las aristas de la base y las que suben al pico.'),
					count('independent', 'cono', 'caras'),
					count('independent', 'esfera', 'caras'),
					count('independent', 'cilindro', 'superficies_curvas'),
					surfaces('independent', 'cono'),
					surfaces('independent', 'esfera'),
					count('independent', 'piramide-triangular', 'vertices'),
					count('paper', 'piramide-cuadrada', 'aristas', 'En tu cuaderno, dibuja una pirámide cuadrada y cuenta sus aristas.')
				]
			},
			{
				id: 'g12-l3',
				title: 'Contar cubos (volumen)',
				steps: [
					explore('El volumen es cuántos cubos iguales caben dentro de un cuerpo. Pulsa «Separar filas» para ver todos los cubos.', {
						type: 'volume',
						l: 3,
						w: 2,
						h: 1
					}),
					explore('Cuando hay varios pisos, algunos cubos quedan escondidos detrás. Pulsa «Separar pisos» para ver cada piso completo.', {
						type: 'volume',
						l: 3,
						w: 2,
						h: 2
					}),
					explore('También puedes contar un piso (2 × 2 = 4) y multiplicarlo por los 3 pisos: 3 × 4 = 12 cubos.', { type: 'volume', l: 2, w: 2, h: 3 }),
					volume('guided', 2, 2, 2, 'Cuenta primero cuántos cubos tiene cada piso.'),
					volume('guided', 3, 2, 2, 'Todos los pisos son iguales y no hay huecos.'),
					volume('guided', 4, 2, 1, 'Cuenta los cubos de una fila y cuántas filas hay.'),
					volume('independent', 2, 2, 3),
					volume('independent', 3, 3, 2),
					volume('independent', 4, 2, 2),
					volume('independent', 3, 2, 3),
					volume('paper', 4, 3, 2, 'En tu cuaderno, calcula los cubos de un piso y multiplícalo por el número de pisos.')
				]
			},
			{
				id: 'g12-l4',
				title: 'Repaso y truco de Euler',
				steps: [
					explore('Un truco para comprobar cualquier cuerpo con todas sus caras planas: caras + vértices − aristas siempre da 2.', {
						type: 'euler',
						solids: ['cubo', 'prisma-triangular', 'piramide-cuadrada']
					}),
					count('guided', 'piramide-cuadrada', 'vertices', 'Cuenta los vértices de la base y el pico de arriba.'),
					surfaces('guided', 'cilindro', 'Recuerda que solo son caras las partes planas.'),
					volume('guided', 3, 2, 2, 'Cuenta una capa completa y cuántas capas iguales hay.'),
					randCount(seed + 10, 'independent', POLYHEDRA, POLY_PARTS),
					randCount(seed + 11, 'independent', ROUND_SOLIDS, ['caras', 'superficies_curvas']),
					surfaces('independent', 'cubo'),
					randCount(seed + 12, 'independent', PYRAMIDS, POLY_PARTS),
					volume('independent', 3, 3, 3),
					count('paper', 'cubo', 'vertices', 'En tu cuaderno, anota caras, aristas y vértices del cubo y comprueba que caras + vértices − aristas = 2.')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => SolidPartsProblem)[] = [
	(s) => generateCount(s, POLYHEDRA, ['caras']),
	(s) => generateCount(s, POLYHEDRA, ['aristas']),
	(s) => generateCount(s, POLYHEDRA, ['vertices']),
	(s) => generateCount(s, ROUND_SOLIDS, ['caras', 'superficies_curvas']),
	(s) => generateSurfaces(s, SOLID_PARTS_IDS),
	(s) => generateVolume(s, { l: [2, 3], w: [2, 2], h: [1, 2] }, 18),
	(s) => generateCount(s, POLYHEDRA, POLY_PARTS),
	(s) => generateVolume(s, { l: [2, 4], w: [2, 3], h: [2, 3] }, 36)
];

/** Fresh mixed problems for the G12 Unit Check-in (Reto). */
export function checkInG12(seed = Date.now()): SolidPartsProblem[] {
	return checkInProblems(solidParts, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const g12 = defineUnit({ activity: solidParts, unit: unitG12, checkIn: checkInG12 });
