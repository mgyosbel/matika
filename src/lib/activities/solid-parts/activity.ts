import type { Activity, Step } from '$lib/engine/types';
import {
	diagnoseSolidParts,
	isCorrectSolidParts,
	isPolyhedron,
	PART_COUNTS,
	pluralCount,
	ROUND_SOLIDS,
	SOLID_INFO_12,
	SOLID_PARTS_MISTAKES,
	SURFACE_OPTIONS,
	totalOf,
	volumeOf,
	type PolyhedronId,
	type RoundSolidId,
	type SolidPart,
	type SolidPartId,
	type SolidPartsMistake,
	type SolidPartsProblem
} from '$lib/math/solid-parts';

/**
 * Demo Widgets for G12:
 * - `parts`: explore a polyhedron by tapping Caras, Aristas, and Vértices to highlight & hear counts.
 * - `surfaces`: explore round solids, keeping flat caras and curved surfaces apart.
 * - `volume`: explore a full l × w × h cube stack, separating layers to reveal hidden cubes.
 * - `euler`: compare polyhedra to spot caras + vértices − aristas = 2.
 */
export type SolidPartsDemo =
	| { type: 'parts'; solid: PolyhedronId }
	| { type: 'surfaces'; solids: RoundSolidId[] }
	| { type: 'volume'; l: number; w: number; h: number }
	| { type: 'euler'; solids: PolyhedronId[] };

export type SolidPartsStep = Step<SolidPartsProblem, SolidPartsDemo>;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** "el cubo", "la pirámide cuadrada". */
export const theSolid = (id: SolidPartId): string => `${SOLID_INFO_12[id].feminine ? 'la' : 'el'} ${SOLID_INFO_12[id].name}`;

/** "del cubo", "de la pirámide cuadrada". */
export const ofSolid = (id: SolidPartId): string => `${SOLID_INFO_12[id].feminine ? 'de la' : 'del'} ${SOLID_INFO_12[id].name}`;

/** "un cubo", "una pirámide cuadrada". */
export const aSolid12 = (id: SolidPartId): string => `${SOLID_INFO_12[id].feminine ? 'una' : 'un'} ${SOLID_INFO_12[id].name}`;

export const PART_LABEL: Record<SolidPart, { singular: string; plural: string; question: string }> = {
	caras: { singular: 'cara plana', plural: 'caras planas', question: '¿Cuántas caras planas' },
	aristas: { singular: 'arista', plural: 'aristas', question: '¿Cuántas aristas' },
	vertices: { singular: 'vértice', plural: 'vértices', question: '¿Cuántos vértices' },
	superficies_curvas: {
		singular: 'superficie curva',
		plural: 'superficies curvas',
		question: '¿Cuántas superficies curvas'
	}
};

export const PART_COUNT_TEXT = (id: SolidPartId, part: SolidPart): string => pluralCount(totalOf(id, part), PART_LABEL[part].singular, PART_LABEL[part].plural);

/** Clear Spanish prompt shown on both Practice and Reto screens. */
export function askOf(p: SolidPartsProblem): string {
	switch (p.type) {
		case 'count':
			return `${PART_LABEL[p.part].question} tiene ${theSolid(p.solid)}?`;
		case 'surfaces':
			return `¿Cómo son las caras y superficies ${ofSolid(p.solid)}?`;
		case 'volume':
			return '¿Cuántos cubos hay en total?';
	}
}

/** Layer-by-layer breakdown for a volume stack: "2 pisos de 3 × 2 = 6 → 12 cubos". */
export function volumeBreakdown(l: number, w: number, h: number): string {
	const layer = l * w;
	const total = volumeOf(l, w, h);
	if (h === 1) {
		return `${pluralCount(w, 'fila', 'filas')} de ${pluralCount(l, 'cubo', 'cubos')}: ${w} × ${l} = ${total}`;
	}
	return `${pluralCount(h, 'piso', 'pisos')} de ${l} × ${w} = ${layer}: ${h} × ${layer} = ${total}`;
}

/** Spoken and written summary of a solid's flat faces and curved surfaces. */
export function describeSurfaces(id: SolidPartId): string {
	const c = PART_COUNTS[id];
	if (isPolyhedron(id)) {
		return `${cap(theSolid(id))} tiene ${pluralCount(c.caras, 'cara plana', 'caras planas')}, ${pluralCount(c.aristas, 'arista', 'aristas')} y ${pluralCount(c.vertices, 'vértice', 'vértices')}.`;
	}
	return `${cap(theSolid(id))} tiene ${pluralCount(c.caras, 'cara plana', 'caras planas')} y ${pluralCount(c.superficies_curvas, 'superficie curva', 'superficies curvas')}.`;
}

function hintFor(p: SolidPartsProblem, mistake: SolidPartsMistake): string {
	switch (mistake) {
		case 'solid-parts:only-visible':
			if (p.type === 'volume') {
				return 'Algunos cubos quedan tapados detrás o debajo de los que se ven. Cuenta los cubos de una capa y multiplícalo por cuántas capas iguales hay.';
			}
			return 'No olvides las partes que quedan detrás y no se ven. Las líneas discontinuas te ayudan a contar el cuerpo entero.';
		case 'solid-parts:curved-as-face':
			return 'Una cara siempre es plana, como una mesa. La superficie curva es redonda y no es una cara.';
		case 'solid-parts:confused-part':
			return 'Fíjate bien en qué te preguntan: una cara es una superficie plana, una arista es el segmento donde se juntan dos caras, y un vértice es el pico donde se juntan las aristas.';
		case 'solid-parts:front-face-only':
			return 'Has contado solo la primera capa. Mira cuántos pisos o filas iguales tiene el bloque entero.';
		default:
			if (p.type === 'volume') {
				return 'Cuenta primero cuántos cubos hay en una fila o en una capa, y luego mira cuántas filas o capas iguales hay.';
			}
			if (p.type === 'surfaces') {
				return 'Mira si tiene partes planas (caras) o partes redondas (superficie curva). Una cara siempre es plana.';
			}
			return `Cuenta despacio todas las partes que te piden en ${theSolid(p.solid)}, también las que quedan por detrás.`;
	}
}

export function workedSolidParts(p: SolidPartsProblem): string {
	switch (p.type) {
		case 'count': {
			const c = PART_COUNTS[p.solid];
			const lead = `${cap(theSolid(p.solid))} tiene ${PART_COUNT_TEXT(p.solid, p.part)}.`;
			if (isPolyhedron(p.solid)) {
				return `${lead} En total: ${pluralCount(c.caras, 'cara', 'caras')}, ${pluralCount(c.aristas, 'arista', 'aristas')} y ${pluralCount(c.vertices, 'vértice', 'vértices')}.`;
			}
			return `${lead} ${describeSurfaces(p.solid)} Recuerda: una superficie curva no es una cara.`;
		}
		case 'surfaces': {
			const idx = p.solid === 'cilindro' ? 1 : p.solid === 'cono' ? 2 : p.solid === 'esfera' ? 3 : 0;
			return `${SURFACE_OPTIONS[idx]}. ${describeSurfaces(p.solid)}`;
		}
		case 'volume': {
			const total = volumeOf(p.l, p.w, p.h);
			return `Hay ${pluralCount(total, 'cubo', 'cubos')} en total. ${volumeBreakdown(p.l, p.w, p.h)}.`;
		}
	}
}

/** Solid parts & volume by counting cubes (G12). Whole-number answers; no written work. */
export const solidParts: Activity<SolidPartsProblem, SolidPartsDemo, null> = {
	id: 'solid-parts',
	mistakes: SOLID_PARTS_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectSolidParts,
	diagnose: (p, { answer }) => diagnoseSolidParts(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as SolidPartsMistake),
	worked: workedSolidParts,
	demoNeedsDone: (w) => w.type === 'parts' || w.type === 'surfaces',
	refuerzo(p) {
		if (p.type === 'volume') {
			return {
				kind: 'explore',
				text: 'Separa los pisos para ver también los cubos que quedan detrás.',
				widget: { type: 'volume', l: p.l, w: p.w, h: p.h }
			};
		}
		if (p.type === 'surfaces' || !isPolyhedron(p.solid)) {
			return {
				kind: 'explore',
				text: 'Toca cada cuerpo redondo. Una cara siempre es plana; una superficie curva no es una cara.',
				widget: { type: 'surfaces', solids: [...ROUND_SOLIDS] }
			};
		}
		return {
			kind: 'explore',
			text: `Toca caras, aristas y vértices para ver dónde está cada parte ${ofSolid(p.solid)}.`,
			widget: { type: 'parts', solid: p.solid }
		};
	},
	checkInText: 'Observa el cuerpo geométrico y responde.'
};
