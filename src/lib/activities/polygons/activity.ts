import { angleName } from '$lib/activities/angles/activity';
import type { Activity, Step } from '$lib/engine/types';
import {
	allAnglesEqual,
	allSidesEqual,
	angleKinds,
	answerOf,
	diagnosePolygons,
	interiorAngles,
	isConvex,
	isCorrectPolygons,
	isPolygon,
	isRegular,
	nameOfSides,
	offered,
	parallelPairs,
	POLYGONS_MISTAKES,
	quadNames,
	quadOf,
	QUAD_NAME,
	QUADS,
	randomPolygon,
	randomQuad,
	randomTriangle,
	sidesOf,
	TRI_ANGLES,
	TRI_ANGLES_NAME,
	TRI_SIDES,
	TRI_SIDES_NAME,
	triAnglesOf,
	triSidesOf,
	YES,
	type CountWhat,
	type Figure,
	type PolygonsMistake,
	type PolygonsProblem
} from '$lib/math/polygons';
import { rng } from '$lib/math/random';

/**
 * What a demo figure's caption says, always computed from its vertices: whether it is a polygon,
 * its name by sides, its parts, whether it is regular, its triangle class or its quadrilateral class.
 */
export type Say = 'polygon' | 'name' | 'parts' | 'regular' | 'triangle' | 'quad';

/** Demo Widget: figures side by side, each captioned with what `say` asks about it. `marks` shows equal sides and right angles. */
export type PolygonsDemo = { type: 'figures'; figs: Figure[]; say: Say; marks?: boolean };

export type PolygonsStep = Step<PolygonsProblem, PolygonsDemo>;

const NUM = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** «un lado», «cinco lados»; «un vértice», «cinco vértices». */
export function countOf(what: CountWhat, n: number): string {
	const word = { lados: ['lado', 'lados'], vertices: ['vértice', 'vértices'], angulos: ['ángulo', 'ángulos'] }[what];
	return `${NUM[n] ?? n} ${n === 1 ? word[0] : word[1]}`;
}

/** «el triángulo isósceles», «los triángulos isósceles»: isósceles does not change in the plural. */
export function theTriangle(cls: string, n = 1): string {
	if (n === 1) return `el triángulo ${cls}`;
	const plural = cls.endsWith('s') ? cls : `${cls}s`;
	return `los triángulos ${plural}`;
}

/** «tres lados, tres vértices y tres ángulos». */
export const partsOf = (n: number) => `${countOf('lados', n)}, ${countOf('vertices', n)} y ${countOf('angulos', n)}`;

/** The triangle's full name: «triángulo isósceles rectángulo». */
export const triangleName = (f: Figure) => `triángulo ${TRI_SIDES_NAME[triSidesOf(f.pts)]} ${TRI_ANGLES_NAME[triAnglesOf(f.pts)]}`;

/** Why a figure is or is not regular. */
export function regularWhy(f: Figure): string {
	const s = allSidesEqual(f.pts);
	const a = allAnglesEqual(f.pts);
	if (s && a) return 'tiene todos sus lados iguales y todos sus ángulos iguales';
	if (s) return 'tiene todos sus lados iguales, pero sus ángulos no son todos iguales';
	if (a) return 'tiene todos sus ángulos iguales, pero sus lados no son todos iguales';
	return 'no tiene todos sus lados iguales ni todos sus ángulos iguales';
}

const PAIRS = ['ningún par', 'un par', 'dos pares'];

/** What a quadrilateral has, from its vertices: its parallel sides, right angles and equal sides. */
export function quadFacts(f: Figure): string {
	const pairs = parallelPairs(f.pts);
	const right = angleKinds(f.pts).filter((k) => k === 'recto').length;
	const equal = allSidesEqual(f.pts);
	const rights = right === 0 ? 'ningún ángulo recto' : right === 1 ? 'un ángulo recto' : `${NUM[right]} ángulos rectos`;
	return `Tiene ${PAIRS[pairs]} de lados paralelos, ${rights} y ${equal ? 'los cuatro lados iguales' : 'no todos sus lados iguales'}.`;
}

/** A quadrilateral's names: «cuadrado (también rectángulo y rombo)». */
export function quadCaption(f: Figure): string {
	const [first, ...also] = quadNames(f.pts).map((k) => QUAD_NAME[k]);
	return also.length ? `${cap(first)} (también ${also.join(' y ')})` : cap(first);
}

/** A demo figure's caption, computed from its vertices. */
export function caption(f: Figure, say: Say): string {
	if (say === 'polygon')
		return isPolygon(f)
			? `Polígono${isConvex(f.pts) ? '' : ', con un pico hacia dentro'}`
			: f.open
				? 'No es un polígono: está abierta'
				: 'No es un polígono: tiene un lado curvo';
	const n = sidesOf(f);
	if (say === 'name') return `${cap(nameOfSides(n))}: ${countOf('lados', n)}`;
	if (say === 'parts') return cap(partsOf(n));
	if (say === 'regular') return isRegular(f.pts) ? 'Regular' : 'No es regular';
	if (say === 'triangle') return cap(triangleName(f));
	return quadCaption(f);
}

const RULE_TRI_ANGLES = 'Si tiene un ángulo recto, es rectángulo. Si tiene un ángulo obtuso, es obtusángulo. Si sus tres ángulos son agudos, es acutángulo.';
const RULE_QUADS =
	'Con dos pares de lados paralelos es un paralelogramo: cuadrado, rectángulo, rombo o romboide. El romboide tiene dos pares de lados paralelos, pero no tiene ángulos rectos ni todos los lados iguales. Con un solo par, es un trapecio. Sin ninguno, es un trapezoide.';
const POLYGON = 'Un polígono es una figura plana y cerrada, con todos sus lados rectos.';
const COUNT_WHAT: Record<CountWhat, string> = { lados: 'lado', vertices: 'vértice', angulos: 'ángulo' };

/** The kind (G7) of a figure's biggest inside angle. */
const biggestKind = (f: Figure) => {
	const a = interiorAngles(f.pts);
	return angleKinds(f.pts)[a.indexOf(Math.max(...a))];
};

function hintFor(p: PolygonsProblem, mistake: PolygonsMistake): string {
	const f = p.fig;
	const what = p.type === 'count' ? COUNT_WHAT[p.what] : 'lado';
	switch (mistake) {
		case 'polygons:open':
			return `${POLYGON} Esta figura está abierta: le falta un lado para cerrarse.`;
		case 'polygons:curved':
			return `${POLYGON} Esta figura tiene un lado curvo.`;
		case 'polygons:dent':
			return `${POLYGON} Puede tener un pico hacia dentro. Esta figura es cerrada y todos sus lados son rectos.`;
		case 'polygons:concave-count':
			return `El pico hacia dentro también cuenta. Pon el dedo en un ${what} y cuenta uno a uno, por todo el borde, hasta volver al primero.`;
		case 'polygons:miscount':
			return `Pon el dedo en un ${what} y cuenta uno a uno, por todo el borde, hasta volver al primero.`;
		case 'polygons:regular-sides':
			return `Este polígono ${regularWhy(f)}. Un polígono regular tiene iguales los lados y también los ángulos.`;
		case 'polygons:regular-angles':
			return `Este polígono ${regularWhy(f)}. Un polígono regular tiene iguales los ángulos y también los lados.`;
		case 'polygons:equi-iso':
			return triSidesOf(f.pts) === 'equilatero'
				? 'Sus tres lados son iguales: es equilátero. El isósceles tiene solo dos lados iguales.'
				: 'Solo dos de sus lados son iguales: es isósceles. El equilátero tiene los tres lados iguales.';
		case 'polygons:tri-angles':
			return `Mira su ángulo más grande: es un ${angleName(biggestKind(f))}. ${RULE_TRI_ANGLES}`;
		case 'polygons:not-square':
			return `Un cuadrado tiene los cuatro lados iguales y los cuatro ángulos rectos. ${quadFacts(f)}`;
		case 'polygons:square-also': {
			const name = p.type === 'also' ? p.name : 'rectangulo';
			return name === 'rombo'
				? 'Un rombo tiene los cuatro lados iguales y dos pares de lados paralelos. El cuadrado también los tiene, así que un cuadrado también es un rombo.'
				: 'Un rectángulo tiene los cuatro ángulos rectos. El cuadrado también los tiene, así que un cuadrado también es un rectángulo.';
		}
		case 'polygons:parallel':
			return `${quadFacts(f)} ${RULE_QUADS}`;
		default:
			switch (p.type) {
				case 'polygon':
					return POLYGON;
				case 'name':
				case 'count':
					return `Pon el dedo en un ${what} y cuenta uno a uno, por todo el borde, hasta volver al primero.`;
				case 'regular':
					return `Este polígono ${regularWhy(f)}. Un polígono regular tiene iguales los lados y también los ángulos.`;
				case 'tri-sides':
					return 'Compara sus lados. Equilátero: tres lados iguales. Isósceles: dos lados iguales. Escaleno: ningún lado igual.';
				case 'tri-angles':
					return RULE_TRI_ANGLES;
				default:
					return `${quadFacts(f)} ${RULE_QUADS}`;
			}
	}
}

export function workedPolygons(p: PolygonsProblem): string {
	const f = p.fig;
	const n = sidesOf(f);
	switch (p.type) {
		case 'polygon':
			if (isPolygon(f)) return `Sí, es un polígono: es cerrada y todos sus lados son rectos.`;
			return f.open ? 'No es un polígono: está abierta.' : 'No es un polígono: tiene un lado curvo.';
		case 'name':
			return `Tiene ${countOf('lados', n)}: es un ${nameOfSides(n)}.`;
		case 'count':
			return `Tiene ${partsOf(n)}: un polígono tiene tantos vértices y ángulos como lados.`;
		case 'regular':
			return `${isRegular(f.pts) ? 'Sí' : 'No'} es regular: ${regularWhy(f)}.`;
		case 'tri-sides': {
			const s = triSidesOf(f.pts);
			const why = { equilatero: 'tiene los tres lados iguales', isosceles: 'tiene solo dos lados iguales', escaleno: 'no tiene ningún lado igual' }[s];
			return `Es un triángulo ${TRI_SIDES_NAME[s]}: ${why}.`;
		}
		case 'tri-angles': {
			const a = triAnglesOf(f.pts);
			const why = { rectangulo: 'tiene un ángulo recto', obtusangulo: 'tiene un ángulo obtuso', acutangulo: 'sus tres ángulos son agudos' }[a];
			return `Es un triángulo ${TRI_ANGLES_NAME[a]}: ${why}.`;
		}
		case 'quad':
			return `Es un ${quadCaption(f).toLowerCase()}. ${quadFacts(f)}`;
		case 'also': {
			const yes = answerOf(p) === YES;
			return `${yes ? 'Sí' : 'No'}: es un ${quadCaption(f).toLowerCase()}. ${quadFacts(f)}`;
		}
	}
}

/** Polygons (G8). Answers are 1/0 for yes/no, a side count, or a TRI_SIDES, TRI_ANGLES or QUADS index. No written work. */
export const polygons: Activity<PolygonsProblem, PolygonsDemo, null> = {
	id: 'polygons',
	mistakes: POLYGONS_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectPolygons,
	diagnose: (p, { answer }) => diagnosePolygons(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as PolygonsMistake),
	worked: workedPolygons,
	refuerzo(p) {
		const r = rng(JSON.stringify(p).length);
		switch (p.type) {
			case 'polygon': {
				const base = randomPolygon(r, 5, 'irregular');
				return {
					kind: 'explore',
					text: `${POLYGON} Si está abierta o tiene un lado curvo, no es un polígono.`,
					widget: { type: 'figures', say: 'polygon', figs: [base, { ...base, open: true }, { ...base, curved: 2 }] }
				};
			}
			case 'name':
			case 'count': {
				const concave = !isConvex(p.fig.pts);
				const n = sidesOf(p.fig) === 6 ? 5 : 6;
				const fig = randomPolygon(r, n, concave ? 'concave' : 'irregular');
				return {
					kind: 'explore',
					text: `${concave ? 'Este polígono tiene un pico hacia dentro, y ese pico también cuenta. ' : ''}Un polígono tiene tantos lados como vértices y ángulos. Este tiene ${partsOf(n)}: es un ${nameOfSides(n)}.`,
					widget: { type: 'figures', say: 'parts', marks: true, figs: [fig] }
				};
			}
			case 'regular':
				return {
					kind: 'explore',
					text: 'Un polígono regular tiene todos sus lados iguales y todos sus ángulos iguales. El rombo tiene los lados iguales, pero no los ángulos. El rectángulo tiene los ángulos iguales, pero no los lados.',
					widget: { type: 'figures', say: 'regular', marks: true, figs: [randomQuad(r, 'cuadrado'), randomQuad(r, 'rombo'), randomQuad(r, 'rectangulo')] }
				};
			case 'tri-sides':
				return {
					kind: 'explore',
					text: 'Las rayitas marcan los lados iguales. El equilátero tiene tres lados iguales, el isósceles dos y el escaleno ninguno.',
					widget: {
						type: 'figures',
						say: 'triangle',
						marks: true,
						figs: [randomTriangle(r, 'equilatero', 'acutangulo'), randomTriangle(r, 'isosceles', 'acutangulo'), randomTriangle(r, 'escaleno', 'acutangulo')]
					}
				};
			case 'tri-angles':
				return {
					kind: 'explore',
					text: RULE_TRI_ANGLES,
					widget: {
						type: 'figures',
						say: 'triangle',
						marks: true,
						figs: [randomTriangle(r, 'escaleno', 'rectangulo'), randomTriangle(r, 'isosceles', 'acutangulo'), randomTriangle(r, 'escaleno', 'obtusangulo')]
					}
				};
			default:
				return {
					kind: 'explore',
					text: 'El cuadrado tiene los cuatro ángulos rectos, como el rectángulo, y los cuatro lados iguales, como el rombo. Por eso un cuadrado también es un rectángulo y un rombo.',
					widget: { type: 'figures', say: 'quad', marks: true, figs: [randomQuad(r, 'cuadrado'), randomQuad(r, 'rectangulo'), randomQuad(r, 'rombo')] }
				};
		}
	},
	checkInText: 'Mira bien cada figura y responde.'
};

/** The option labels a problem offers, in order. */
export function optionLabels(p: PolygonsProblem): { label: string; value: number }[] {
	switch (p.type) {
		case 'name':
			return p.options.map((n) => ({ label: cap(nameOfSides(n)), value: n }));
		case 'tri-sides':
			return TRI_SIDES.map((k, i) => ({ label: cap(TRI_SIDES_NAME[k]), value: i }));
		case 'tri-angles':
			return TRI_ANGLES.map((k, i) => ({ label: cap(TRI_ANGLES_NAME[k]), value: i }));
		case 'quad':
			return p.options.map((k) => ({ label: cap(QUAD_NAME[k]), value: QUADS.indexOf(k) }));
		case 'count':
			return offered(p).map((n) => ({ label: String(n), value: n }));
		default:
			return [
				{ label: 'Sí', value: 1 },
				{ label: 'No', value: 0 }
			];
	}
}

/** The question under the picture. */
export function askOf(p: PolygonsProblem): string {
	switch (p.type) {
		case 'polygon':
			return '¿Es un polígono?';
		case 'name':
			return '¿Cómo se llama este polígono?';
		case 'count':
			return { lados: '¿Cuántos lados tiene?', vertices: '¿Cuántos vértices tiene?', angulos: '¿Cuántos ángulos tiene?' }[p.what];
		case 'regular':
			return '¿Es un polígono regular?';
		case 'tri-sides':
			return '¿Cómo es este triángulo según sus lados?';
		case 'tri-angles':
			return '¿Cómo es este triángulo según sus ángulos?';
		case 'quad':
			return '¿Qué cuadrilátero es?';
		case 'also':
			return `¿Es también un ${QUAD_NAME[p.name]}?`;
	}
}
