import type { Activity, Step } from '$lib/engine/types';
import {
	AREA_MISTAKES,
	areaOf,
	areaText,
	classifyCells,
	diagnoseArea,
	isAxisAligned,
	isCorrectArea,
	lengthText,
	numericArea,
	offered,
	perimeterOf,
	rect,
	rightTri,
	sayArea,
	sayUnit,
	wordOf,
	type AreaMistake,
	type AreaProblem,
	type AreaStory,
	type AreaUnit,
	type Pt
} from '$lib/math/area';

/**
 * One panel in a Demo or Refuerzo picture:
 * - `area`: shades the squares inside (with diagonal hatching + ½ on half squares)
 * - `perimeter`: outlines only the border with unit dots (contrasting with area)
 * - `rect`: labelled rectangle with base and height (optional small grid overlay)
 * - `square`: labelled square with one side and equal-side dashes
 * - `triangle`: triangle inside its dashed enclosing rectangle with perpendicular height
 */
export type AreaPanel =
	| { kind: 'area'; pts: Pt[]; unit: AreaUnit }
	| { kind: 'perimeter'; pts: Pt[]; unit: AreaUnit }
	| { kind: 'rect'; base: number; height: number; unit: AreaUnit; showGrid?: boolean }
	| { kind: 'square'; side: number; unit: AreaUnit; showGrid?: boolean }
	| { kind: 'triangle'; base: number; height: number; unit: AreaUnit; style: 'right' | 'iso' };

export type AreaDemo = { panels: AreaPanel[] };
export type AreaStep = Step<AreaProblem, AreaDemo>;

export const PERIM_CONTRAST = 'El perímetro mide solo el borde de fuera; el área mide toda la superficie de dentro.';
export const HALF_RULE = 'Dos medios cuadritos juntos forman 1 cuadrito entero.';

export const STORY_COPY: Record<AreaStory, { noun: string; what: string; ask: string; done: string }> = {
	cesped: {
		noun: 'jardín rectangular',
		what: 'Cubrimos de césped un jardín.',
		ask: '¿Cuánto césped hace falta?',
		done: 'El césped cubre toda la superficie del jardín'
	},
	alfombra: {
		noun: 'habitación rectangular',
		what: 'Cubrimos una habitación con una alfombra.',
		ask: '¿Cuánto mide la alfombra?',
		done: 'La alfombra cubre toda la superficie de la habitación'
	},
	cartulina: {
		noun: 'cartulina rectangular',
		what: 'Pintamos una cartulina entera.',
		ask: '¿Cuánto mide la superficie?',
		done: 'La pintura cubre toda la superficie de la cartulina'
	},
	pegatina: {
		noun: 'tarjeta rectangular',
		what: 'Llenamos una tarjeta con pegatinas.',
		ask: '¿Cuánta superficie cubre?',
		done: 'Las pegatinas cubren toda la superficie de la tarjeta'
	}
};

/** «1 cuadrito», «6 cuadritos». */
export const cuadritos = (n: number) => `${n}\u00a0${n === 1 ? 'cuadrito' : 'cuadritos'}`;
/** «1 medio cuadrito», «4 medios cuadritos». */
export const mediosCuadritos = (n: number) => `${n}\u00a0${n === 1 ? 'medio cuadrito' : 'medios cuadritos'}`;

/** Short spoken question (no raw superscripts so TTS reads it naturally). */
export function askOf(p: AreaProblem): string {
	switch (p.type) {
		case 'grid': {
			const { half } = classifyCells(p.pts);
			const extra = half.length > 0 ? '; 2 medios forman 1' : '';
			return `Cada cuadrito es 1 ${sayUnit(p.unit, true)}${extra}. ¿Cuánto mide el área?`;
		}
		case 'rectangle':
			return `Un rectángulo tiene ${lengthText(p.base, p.unit)} de base y ${lengthText(p.height, p.unit)} de altura. ¿Cuánto mide el área en ${sayUnit(p.unit)}?`;
		case 'square':
			return `Es un cuadrado: sus 4 lados miden ${lengthText(p.side, p.unit)}. ¿Cuánto mide el área en ${sayUnit(p.unit)}?`;
		case 'triangle':
			return `Un triángulo tiene ${lengthText(p.base, p.unit)} de base y ${lengthText(p.height, p.unit)} de altura. ¿Cuánto mide el área en ${sayUnit(p.unit)}?`;
		case 'word':
			return `${STORY_COPY[p.story].what} Lados: ${lengthText(p.base, p.unit)} y ${lengthText(p.height, p.unit)}. ${STORY_COPY[p.story].ask}`;
	}
}

/** Short visual prompt for the compact Check-in view (may use superscript cm² / m²). */
export function visualAskOf(p: AreaProblem): string {
	switch (p.type) {
		case 'grid': {
			const { half } = classifyCells(p.pts);
			const extra = half.length > 0 ? ' (2 medios = 1)' : '';
			return `¿Cuál es el área? Cada cuadrito es 1\u00a0${p.unit}²${extra}.`;
		}
		case 'rectangle':
			return `Rectángulo: ¿área en ${p.unit}²?`;
		case 'square':
			return `Cuadrado: ¿área en ${p.unit}²?`;
		case 'triangle':
			return `Triángulo: ¿área en ${p.unit}²?`;
		case 'word':
			return `${STORY_COPY[p.story].what} ${STORY_COPY[p.story].ask}`;
	}
}

/** Accessible spoken version of visualAskOf (never contains raw superscript ²). */
export function visualAskAria(p: AreaProblem): string {
	switch (p.type) {
		case 'grid': {
			const { half } = classifyCells(p.pts);
			const extra = half.length > 0 ? ' (dos medios forman 1)' : '';
			return `¿Cuál es el área? Cada cuadrito es 1 ${sayUnit(p.unit, true)}${extra}.`;
		}
		case 'rectangle':
			return `Rectángulo: ¿área en ${sayUnit(p.unit)}?`;
		case 'square':
			return `Cuadrado: ¿área en ${sayUnit(p.unit)}?`;
		case 'triangle':
			return `Triángulo: ¿área en ${sayUnit(p.unit)}?`;
		case 'word':
			return `${STORY_COPY[p.story].what} ${STORY_COPY[p.story].ask}`;
	}
}

/** The 4 option labels for a word problem (visual superscript cm² / m² + spoken aria-label). */
export function optionLabels(p: AreaProblem): { label: string; aria: string; value: number }[] {
	return offered(p).map((v) => {
		const w = wordOf(v);
		return {
			label: areaText(w.n, w.unit),
			aria: sayArea(w.n, w.unit),
			value: v
		};
	});
}

/** Caption beneath a Demo or Refuerzo panel (visual superscript cm² / m² allowed). */
export function panelCaption(panel: AreaPanel): string {
	switch (panel.kind) {
		case 'area': {
			const { full, half } = classifyCells(panel.pts);
			const total = areaOf(panel.pts);
			if (half.length > 0) {
				return `Área: ${full.length} + ${half.length / 2} = ${areaText(total, panel.unit)} (${half.length} medios)`;
			}
			return `Área: ${cuadritos(total)} = ${areaText(total, panel.unit)}`;
		}
		case 'perimeter':
			return `Perímetro: solo el borde (${lengthText(perimeterOf(panel.pts), panel.unit)})`;
		case 'rect':
			return `Área: ${panel.base} × ${panel.height} = ${areaText(panel.base * panel.height, panel.unit)}`;
		case 'square':
			return `Área: ${panel.side} × ${panel.side} = ${areaText(panel.side * panel.side, panel.unit)}`;
		case 'triangle':
			return `Área: (${panel.base} × ${panel.height}) : 2 = ${areaText((panel.base * panel.height) / 2, panel.unit)}`;
	}
}

/** Accessible label for a Demo/Refuerzo panel caption (no raw superscript). */
export function panelAria(panel: AreaPanel): string {
	switch (panel.kind) {
		case 'area': {
			const { full, half } = classifyCells(panel.pts);
			const total = areaOf(panel.pts);
			if (half.length > 0) {
				const enteros = full.length === 1 ? '1 entero' : `${full.length} enteros`;
				return `Área: ${enteros} y ${half.length} medios, en total ${sayArea(total, panel.unit)}.`;
			}
			return `Área: ${sayArea(total, panel.unit)}.`;
		}
		case 'perimeter':
			return `Perímetro: solo el borde, ${lengthText(perimeterOf(panel.pts), panel.unit)}.`;
		case 'rect':
			return `Área del rectángulo: ${panel.base} por ${panel.height} igual a ${sayArea(panel.base * panel.height, panel.unit)}.`;
		case 'square':
			return `Área del cuadrado: ${panel.side} por ${panel.side} igual a ${sayArea(panel.side * panel.side, panel.unit)}.`;
		case 'triangle':
			return `Área del triángulo: ${panel.base} por ${panel.height} entre 2 igual a ${sayArea((panel.base * panel.height) / 2, panel.unit)}.`;
	}
}

/** Hints are true at every Support level, valid in both directions (high/low), and free of raw superscripts. */
export function hintFor(p: AreaProblem, mistake: AreaMistake): string {
	switch (mistake) {
		case 'area:wrong-unit':
			return p.type === 'word'
				? `El número es correcto, pero revisa la unidad: un jardín o una habitación se miden en metros cuadrados; una tarjeta o cartulina, en centímetros cuadrados.`
				: `El número es correcto, pero revisa en qué unidad se mide el área.`;
		case 'area:used-perimeter':
			if (p.type === 'triangle') {
				return `Has calculado el perímetro del rectángulo que envuelve al triángulo. Para el área del triángulo, multiplica la base por la altura y divide entre 2.`;
			}
			return `Has calculado el perímetro, que es solo el borde de fuera. El área mide toda la superficie de dentro.`;
		case 'area:added-sides':
			if (p.type === 'square') return `Has sumado dos lados. Para el área de un cuadrado se multiplica lado por lado.`;
			if (p.type === 'triangle') return `Has sumado la base y la altura. Para el área de un triángulo, multiplica la base por la altura y divide entre 2.`;
			return `Has sumado la base y la altura. Para el área de un rectángulo se multiplica base por altura, no se suma.`;
		case 'area:forgot-half':
			return `Casi: esa es el área del rectángulo entero que envuelve al triángulo. Un triángulo ocupa justo la mitad: después de multiplicar base por altura, divide entre 2.`;
		case 'area:counted-half-as-full':
			return `Has contado cada medio cuadrito como si fuera entero. ${HALF_RULE}`;
		case 'area:off-by-one':
			return p.type === 'grid'
				? `Te has quedado muy cerca: solo te ha faltado o te ha sobrado 1 cuadrito. Cuenta de nuevo despacio, fila por fila.`
				: `Te has quedado muy cerca: tu respuesta está a solo 1 de la correcta. Repasa la cuenta despacio.`;
		default:
			switch (p.type) {
				case 'grid': {
					const { half } = classifyCells(p.pts);
					return half.length > 0
						? `Cuenta primero los cuadritos enteros de dentro y luego junta cada pareja de medios cuadritos. ${HALF_RULE}`
						: `Cuenta todos los cuadritos que caben dentro de la figura, fila por fila. ${PERIM_CONTRAST}`;
				}
				case 'rectangle':
					return `Para calcular el área de un rectángulo, multiplica la base por la altura.`;
				case 'square':
					return `Un cuadrado tiene los 4 lados iguales. Multiplica el lado por sí mismo: lado por lado.`;
				case 'triangle':
					return `Un triángulo es la mitad de su rectángulo: multiplica la base por la altura y divide entre 2.`;
				case 'word':
					return `El problema pregunta por la superficie de dentro, así que calcula el área multiplicando sus dos lados y elige la unidad adecuada.`;
			}
	}
}

/** Step-by-step worked explanation using Spain's `:` notation and spoken units (no raw superscripts). */
export function workedArea(p: AreaProblem): string {
	const a = numericArea(p);
	switch (p.type) {
		case 'grid': {
			const { full, half } = classifyCells(p.pts);
			if (half.length > 0) {
				const enteros = full.length === 1 ? '1\u00a0cuadrito entero' : `${full.length}\u00a0cuadritos enteros`;
				return `Hay ${enteros} y ${mediosCuadritos(half.length)}. Como dos medios cuadritos forman 1 entero, los medios suman ${cuadritos(half.length / 2)}. En total: ${full.length} + ${half.length / 2} = ${sayArea(a, p.unit)}.`;
			}
			return `Contamos los cuadritos que hay dentro, uno a uno: son ${a}. El área mide ${sayArea(a, p.unit)}.`;
		}
		case 'rectangle':
			return `Multiplicamos la base por la altura: ${p.base} × ${p.height} = ${a}. El área mide ${sayArea(a, p.unit)}.`;
		case 'square':
			return `En un cuadrado todos los lados miden ${lengthText(p.side, p.unit)}. Multiplicamos lado por lado: ${p.side} × ${p.side} = ${a}. El área mide ${sayArea(a, p.unit)}.`;
		case 'triangle':
			return `El triángulo es la mitad del rectángulo de ${p.base} × ${p.height} = ${p.base * p.height}. Dividimos entre 2: (${p.base} × ${p.height}) : 2 = ${p.base * p.height} : 2 = ${a}. El área mide ${sayArea(a, p.unit)}.`;
		case 'word':
			return `${STORY_COPY[p.story].done}, así que calculamos el área: ${p.base} × ${p.height} = ${a}. Hacen falta ${sayArea(a, p.unit)}.`;
	}
}

/** Área (G11): square grids (full & half squares), rectangle, square, triangle, and perimeter-vs-area stories. */
export const areaActivity: Activity<AreaProblem, AreaDemo, null> = {
	id: 'area',
	mistakes: AREA_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectArea,
	diagnose: (p, { answer }) => diagnoseArea(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as AreaMistake),
	worked: workedArea,
	refuerzo(p): AreaStep {
		switch (p.type) {
			case 'grid': {
				const { half } = classifyCells(p.pts);
				if (half.length > 0) {
					return {
						kind: 'explore',
						text: `${HALF_RULE} Mira cómo los cuadritos enteros y las mitades suman el área.`,
						widget: {
							panels: [
								{ kind: 'area', pts: rightTri(4, 4), unit: p.unit },
								{ kind: 'area', pts: p.pts, unit: p.unit }
							]
						}
					};
				}
				return {
					kind: 'explore',
					text: `${PERIM_CONTRAST} Cuenta los cuadritos de dentro, no los lados del borde.`,
					widget: {
						panels: isAxisAligned(p.pts)
							? [
									{ kind: 'area', pts: p.pts, unit: p.unit },
									{ kind: 'perimeter', pts: p.pts, unit: p.unit }
								]
							: [{ kind: 'area', pts: p.pts, unit: p.unit }]
					}
				};
			}
			case 'rectangle':
				return {
					kind: 'explore',
					text: 'En un rectángulo hay tantas filas de cuadritos como indica la altura, con tantos cuadritos por fila como indica la base. Multiplica base por altura.',
					widget: {
						panels: [
							{ kind: 'rect', base: 4, height: 3, unit: p.unit, showGrid: true },
							{ kind: 'rect', base: p.base, height: p.height, unit: p.unit, showGrid: p.base <= 8 && p.height <= 6 }
						]
					}
				};
			case 'square':
				return {
					kind: 'explore',
					text: 'Un cuadrado tiene la misma base y altura. Multiplica el lado por sí mismo.',
					widget: {
						panels: [
							{ kind: 'square', side: 3, unit: p.unit, showGrid: true },
							{ kind: 'square', side: p.side, unit: p.unit, showGrid: p.side <= 6 }
						]
					}
				};
			case 'triangle':
				return {
					kind: 'explore',
					text: 'Dibuja el rectángulo que envuelve al triángulo: el triángulo ocupa justo la mitad. Multiplica base por altura y divide entre 2.',
					widget: {
						panels: [
							{ kind: 'rect', base: p.base, height: p.height, unit: p.unit },
							{ kind: 'triangle', base: p.base, height: p.height, unit: p.unit, style: p.style }
						]
					}
				};
			case 'word':
				return {
					kind: 'explore',
					text: `${PERIM_CONTRAST} Aquí queremos cubrir toda la superficie interior, así que multiplicamos los lados.`,
					widget: {
						panels: [
							{ kind: 'area', pts: rect(4, 3), unit: p.unit },
							{ kind: 'perimeter', pts: rect(4, 3), unit: p.unit }
						]
					}
				};
		}
	},
	checkInText: 'Calcula el área de cada figura. El perímetro es el borde; el área es la superficie de dentro.'
};
