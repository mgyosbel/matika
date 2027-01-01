import { polygons, type PolygonsDemo, type PolygonsStep } from '$lib/activities/polygons/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateAlso,
	generateCount,
	generateName,
	generatePolygonQ,
	generateQuad,
	generateRegular,
	generateTriAngles,
	generateTriSides,
	randomNonPolygon,
	randomPolygon,
	randomQuad,
	randomTriangle,
	type CountWhat,
	type PolygonsProblem,
	type QuadKind,
	type TriAngles,
	type TriSides
} from '$lib/math/polygons';
import { rng } from '$lib/math/random';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: PolygonsProblem): PolygonsStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: PolygonsDemo): PolygonsStep => ({ kind: 'explore', text, widget });

const POLYGON_TEXT: Record<Support, string> = {
	guided: 'Repasa el borde con el dedo. ¿Es cerrada? ¿Son rectos todos sus lados?',
	independent: '¿Es un polígono?',
	paper: '¿Es un polígono?'
};
const polygon = (seed: number, support: Support, kind?: 'open' | 'curved' | 'convex' | 'concave') =>
	step(POLYGON_TEXT[support], support, generatePolygonQ(seed, kind));

const NAME_TEXT: Record<Support, string> = {
	guided: 'Los puntos marcan los vértices. Cuenta sus lados. ¿Cómo se llama?',
	independent: '¿Cómo se llama este polígono?',
	paper: '¿Cómo se llama este polígono?'
};
const name = (seed: number, support: Support, sides?: number[], concave = false) => step(NAME_TEXT[support], support, generateName(seed, sides, concave));

const COUNT_TEXT: Record<CountWhat, Record<Support, string>> = {
	lados: {
		guided: 'Los puntos marcan los vértices. Cuenta los lados, también los del pico hacia dentro si lo hay.',
		independent: '¿Cuántos lados tiene?',
		paper: '¿Cuántos lados tiene?'
	},
	vertices: {
		guided: 'Los puntos marcan los vértices. Cuéntalos todos, también el del pico hacia dentro si lo hay.',
		independent: '¿Cuántos vértices tiene?',
		paper: '¿Cuántos vértices tiene?'
	},
	angulos: {
		guided: 'En cada vértice hay un ángulo. Los puntos marcan los vértices: cuéntalos.',
		independent: '¿Cuántos ángulos tiene?',
		paper: '¿Cuántos ángulos tiene?'
	}
};
const count = (seed: number, support: Support, what: CountWhat, concave = false) =>
	step(COUNT_TEXT[what][support], support, generateCount(seed, what, concave));

const REGULAR_TEXT: Record<Support, string> = {
	guided: 'Las rayitas marcan los lados iguales y el cuadradito, los ángulos rectos. ¿Son iguales todos sus lados? ¿Y todos sus ángulos?',
	independent: '¿Es un polígono regular?',
	paper: '¿Es un polígono regular?'
};
const regular = (seed: number, support: Support, mode: 'regular' | 'trap' | 'any' = 'any') => step(REGULAR_TEXT[support], support, generateRegular(seed, mode));

const TRI_SIDES_TEXT: Record<Support, string> = {
	guided: 'Las rayitas marcan los lados iguales. Si no hay rayitas, no tiene lados iguales.',
	independent: '¿Cómo es según sus lados?',
	paper: '¿Cómo es según sus lados?'
};
const triSides = (seed: number, support: Support, s?: TriSides) => step(TRI_SIDES_TEXT[support], support, generateTriSides(seed, s));

const TRI_ANGLES_TEXT: Record<Support, string> = {
	guided: 'El cuadradito marca un ángulo recto. Si no lo hay, mira su ángulo más grande: ¿es agudo u obtuso?',
	independent: '¿Cómo es según sus ángulos?',
	paper: '¿Cómo es según sus ángulos?'
};
const triAngles = (seed: number, support: Support, a?: TriAngles) => step(TRI_ANGLES_TEXT[support], support, generateTriAngles(seed, a));

const QUAD_TEXT: Record<Support, string> = {
	guided: 'Las rayitas marcan los lados iguales y el cuadradito, los ángulos rectos. Busca también los lados paralelos.',
	independent: '¿Qué cuadrilátero es?',
	paper: '¿Qué cuadrilátero es?'
};
const quad = (seed: number, support: Support, kinds?: QuadKind[]) => step(QUAD_TEXT[support], support, generateQuad(seed, kinds));

const ALSO_TEXT: Record<Support, string> = {
	guided: 'Las rayitas marcan los lados iguales y el cuadradito, los ángulos rectos. ¿Cumple lo que pide ese nombre?',
	independent: 'Piensa en lo que tiene que cumplir ese nombre.',
	paper:
		'En papel cuadriculado, dibuja con regla un cuadrado y un rectángulo siguiendo las líneas de los cuadros. Marca sus ángulos rectos y repasa los lados iguales. Luego responde sobre la figura de la pantalla.'
};
const also = (seed: number, support: Support, pair?: [QuadKind, QuadKind]) => step(ALSO_TEXT[support], support, generateAlso(seed, pair));

/** Demo figures, fixed by their seeds. */
const poly = (seed: number, n: number, shape: 'regular' | 'irregular' | 'concave') => randomPolygon(rng(seed), n, shape);
const tri = (seed: number, s: TriSides, a: TriAngles) => randomTriangle(rng(seed), s, a);
const q = (seed: number, k: QuadKind) => randomQuad(rng(seed), k);

/** Unit G8 · Polígonos. What a polygon is, naming by sides, regular or not, and classifying triangles and quadrilaterals. */
export function unitG8(seed = Date.now()): Unit<PolygonsProblem, PolygonsDemo> {
	return {
		id: 'g8',
		title: 'Polígonos',
		lessons: [
			{
				id: 'g8-l1',
				title: '¿Qué es un polígono?',
				steps: [
					explore('Un polígono es una figura plana y cerrada, con todos sus lados rectos. Si está abierta o tiene un lado curvo, no es un polígono.', {
						type: 'figures',
						say: 'polygon',
						figs: [poly(1, 5, 'irregular'), randomNonPolygon(rng(2), 'open'), randomNonPolygon(rng(3), 'curved')]
					}),
					explore('Un polígono puede tener un pico hacia dentro. Sigue siendo cerrado y con lados rectos.', {
						type: 'figures',
						say: 'polygon',
						figs: [poly(4, 6, 'concave')]
					}),
					polygon(seed + 1, 'guided', 'open'),
					polygon(seed + 2, 'guided', 'concave'),
					polygon(seed + 3, 'guided', 'curved'),
					polygon(seed + 4, 'independent'),
					polygon(seed + 5, 'independent'),
					polygon(seed + 6, 'independent', 'concave'),
					polygon(seed + 7, 'independent')
				]
			},
			{
				id: 'g8-l2',
				title: 'Lados, vértices y ángulos',
				steps: [
					explore('Un polígono tiene tantos vértices y ángulos como lados. Los puntos marcan los vértices.', {
						type: 'figures',
						say: 'parts',
						marks: true,
						figs: [poly(5, 5, 'irregular')]
					}),
					explore('Los polígonos se llaman por su número de lados.', {
						type: 'figures',
						say: 'name',
						figs: [poly(6, 3, 'irregular'), poly(7, 4, 'irregular'), poly(8, 5, 'regular')]
					}),
					explore('Con seis, siete y ocho lados: hexágono, heptágono y octógono.', {
						type: 'figures',
						say: 'name',
						figs: [poly(9, 6, 'regular'), poly(10, 7, 'irregular'), poly(11, 8, 'regular')]
					}),
					explore('El pico hacia dentro también es un vértice. Cuéntalo.', { type: 'figures', say: 'parts', marks: true, figs: [poly(12, 6, 'concave')] }),
					count(seed + 10, 'guided', 'vertices', true),
					name(seed + 11, 'guided', [5, 6, 7, 8]),
					count(seed + 12, 'guided', 'lados', true),
					name(seed + 13, 'independent'),
					count(seed + 14, 'independent', 'angulos', true),
					name(seed + 15, 'independent', [5, 6, 7, 8], true),
					count(seed + 16, 'independent', 'lados', true),
					name(seed + 17, 'independent', [6, 7, 8])
				]
			},
			{
				id: 'g8-l3',
				title: 'Regulares y triángulos',
				steps: [
					explore('Un polígono regular tiene todos sus lados iguales y todos sus ángulos iguales. El rombo y el rectángulo no son regulares.', {
						type: 'figures',
						say: 'regular',
						marks: true,
						figs: [poly(13, 6, 'regular'), q(14, 'rombo'), q(15, 'rectangulo')]
					}),
					explore('Según sus lados, un triángulo es equilátero (tres lados iguales), isósceles (dos) o escaleno (ninguno).', {
						type: 'figures',
						say: 'triangle',
						marks: true,
						figs: [tri(16, 'equilatero', 'acutangulo'), tri(17, 'isosceles', 'obtusangulo'), tri(18, 'escaleno', 'rectangulo')]
					}),
					explore('Según sus ángulos, es rectángulo (un ángulo recto), obtusángulo (un ángulo obtuso) o acutángulo (tres ángulos agudos).', {
						type: 'figures',
						say: 'triangle',
						marks: true,
						figs: [tri(19, 'isosceles', 'rectangulo'), tri(20, 'escaleno', 'obtusangulo'), tri(21, 'escaleno', 'acutangulo')]
					}),
					regular(seed + 20, 'guided', 'trap'),
					regular(seed + 21, 'guided', 'regular'),
					triSides(seed + 23, 'guided', 'isosceles'),
					triAngles(seed + 24, 'guided'),
					regular(seed + 22, 'independent', 'trap'),
					triSides(seed + 25, 'independent', 'equilatero'),
					triAngles(seed + 26, 'independent'),
					triSides(seed + 27, 'independent'),
					triAngles(seed + 28, 'independent'),
					triSides(seed + 29, 'independent')
				]
			},
			{
				id: 'g8-l4',
				title: 'Cuadriláteros',
				steps: [
					explore(
						'Los cuadriláteros con dos pares de lados paralelos son paralelogramos. El rectángulo tiene los cuatro ángulos rectos. El rombo tiene los cuatro lados iguales. El romboide tiene dos pares de lados paralelos, pero no tiene ángulos rectos ni todos los lados iguales.',
						{
							type: 'figures',
							say: 'quad',
							marks: true,
							figs: [q(22, 'rectangulo'), q(23, 'rombo'), q(24, 'romboide')]
						}
					),
					explore('El trapecio tiene un solo par de lados paralelos. El trapezoide no tiene ninguno.', {
						type: 'figures',
						say: 'quad',
						marks: true,
						figs: [q(25, 'trapecio'), q(26, 'trapezoide')]
					}),
					explore('El cuadrado tiene los cuatro ángulos rectos y los cuatro lados iguales. Por eso también es un rectángulo y un rombo.', {
						type: 'figures',
						say: 'quad',
						marks: true,
						figs: [q(27, 'cuadrado')]
					}),
					quad(seed + 30, 'guided', ['rectangulo', 'rombo', 'romboide']),
					also(seed + 31, 'guided', ['cuadrado', 'rectangulo']),
					quad(seed + 32, 'guided', ['trapecio', 'trapezoide']),
					quad(seed + 33, 'independent'),
					also(seed + 34, 'independent'),
					quad(seed + 35, 'independent'),
					also(seed + 36, 'independent'),
					quad(seed + 37, 'independent'),
					also(seed + 38, 'paper', ['cuadrado', 'rectangulo'])
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => PolygonsProblem)[] = [
	(s) => generatePolygonQ(s),
	(s) => generateName(s, undefined, s % 2 === 0),
	(s) => generateCount(s, undefined, true),
	(s) => generateRegular(s),
	(s) => generateTriSides(s),
	(s) => generateTriAngles(s),
	(s) => generateQuad(s),
	(s) => generateAlso(s)
];

/** Fresh problems for the G8 Unit Check-in (UI: Reto): one of each problem type. */
export function checkInG8(seed = Date.now()): PolygonsProblem[] {
	return checkInProblems(polygons, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const g8 = defineUnit({ activity: polygons, unit: unitG8, checkIn: checkInG8 });
