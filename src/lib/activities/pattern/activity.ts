import type { Activity, Step } from '$lib/engine/types';
import {
	answerOf,
	askedTile,
	diagnosePattern,
	isCorrectPattern,
	PATTERN_MISTAKES,
	type Colour,
	type PatternMistake,
	type PatternProblem,
	type Tile
} from '$lib/math/patterns';
import { SHAPE_INFO, SHAPE_NAME } from '$lib/math/shapes';

/** Demo Widgets: a series that grows one tile, or one jump, at each tap. */
export type PatternDemo = { type: 'grow-shapes'; core: Tile[]; total: number } | { type: 'grow-numbers'; start: number; step: number; total: number };

export type PatternStep = Step<PatternProblem, PatternDemo>;

const COLOUR_PLURAL: Record<Colour, string> = { rojo: 'rojos', azul: 'azules', amarillo: 'amarillos', verde: 'verdes' };

/** "círculo rojo"; every shape used is masculine. */
export const tileName = (t: Tile) => `${SHAPE_NAME[t.shape]} ${t.colour}`;
/** "un círculo rojo". */
export const aTile = (t: Tile) => `un ${tileName(t)}`;
/** "círculos rojos". */
export const tilesName = (t: Tile) => `${SHAPE_INFO[t.shape].plural} ${COLOUR_PLURAL[t.colour]}`;
/** "1 círculo rojo", "2 círculos rojos". */
export const tilesCount = (n: number, t: Tile) => (n === 1 ? `1 ${tileName(t)}` : `${n} ${tilesName(t)}`);

/** "+2", "−1". */
export const signed = (step: number) => `${step > 0 ? '+' : '−'}${Math.abs(step)}`;

const ORDINAL = ['', 'primero', 'segundo', 'tercero', 'cuarto', 'quinto'];

/** "sube de 2 en 2", "baja de 1 en 1". */
const goes = (step: number) => `${step > 0 ? 'sube' : 'baja'} de ${Math.abs(step)} en ${Math.abs(step)}`;
const op = (step: number) => (step > 0 ? '+' : '−');
const term = (p: { start: number; step: number }, i: number) => p.start + p.step * i;

function hintFor(p: PatternProblem, mistake: PatternMistake): string {
	switch (mistake) {
		case 'pattern:repeat-last':
			if (p.type === 'shape-next') return 'No siempre se repite la última figura. Busca el trozo que se repite entero y dilo en voz alta desde el principio.';
			if (p.type === 'shape-missing') return 'No siempre se repite la figura de al lado. Busca el trozo que se repite entero y mira qué toca en el hueco.';
			return 'En esta serie los números no se repiten: cada vez cambian lo mismo. ¿De cuánto en cuánto va?';
		case 'pattern:wrong-period':
			return 'Esa figura está en la serie, pero no toca ahí. ¿Cuántas figuras tiene el trozo que se repite? Cuéntalas.';
		case 'pattern:wrong-direction':
			return p.type === 'rule'
				? '¿Los números se hacen más grandes o más pequeños? Si suben, es +; si bajan, es −.'
				: 'Mira si los números van subiendo o bajando, y sigue igual.';
		case 'pattern:off-by-step':
			if (p.type === 'number-missing') return 'Casi. El hueco está a un solo salto de los números de al lado.';
			if (p.type === 'number-next' && p.ahead > 1) return `Casi. Desde el último número tienes que dar ${p.ahead} saltos. Cuéntalos con los dedos.`;
			return 'Casi. Da un solo salto desde el último número.';
		case 'pattern:wrong-step':
			return 'Mira cuánto cambia de un número al siguiente. Cuenta desde uno hasta el otro.';
		default:
			if (p.type === 'shape-next' || p.type === 'shape-missing') return 'Busca el trozo que se repite entero y dilo en voz alta desde el principio.';
			if (p.type === 'shape-count')
				return `Dibuja las ${p.length} figuras repitiendo el trozo y luego cuenta solo los ${tilesName(p.target)}.`;
			return '¿De cuánto en cuánto va la serie? Mira cuánto cambia de un número al siguiente.';
	}
}

export function workedPattern(p: PatternProblem): string {
	const c = answerOf(p);
	switch (p.type) {
		case 'shape-next':
		case 'shape-missing': {
			const where = p.type === 'shape-next' ? 'lo siguiente es' : 'en el hueco va';
			return `El trozo que se repite es: ${p.core.map(tileName).join(', ')}. Siguiendo el trozo, ${where} ${aTile(askedTile(p))}.`;
		}
		case 'shape-count': {
			const reps = p.length / p.core.length;
			const k = p.core.filter((t) => t.shape === p.target.shape && t.colour === p.target.colour).length;
			return `Las ${p.length} figuras son el trozo ${p.core.map(tileName).join(', ')}, repetido ${reps} veces. En cada trozo hay ${tilesCount(k, p.target)}: ${Array(reps).fill(k).join(' + ')} = ${c}.`;
		}
		case 'number-next': {
			const last = term(p, p.length - 1);
			const n = Math.abs(p.step);
			if (p.ahead === 1) return `La serie ${goes(p.step)}: ${last} ${op(p.step)} ${n} = ${c}.`;
			const more = Array.from({ length: p.ahead }, (_, i) => term(p, p.length + i));
			return `La serie ${goes(p.step)}. Seguimos después del ${last}: ${more.join(', ')}. El ${ORDINAL[p.ahead]} es el ${c}.`;
		}
		case 'number-missing': {
			const n = Math.abs(p.step);
			if (p.hole > 0) {
				const prev = term(p, p.hole - 1);
				return `La serie ${goes(p.step)}. Antes del hueco está el ${prev}, y ${prev} ${op(p.step)} ${n} = ${c}.`;
			}
			const next = term(p, 1);
			return `La serie ${goes(p.step)}. Después del hueco está el ${next}, y ${next} ${op(-p.step)} ${n} = ${c}.`;
		}
		case 'rule':
			return `Del ${p.start} al ${term(p, 1)} ${p.step > 0 ? 'sube' : 'baja'} ${Math.abs(p.step)}, y así cada vez: la serie ${goes(p.step)}. Es ${signed(p.step)}.`;
	}
}

/** Repeating series and number series (P1). Answers are option indexes, numbers or signed steps. No written work. */
export const pattern: Activity<PatternProblem, PatternDemo, null> = {
	id: 'pattern',
	mistakes: PATTERN_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectPattern,
	diagnose: (p, { answer }) => diagnosePattern(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as PatternMistake),
	worked: workedPattern,
	refuerzo(p) {
		if (p.type === 'shape-next' || p.type === 'shape-missing' || p.type === 'shape-count')
			return {
				kind: 'explore',
				text: 'Toca «Otra figura» para alargar la serie. Di en voz alta el trozo que se repite.',
				widget: { type: 'grow-shapes', core: p.core, total: 3 * p.core.length }
			};
		return {
			kind: 'explore',
			text: `Toca «Otro salto» y mira cómo la serie ${goes(p.step)}.`,
			widget: { type: 'grow-numbers', start: p.start, step: p.step, total: p.type === 'number-next' ? p.length + p.ahead : p.length }
		};
	},
	checkInText: 'Mira bien la serie y responde.'
};
