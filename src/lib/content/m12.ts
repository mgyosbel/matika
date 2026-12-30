import { surface, type SurfaceDemo, type SurfaceStep } from '$lib/activities/surface/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateSurfaceConvert, generateSurfaceFactor, generateSurfaceWord, type SurfaceProblem } from '$lib/math/surface';
import { defineUnit } from './unit';

const SEED = 25612;

const step = (text: string, support: Support, problem: SurfaceProblem): SurfaceStep => ({
	kind: 'practice',
	text,
	support,
	problem
});

const explore = (text: string, widget: SurfaceDemo): SurfaceStep => ({
	kind: 'explore',
	text,
	widget
});

export function unitM12(seed: number = SEED): Unit<SurfaceProblem, SurfaceDemo> {
	return {
		id: 'm12',
		title: 'Superficie',
		lessons: [
			{
				id: 'm12-l1',
				title: 'Unidades de superficie',
				steps: [
					explore('Para medir superficies usamos unidades cuadradas como cm², m² y km². Un rectángulo de 3 por 4 cuadrados tiene 12 cm².', {
						type: 'grid',
						rows: 3,
						cols: 4,
						unit: 'cm2'
					}),
					explore('En la escalera de superficie cada escalón multiplica o divide por 100. Además, 1 hectárea (ha) equivale a 10\u202f000 metros cuadrados.', {
						type: 'ladder',
						value: 1,
						from: 'ha',
						to: 'm2'
					}),
					step('¿Multiplicar o dividir, y por cuánto?', 'guided', generateSurfaceFactor(seed + 1, 'km2', 'ha')),
					step('¿Multiplicar o dividir, y por cuánto?', 'guided', generateSurfaceFactor(seed + 2, 'm2', 'cm2')),
					step('Convierte la superficie.', 'guided', generateSurfaceConvert(seed + 3, 'km2', 'ha'))
				]
			},
			{
				id: 'm12-l2',
				title: 'Cambiar de unidad',
				steps: [
					explore('Para bajar de una unidad grande a una pequeña multiplicamos. De m² a cm² bajamos dos escalones: ×\u00a010\u202f000.', {
						type: 'ladder',
						value: 2,
						from: 'm2',
						to: 'cm2'
					}),
					step('Convierte hectáreas a metros cuadrados.', 'guided', generateSurfaceConvert(seed + 10, 'ha', 'm2')),
					step('Convierte metros cuadrados a centímetros cuadrados.', 'guided', generateSurfaceConvert(seed + 11, 'm2', 'cm2')),
					step('Convierte la superficie.', 'independent', generateSurfaceConvert(seed + 12, 'ha', 'km2')),
					step('Convierte la superficie.', 'independent', generateSurfaceConvert(seed + 13, 'm2', 'ha'))
				]
			},
			{
				id: 'm12-l3',
				title: 'Problemas de superficie',
				steps: [
					explore('Lee bien el problema, identifica la unidad de partida y la unidad que te piden.', {
						type: 'ladder',
						value: 3,
						from: 'km2',
						to: 'ha'
					}),
					step('Resuelve el problema.', 'independent', generateSurfaceWord(seed + 20, 'ha', 'm2')),
					step('Resuelve el problema.', 'independent', generateSurfaceWord(seed + 21, 'km2', 'ha')),
					step('Escribe la cuenta en tu cuaderno. Luego responde.', 'paper', generateSurfaceWord(seed + 22, 'm2', 'cm2')),
					step('Escribe la cuenta en tu cuaderno. Luego responde.', 'paper', generateSurfaceWord(seed + 23, 'cm2', 'm2'))
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 6;

const MIX: ((seed: number) => SurfaceProblem)[] = [
	(s) => generateSurfaceFactor(s, 'm2', 'cm2'),
	(s) => generateSurfaceConvert(s, 'km2', 'ha'),
	(s) => generateSurfaceConvert(s, 'ha', 'm2'),
	(s) => generateSurfaceConvert(s, 'm2', 'ha'),
	(s) => generateSurfaceConvert(s, 'cm2', 'm2'),
	(s) => generateSurfaceWord(s, 'ha', 'm2')
];

/** Fresh problems for the M12 Unit Check-in (UI: Reto). */
export function checkInM12(seed = Date.now()): SurfaceProblem[] {
	return checkInProblems(surface, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const m12 = defineUnit({ activity: surface, unit: unitM12, checkIn: checkInM12 });
