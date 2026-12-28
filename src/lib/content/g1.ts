import { position, type PosDemo, type PosStep } from '$lib/activities/position/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateHand,
	generateRoute,
	generateSide,
	generateWhere,
	generateWhich,
	type Family,
	type Rel,
	type PosProblem,
	type Scene
} from '$lib/math/position';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: PosProblem): PosStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: PosDemo): PosStep => ({ kind: 'explore', text, widget });
const sceneOf = (p: PosProblem): Scene => {
	if (p.type !== 'where' && p.type !== 'which') throw new Error('No scene');
	return p.scene;
};
const routeOf = (p: PosProblem) => {
	if (p.type !== 'route') throw new Error('No route');
	return p.route;
};

const TIP: Record<Family, string> = {
	mesa: 'Encima es sobre la mesa, tocándola por arriba; debajo es por abajo, entre las patas.',
	caja: 'Dentro es metido en la caja: solo asoma por arriba. Fuera es en el suelo, sin tocar la caja.',
	arbol: 'Mira desde donde estás tú: lo que está delante tapa un poco el árbol; lo que está detrás queda tapado en parte.',
	cerca: 'Cerca es casi al lado del árbol; lejos es al otro lado del dibujo.'
};
const LOOK = 'Mira bien el dibujo y responde.';
const where = (seed: number, f: Family, support: Support, n: 2 | 3 = 2) => step(support === 'guided' ? TIP[f] : LOOK, support, generateWhere(seed, f, n));
const which = (seed: number, f: Family, support: Support, rel?: Rel) => step(support === 'guided' ? TIP[f] : LOOK, support, generateWhich(seed, f, rel));

const SIDE: Record<Support, string> = {
	guided: 'Izquierda y derecha, desde donde estás tú: mira las flechas de abajo.',
	independent: 'Izquierda y derecha, desde donde estás tú.',
	paper: 'Izquierda y derecha, desde donde estás tú.'
};
const side = (seed: number, kind: 'where' | 'which', support: Support) => step(SIDE[support], support, generateSide(seed, kind));

const ROUTE: Record<Support, string> = {
	guided: 'Sigue las órdenes con el dedo. La casilla de salida no cuenta. Gira como el robot, hacia donde apunta su flecha.',
	independent: 'Sigue las órdenes del robot. Gira como él, no como tú.',
	paper: 'En tu cuaderno, dibuja una cuadrícula de 5 por 5, marca la salida con una flecha y dibuja la ruta del robot. ¿En qué casilla acaba?'
};
const route = (seed: number, support: Support, opts: Parameters<typeof generateRoute>[1]) => step(ROUTE[support], support, generateRoute(seed, opts));

/** Unit G1 · Posición y orientación. Left and right are the viewer's, except in Steps flagged as harder. */
export function unitG1(seed = Date.now()): Unit<PosProblem, PosDemo> {
	return {
		id: 'g1',
		title: 'Posición y orientación',
		lessons: [
			{
				id: 'g1-l1',
				title: 'Encima, debajo, dentro y fuera',
				steps: [
					explore('Toca cada cosa y escucha dónde está: encima o debajo de la mesa.', { type: 'scene', scene: sceneOf(generateWhich(seed, 'mesa')) }),
					explore('Y ahora, ¿dentro o fuera de la caja? Toca cada cosa.', { type: 'scene', scene: sceneOf(generateWhich(seed + 1, 'caja')) }),
					where(seed + 2, 'mesa', 'guided'),
					where(seed + 3, 'caja', 'guided'),
					which(seed + 4, 'mesa', 'guided', 'debajo'),
					where(seed + 5, 'mesa', 'independent', 3),
					which(seed + 6, 'caja', 'independent', 'fuera'),
					where(seed + 7, 'caja', 'independent', 3),
					which(seed + 8, 'mesa', 'independent', 'encima'),
					where(seed + 9, 'caja', 'independent', 3)
				]
			},
			{
				id: 'g1-l2',
				title: 'Delante, detrás, cerca y lejos',
				steps: [
					explore('Tú miras el dibujo desde abajo. Lo que está delante del árbol lo tapa un poco; lo que está detrás queda tapado. Toca cada cosa.', {
						type: 'scene',
						scene: sceneOf(generateWhich(seed + 10, 'arbol'))
					}),
					explore('¿Qué está cerca del árbol y qué está lejos? Toca cada cosa.', { type: 'scene', scene: sceneOf(generateWhich(seed + 11, 'cerca')) }),
					where(seed + 12, 'arbol', 'guided'),
					where(seed + 13, 'cerca', 'guided'),
					which(seed + 14, 'arbol', 'guided', 'detras'),
					which(seed + 15, 'cerca', 'independent', 'lejos'),
					where(seed + 16, 'arbol', 'independent', 3),
					which(seed + 17, 'arbol', 'independent', 'delante'),
					where(seed + 18, 'cerca', 'independent', 3),
					which(seed + 19, 'cerca', 'independent', 'cerca')
				]
			},
			{
				id: 'g1-l3',
				title: 'Izquierda y derecha',
				steps: [
					explore('Izquierda y derecha se miran desde donde estás tú, delante del dibujo. Toca cada cosa de la estantería.', {
						type: 'scene',
						scene: sceneOf(generateSide(seed + 20, 'which')),
						labels: true
					}),
					side(seed + 21, 'where', 'guided'),
					side(seed + 22, 'which', 'guided'),
					side(seed + 23, 'where', 'guided'),
					side(seed + 24, 'which', 'independent'),
					side(seed + 25, 'where', 'independent'),
					side(seed + 26, 'which', 'independent'),
					side(seed + 27, 'which', 'independent'),
					step(
						'Más difícil: este niño nos mira de frente, así que su derecha queda en tu izquierda. Fíjate en SU mano, no en tu lado.',
						'independent',
						generateHand(seed + 28)
					),
					step('Más difícil: otra vez, la mano del niño, que nos mira.', 'independent', generateHand(seed + 29))
				]
			},
			{
				id: 'g1-l4',
				title: 'Rutas',
				steps: [
					explore('Un robot anda por la cuadrícula. «Avanza 3» son 3 saltos a casillas nuevas: la de salida no cuenta. Pulsa «Siguiente orden».', {
						type: 'route',
						route: routeOf(generateRoute(seed + 30, { turns: false, facing: 'arriba' }))
					}),
					explore('«Gira a la derecha» es girar hacia la derecha del robot, hacia donde apunta su flecha. Pulsa «Siguiente orden».', {
						type: 'route',
						route: routeOf(generateRoute(seed + 40, { turns: true, facing: 'arriba' }))
					}),
					route(seed + 31, 'guided', { turns: false, facing: 'arriba' }),
					route(seed + 32, 'guided', { turns: true, facing: 'arriba' }),
					route(seed + 33, 'guided', { turns: true, facing: 'arriba' }),
					route(seed + 34, 'independent', { turns: true }),
					route(seed + 35, 'independent', { turns: true }),
					route(seed + 36, 'independent', { turns: true }),
					route(seed + 37, 'independent', { turns: true }),
					route(seed + 38, 'paper', { turns: true, facing: 'arriba' })
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const FAMILIES: Family[] = ['mesa', 'caja', 'arbol', 'cerca'];
const MIX: ((seed: number) => PosProblem)[] = [
	(s) => generateWhere(s, FAMILIES[s % 4], 3),
	(s) => generateWhich(s, FAMILIES[(s >> 2) % 4]),
	(s) => generateSide(s, s % 2 ? 'where' : 'which'),
	(s) => generateRoute(s, { turns: true })
];

/** Fresh problems for the G1 Unit Check-in (UI: Reto): positions, left and right from the viewer, and routes. */
export function checkInG1(seed = Date.now()): PosProblem[] {
	return checkInProblems(position, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const g1 = defineUnit({ activity: position, unit: unitG1, checkIn: checkInG1 });
