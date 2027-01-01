import { solids, type SolidDemo, type SolidStep } from '$lib/activities/solids/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	FACE_COLOR_NAME,
	generateFace,
	generateName,
	generateObject,
	generateOdd,
	generateRolls,
	generateSurfaces,
	SOLIDS,
	type SolidDraw,
	type SolidKind,
	type SolidProblem
} from '$lib/math/solids';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: SolidProblem): SolidStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: SolidDemo): SolidStep => ({ kind: 'explore', text, widget });

const level = (kind: SolidKind, extra: Partial<SolidDraw> = {}): SolidDraw => ({
	kind,
	size: 0.85,
	ratio: kind === 'cubo' || kind === 'esfera' ? 1 : kind === 'cono' ? 1.4 : kind === 'prisma' ? 0.6 : 1.2,
	mirror: false,
	...(kind === 'prisma' ? { base: 'rectangulo' as const } : {}),
	...extra
});

const NAME_TEXT: Record<Support, string> = {
	guided: '¿Tiene picos? ¿Tiene partes redondas? Míralo bien. ¿Qué cuerpo es?',
	independent: '¿Cómo se llama este cuerpo?',
	paper: '¿Cómo se llama este cuerpo?'
};
const name = (seed: number, support: Support, kinds: readonly SolidKind[]) => step(NAME_TEXT[support], support, generateName(seed, kinds));

const ROLL_TEXT: Record<Support, string> = {
	guided: 'Si tiene una superficie curva, puede rodar. ¿Rueda o no rueda?',
	independent: '¿Rueda o no rueda?',
	paper: '¿Rueda o no rueda?'
};
const roll = (seed: number, support: Support) => step(ROLL_TEXT[support], support, generateRolls(seed, SOLIDS));

const SURF_TEXT: Record<Support, string> = {
	guided: 'Las caras son planas, como una mesa. Una superficie curva es redonda, como una pelota. ¿Cómo son las de este cuerpo?',
	independent: '¿Cómo son sus caras y superficies?',
	paper: '¿Cómo son sus caras y superficies?'
};
const surfaces = (seed: number, support: Support) => step(SURF_TEXT[support], support, generateSurfaces(seed, SOLIDS));

const FACE_KINDS: SolidKind[] = ['cubo', 'prisma', 'piramide', 'cilindro', 'cono'];
const FACE_TEXT: Record<Support, string> = {
	guided: `Imagina que apoyas la cara ${FACE_COLOR_NAME} en el papel y dibujas su borde. ¿Qué figura sale?`,
	independent: `¿Qué figura plana es la cara ${FACE_COLOR_NAME}?`,
	paper: `En tu cuaderno, dibuja la cara ${FACE_COLOR_NAME} como si la apoyaras en el papel. ¿Qué figura es?`
};
const face = (seed: number, support: Support, kinds = FACE_KINDS) => step(FACE_TEXT[support], support, generateFace(seed, kinds));

const OBJECT_TEXT: Record<Support, string> = {
	guided: 'Piensa en cómo es por todas partes, no solo por delante. ¿Qué forma tiene?',
	independent: '¿Qué forma tiene?',
	paper: '¿Qué forma tiene?'
};
const object = (seed: number, support: Support) => step(OBJECT_TEXT[support], support, generateObject(seed));

const ODD_TEXT: Record<Support, string> = {
	guided: 'Tres cuerpos son iguales, aunque sean de otro tamaño o estén girados. ¿Cuál es distinto?',
	independent: '¿Cuál es distinto?',
	paper: '¿Cuál es distinto?'
};
const odd = (seed: number, support: Support) => step(ODD_TEXT[support], support, generateOdd(seed));

/** Unit G3 · Cuerpos geométricos. Recognising solids and the flat shape of their faces; counting faces, edges and vertices is G12. */
export function unitG3(seed = Date.now()): Unit<SolidProblem, SolidDemo> {
	return {
		id: 'g3',
		title: 'Cuerpos geométricos',
		lessons: [
			{
				id: 'g3-l1',
				title: 'Conocer los cuerpos',
				steps: [
					explore('Estos son cuerpos geométricos: no son planos, se pueden coger con la mano. Toca cada uno para oír su nombre.', {
						type: 'meet',
						solids: [level('cubo'), level('prisma'), level('piramide'), level('cilindro'), level('cono'), level('esfera')]
					}),
					explore('El cuadrado es plano, como un dibujo en el papel. El cubo es un cuerpo: lo puedes coger, como un dado.', {
						type: 'twin',
						solid: level('cubo')
					}),
					explore('El círculo es plano. La esfera es un cuerpo redondo por todas partes, como un balón.', { type: 'twin', solid: level('esfera') }),
					step(NAME_TEXT.guided, 'guided', { type: 'name', solid: level('cubo'), options: ['cubo', 'piramide', 'cuadrado'] }),
					name(seed + 1, 'guided', ['cilindro', 'cono']),
					name(seed + 2, 'guided', ['piramide', 'prisma']),
					name(seed + 3, 'independent', SOLIDS),
					name(seed + 4, 'independent', ['cilindro', 'cono', 'esfera']),
					name(seed + 5, 'independent', ['cubo', 'prisma', 'piramide']),
					name(seed + 6, 'independent', SOLIDS),
					name(seed + 7, 'independent', SOLIDS)
				]
			},
			{
				id: 'g3-l2',
				title: '¿Rueda o no rueda?',
				steps: [
					explore('Empuja cada cuerpo. ¿Cuál rueda?', { type: 'roll', solids: [level('cubo'), level('cilindro', { lying: true }), level('esfera')] }),
					explore('Y estos, ¿ruedan?', { type: 'roll', solids: [level('piramide'), level('cono'), level('prisma')] }),
					explore(
						'Las partes planas de un cuerpo se llaman caras. El cubo solo tiene caras planas. El cilindro tiene 2 caras planas y una superficie curva: por eso rueda. La esfera solo tiene una superficie curva.',
						{ type: 'show', solids: [level('cubo'), level('cilindro', { lying: true }), level('esfera')] }
					),
					roll(seed + 10, 'guided'),
					surfaces(seed + 11, 'guided'),
					roll(seed + 12, 'guided'),
					roll(seed + 13, 'independent'),
					surfaces(seed + 14, 'independent'),
					roll(seed + 15, 'independent'),
					surfaces(seed + 16, 'independent'),
					surfaces(seed + 17, 'independent')
				]
			},
			{
				id: 'g3-l3',
				title: 'Las caras',
				steps: [
					explore('Si apoyas un cubo en el papel y dibujas el borde de una cara, sale un cuadrado. Las caras de un cubo son cuadrados.', {
						type: 'face',
						solid: level('cubo')
					}),
					explore('Las caras de los lados de una pirámide son triángulos.', { type: 'face', solid: level('piramide') }),
					explore('Las caras planas del cilindro son círculos.', { type: 'face', solid: level('cilindro', { lying: true }) }),
					step(FACE_TEXT.guided, 'guided', { type: 'face', solid: level('cubo', { mirror: true }), options: ['circulo', 'triangulo', 'cuadrado'] }),
					face(seed + 20, 'guided', ['prisma', 'piramide']),
					face(seed + 21, 'guided', ['cilindro', 'cono']),
					face(seed + 22, 'independent'),
					face(seed + 23, 'independent'),
					face(seed + 24, 'independent'),
					face(seed + 25, 'independent'),
					face(seed + 26, 'paper', ['cubo', 'prisma'])
				]
			},
			{
				id: 'g3-l4',
				title: 'Cuerpos a nuestro alrededor',
				steps: [
					explore('Los cuerpos están por todas partes. Un dado tiene forma de cubo.', { type: 'object', object: 'dado' }),
					explore('Y una lata de refresco tiene forma de cilindro.', { type: 'object', object: 'lata' }),
					step(OBJECT_TEXT.guided, 'guided', { type: 'object', object: 'caja', options: ['prisma', 'piramide', 'rectangulo'] }),
					object(seed + 30, 'guided'),
					odd(seed + 31, 'guided'),
					object(seed + 32, 'independent'),
					object(seed + 33, 'independent'),
					odd(seed + 34, 'independent'),
					object(seed + 35, 'independent'),
					odd(seed + 36, 'independent'),
					odd(seed + 37, 'independent')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => SolidProblem)[] = [
	(s) => generateName(s, SOLIDS),
	(s) => (s % 2 ? generateRolls(s, SOLIDS) : generateSurfaces(s, SOLIDS)),
	(s) => generateFace(s, FACE_KINDS),
	(s) => generateObject(s),
	(s) => generateOdd(s)
];

/** Fresh problems for the G3 Unit Check-in (UI: Reto): a mix of every problem type. */
export function checkInG3(seed = Date.now()): SolidProblem[] {
	return checkInProblems(solids, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const g3 = defineUnit({ activity: solids, unit: unitG3, checkIn: checkInG3 });
