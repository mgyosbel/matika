import {
	answerOf,
	diagnoseSolids,
	faceOf,
	isCorrectSolids,
	rolls,
	SOLID_INFO,
	SOLID_NAME,
	SOLID_OBJECTS,
	SOLIDS_MISTAKES,
	surfacesOf,
	type SolidDraw,
	type SolidKind,
	type SolidObjectId,
	type SolidProblem,
	type SolidsMistake
} from '$lib/math/solids';
import { SHAPE_NAME } from '$lib/math/shapes';
import type { Activity, Step } from '$lib/engine/types';

/**
 * Demo Widgets: solids to tap and hear, a flat shape next to its solid, solids to push and see
 * which roll, a solid with a face in colour next to that face's flat shape, an object and its solid.
 */
export type SolidDemo =
	| { type: 'meet'; solids: SolidDraw[] }
	| { type: 'show'; solids: SolidDraw[] }
	| { type: 'twin'; solid: SolidDraw }
	| { type: 'roll'; solids: SolidDraw[] }
	| { type: 'face'; solid: SolidDraw }
	| { type: 'object'; object: SolidObjectId };

export type SolidStep = Step<SolidProblem, SolidDemo>;

/** "un cubo", "una pirámide", for sentences. */
export const aSolid = (k: SolidKind) => `${SOLID_INFO[k].feminine ? 'una' : 'un'} ${SOLID_NAME[k]}`;

/** What a solid is like, in a child's words. Faces are only its flat surfaces; counting them is for later (G12). */
export function describeSolid(k: SolidKind): string {
	switch (k) {
		case 'cubo':
			return 'El cubo tiene todas sus caras planas, y todas son cuadrados. Un cubo es un tipo de prisma.';
		case 'prisma':
			return 'El prisma tiene todas sus caras planas. Tiene dos caras iguales, una enfrente de la otra, unidas por rectángulos.';
		case 'piramide':
			return 'La pirámide tiene todas sus caras planas. Sus caras de los lados son triángulos que se juntan arriba, en un pico.';
		case 'cilindro':
			return 'El cilindro tiene 2 caras planas, que son círculos, y una superficie curva. Tumbado, rueda.';
		case 'cono':
			return 'El cono tiene una cara plana, que es un círculo, y una superficie curva que acaba en un pico.';
		case 'esfera':
			return 'La esfera es redonda por todas partes: solo tiene una superficie curva y rueda hacia cualquier lado.';
	}
}

const SURFACES_TEXT = {
	planas: 'todas sus caras son planas',
	mixtas: 'tiene caras planas y una superficie curva',
	curva: 'solo tiene una superficie curva'
};

const kindOf = (p: SolidProblem): SolidKind | null => (p.type === 'object' ? SOLID_OBJECTS[p.object].solid : p.type === 'odd' ? null : p.solid.kind);

function hintFor(p: SolidProblem, mistake: SolidsMistake): string {
	switch (mistake) {
		case 'solids:flat-shape':
			return 'Esa es una figura plana, como un dibujo en el papel. Esto es un cuerpo: se puede coger con la mano. ¿Qué cuerpo es?';
		case 'solids:cylinder-cone':
			return 'Mira arriba. El cono acaba en un pico; el cilindro tiene arriba y abajo un círculo igual.';
		case 'solids:pyramid-prism':
			return 'Mira arriba. La pirámide acaba en un pico; el prisma tiene arriba y abajo dos caras iguales.';
		case 'solids:curved':
			return 'Busca una parte curva, redonda. Si tiene una superficie curva, puede rodar. Si todas sus caras son planas, no rueda.';
		case 'solids:face':
			return 'Imagina que apoyas esa cara en el papel y dibujas su borde. ¿Qué figura plana sale?';
		default:
			if (p.type === 'odd') return 'Fíjate en la forma de cada cuerpo, no en su tamaño. Tres son iguales y uno es distinto.';
			return '¿Tiene picos? ¿Tiene partes redondas? Míralo bien.';
	}
}

export function workedSolids(p: SolidProblem): string {
	switch (p.type) {
		case 'name':
		case 'object': {
			const k = kindOf(p)!;
			const lead = p.type === 'object' ? `${cap(SOLID_OBJECTS[p.object].name)} tiene forma de ${SOLID_NAME[k]}.` : `Es ${aSolid(k)}.`;
			return `${lead} ${describeSolid(k)}`;
		}
		case 'rolls': {
			const k = p.solid.kind;
			return rolls(k)
				? `Sí rueda. ${cap(aSolid(k))} tiene una superficie curva, y por ahí puede rodar.`
				: `No rueda. ${cap(aSolid(k))} tiene todas sus caras planas: se puede deslizar, pero no rodar.`;
		}
		case 'surfaces': {
			const k = p.solid.kind;
			return `Es ${aSolid(k)}: ${SURFACES_TEXT[surfacesOf(k)]}. ${describeSolid(k)}`;
		}
		case 'face': {
			const f = faceOf(p.solid);
			return `La cara de color es ${f === 'circulo' ? 'un círculo' : `un ${SHAPE_NAME[f]}`}. Si la apoyas en el papel y dibujas su borde, sale ${f === 'circulo' ? 'un círculo' : `un ${SHAPE_NAME[f]}`}.`;
		}
		case 'odd': {
			const i = answerOf(p);
			const odd = p.solids[i].kind;
			const same = p.solids[(i + 1) % p.solids.length].kind;
			return `Tres son ${SOLID_INFO[same].plural} y el ${['primero', 'segundo', 'tercero', 'cuarto'][i]} es ${aSolid(odd)}. ${describeSolid(odd)}`;
		}
	}
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

const LEVEL = (kind: SolidKind): SolidDraw => ({
	kind,
	size: 0.85,
	ratio: kind === 'cubo' || kind === 'esfera' ? 1 : kind === 'cono' ? 1.4 : 1.2,
	mirror: false
});

/** Solids (G3). Answers are option codes, yes/no, surfaces, shape codes or positions. No written work. */
export const solids: Activity<SolidProblem, SolidDemo, null> = {
	id: 'solids',
	mistakes: SOLIDS_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectSolids,
	diagnose: (p, { answer }) => diagnoseSolids(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as SolidsMistake),
	worked: workedSolids,
	demoNeedsDone: (w) => w.type === 'meet' || w.type === 'roll',
	refuerzo(p) {
		if (p.type === 'odd') {
			const kinds = [...new Set(p.solids.map((d) => d.kind))];
			return {
				kind: 'explore',
				text: 'Toca cada cuerpo y escucha su nombre. ¿En qué se parecen y en qué no?',
				widget: { type: 'meet', solids: kinds.map(LEVEL) }
			};
		}
		const k = kindOf(p)!;
		if (p.type === 'rolls' || p.type === 'surfaces')
			return { kind: 'explore', text: 'Empuja cada cuerpo. ¿Cuál rueda?', widget: { type: 'roll', solids: [LEVEL(k), LEVEL(rolls(k) ? 'cubo' : 'cilindro')] } };
		if (p.type === 'face')
			return { kind: 'explore', text: 'Mira la cara de color y la figura plana que sale al dibujar su borde.', widget: { type: 'face', solid: p.solid } };
		return {
			kind: 'explore',
			text: `Una figura plana es como un dibujo; un cuerpo se puede coger. Mira ${aSolid(k)}.`,
			widget: { type: 'twin', solid: LEVEL(k) }
		};
	},
	checkInText: 'Mira bien el cuerpo y responde.'
};
