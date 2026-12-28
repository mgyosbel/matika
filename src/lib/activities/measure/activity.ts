import type { Activity, Step } from '$lib/engine/types';
import {
	answerOf,
	CONTAINERS,
	diagnoseMeasure,
	isCorrectMeasure,
	MEASURE_MISTAKES,
	nameOf,
	rowUnits,
	UNITS,
	WEIGHTS,
	type Ask,
	type Container,
	type LongThing,
	type MeasureMistake,
	type MeasureProblem,
	type Thing,
	type UnitKind,
	type WeighThing
} from '$lib/math/measure';

/** Demo Widgets: sliding two things to a common start, laying units one by one, a balanza settling, vasos poured one by one. */
export type MeasureDemo =
	| { type: 'align'; things: [Thing, Thing]; sizes: [number, number]; starts: [number, number] }
	| { type: 'lay'; thing: LongThing; unit: UnitKind; size: number }
	| { type: 'balance'; things: [WeighThing, WeighThing] }
	| { type: 'pour'; thing: Container; glasses: number };

export type MeasureStep = Step<MeasureProblem, MeasureDemo>;

/** The two children in a which-right problem. */
export const CHILDREN = ['Lucía', 'Hugo'] as const;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
type Named = { one: string; feminine: boolean };
/** "el lápiz", "la cinta". */
export const the = (n: Named) => `${n.feminine ? 'la' : 'el'} ${n.one}`;
const adj = (stem: string, n: Named) => stem + (n.feminine ? 'a' : 'o');

const WORDS = {
	length: { more: 'larg', less: 'cort', far: 'llega más lejos', near: 'se queda más cerca', start: 'empiezan en la misma raya' },
	height: { more: 'alt', less: 'baj', far: 'llega más arriba', near: 'se queda más abajo', start: 'están en el mismo suelo' }
} as const;

const units = (u: UnitKind, n: number) => `${n} ${n === 1 ? UNITS[u].one : UNITS[u].many}`;
const vasos = (n: number) => (n === 1 ? '1 vaso' : `${n} vasos`);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1).join(', ');

/** The question the Learner answers, shown and read aloud. */
export function question(p: MeasureProblem): string {
	switch (p.type) {
		case 'compare':
			return `¿Qué es más ${WORDS[p.dim][p.ask]}o?`;
		case 'order':
			if (p.ask === 'middle') return 'Si los ordenas del más corto al más largo, ¿qué queda en medio?';
			return `¿Qué es lo más ${p.ask === 'more' ? 'largo' : 'corto'}?`;
		case 'count':
			return `¿Cuántos ${UNITS[p.unit].many} mide ${the(nameOf(p.thing))}?`;
		case 'which-right':
			return '¿Quién ha medido bien?';
		case 'unit-size':
			return `¿Con qué hacen falta ${p.ask === 'more' ? 'más' : 'menos'} para medir ${the(nameOf(p.thing))}?`;
		case 'weigh':
			return `¿Qué pesa ${p.ask === 'more' ? 'más' : 'menos'}?`;
		case 'capacity':
			return `¿En qué cabe ${p.ask === 'more' ? 'más' : 'menos'} agua?`;
		case 'capacity-count':
			return `¿Cuántos vasos de agua caben en ${the(CONTAINERS[p.thing])}?`;
	}
}

/** The labels of a multiple-choice problem, by answer index; null when the answer is a number. */
export function options(p: MeasureProblem): string[] | null {
	switch (p.type) {
		case 'compare':
		case 'order':
			return p.things.map((t) => cap(the(nameOf(t))));
		case 'which-right':
			return [...CHILDREN];
		case 'unit-size':
			return p.units.map((u) => cap(UNITS[u].many));
		case 'weigh':
			return p.things.map((t) => cap(the(WEIGHTS[t])));
		case 'capacity':
			return p.things.map((t) => cap(the(CONTAINERS[t])));
		default:
			return null;
	}
}

const moreLess = (ask: Ask) => (ask === 'more' ? 'más' : 'menos');

function hintFor(p: MeasureProblem, mistake: MeasureMistake): string {
	switch (mistake) {
		case 'measure:more-less-swapped':
			if (p.type === 'compare') {
				const w = WORDS[p.dim];
				const picked = nameOf(p.things[1 - answerOf(p)]);
				const other = p.ask === 'more' ? 'less' : 'more';
				return `${cap(the(picked))} es más ${adj(w[other], picked)}. Te preguntan qué es más ${w[p.ask]}o. Como ${w.start}, es más ${w[p.ask]}o el que ${p.ask === 'more' ? w.far : w.near}.`;
			}
			if (p.type === 'order' && p.ask !== 'middle')
				return `Eso es lo más ${p.ask === 'more' ? 'corto' : 'largo'}. Te preguntan qué es lo más ${p.ask === 'more' ? 'largo' : 'corto'}: empiezan en la misma raya, así que mira cuál ${p.ask === 'more' ? 'llega más lejos' : 'se queda más cerca'}.`;
			if (p.type === 'weigh') return `Mira la balanza: el lado que baja pesa más y el que sube pesa menos. Te preguntan qué pesa ${moreLess(p.ask)}.`;
			if (p.type === 'capacity') return `Te preguntan en qué cabe ${moreLess(p.ask)} agua. Cuenta los vasos de cada uno: cabe más en el que llena más vasos.`;
			break;
		case 'measure:not-aligned':
			return 'No empiezan en el mismo sitio, así que no basta con mirar dónde acaban. Cuenta los cuadritos que mide cada uno.';
		case 'measure:off-by-one':
			if (p.type === 'capacity-count') return 'Casi. Señala cada vaso con el dedo y cuenta sin saltarte ninguno.';
			if (p.type === 'count') return `Casi. Señala cada ${UNITS[p.unit].one} con el dedo, uno a uno, y cuenta sin saltarte ninguno.`;
			break;
		case 'measure:gaps-overlaps':
			if (p.type === 'which-right') {
				const u = UNITS[p.unit].many;
				const who = CHILDREN[1 - p.right];
				const did = p.wrong === 'gaps' ? `deja huecos entre los ${u}, así que le salen menos` : `monta unos ${u} encima de otros, así que le salen más`;
				return `${who} ${did}. Para medir bien, los ${u} van uno detrás de otro, sin huecos y sin montarse.`;
			}
			break;
		case 'measure:bigger-unit-more':
			return 'Cada clip ocupa lo mismo que 2 cubitos. Cuanto más pequeña es la unidad, más veces cabe: hacen falta más cubitos que clips.';
		case 'measure:bigger-heavier':
			return 'Ser más grande no es pesar más. Mira la balanza: el lado que baja es el que pesa más.';
		case 'measure:taller-more':
			return 'Ser más alto no quiere decir que quepa más. Cuenta los vasos que llena cada uno: cabe más en el que llena más vasos.';
	}
	switch (p.type) {
		case 'compare':
			return p.starts[0] === p.starts[1]
				? `Como ${WORDS[p.dim].start}, mira cuál ${WORDS[p.dim].far}.`
				: 'No empiezan en el mismo sitio. Cuenta los cuadritos que mide cada uno.';
		case 'order':
			return p.ask === 'middle'
				? 'Busca primero lo más corto y lo más largo. Lo que queda es lo de en medio.'
				: 'Empiezan en la misma raya: mira dónde acaba cada uno.';
		case 'count':
			return `Señala cada ${UNITS[p.unit].one} con el dedo y cuenta.`;
		case 'which-right':
			return `Para medir bien, los ${UNITS[p.unit].many} van uno detrás de otro, sin huecos y sin montarse.`;
		case 'unit-size':
			return 'Cada clip ocupa lo mismo que 2 cubitos. Cuanto más pequeña es la unidad, más hacen falta.';
		case 'weigh':
			return 'El lado de la balanza que baja es el que pesa más.';
		case 'capacity':
			return 'Cuenta los vasos que llena cada uno: cabe más en el que llena más vasos.';
		case 'capacity-count':
			return 'Señala cada vaso con el dedo y cuenta.';
	}
}

export function workedMeasure(p: MeasureProblem): string {
	const c = answerOf(p);
	switch (p.type) {
		case 'compare': {
			const w = WORDS[p.dim];
			const [win, lose] = [nameOf(p.things[c]), nameOf(p.things[1 - c])];
			const other = p.ask === 'more' ? 'less' : 'more';
			if (p.starts[0] !== p.starts[1]) {
				const [a, b] = [nameOf(p.things[0]), nameOf(p.things[1])];
				return `${cap(the(a))} mide ${p.sizes[0]} cuadritos y ${the(b)} ${p.sizes[1]}. No empiezan en el mismo sitio: hay que contar. ${cap(the(win))} es más ${adj(w[p.ask], win)} y ${the(lose)} es más ${adj(w[other], lose)}.`;
			}
			return `${cap(w.start)}. ${cap(the(win))} ${p.ask === 'more' ? w.far : w.near}: es más ${adj(w[p.ask], win)}. ${cap(the(lose))} es más ${adj(w[other], lose)}.`;
		}
		case 'order': {
			const idx = [0, 1, 2].sort((a, b) => p.sizes[a] - p.sizes[b]);
			const [s, m, l] = idx.map((i) => the(nameOf(p.things[i])));
			const end = p.ask === 'middle' ? `En medio queda ${m}.` : p.ask === 'more' ? `Lo más largo es ${l}.` : `Lo más corto es ${s}.`;
			return `Del más corto al más largo: ${s}, ${m} y ${l}. ${end}`;
		}
		case 'count':
			return `Contamos los ${UNITS[p.unit].many}, uno a uno: ${upTo(p.size)}. ${cap(the(nameOf(p.thing)))} mide ${units(p.unit, p.size)}.`;
		case 'which-right': {
			const wrong = CHILDREN[1 - p.right];
			const how = p.wrong === 'gaps' ? 'deja huecos' : 'monta unos encima de otros';
			return `${CHILDREN[p.right]} pone los ${UNITS[p.unit].many} uno detrás de otro, sin huecos: ${the(nameOf(p.thing))} mide ${units(p.unit, p.size)}. ${wrong} ${how} y cuenta ${units(p.unit, rowUnits(p, 1 - p.right))}. Ha medido bien ${CHILDREN[p.right]}.`;
		}
		case 'unit-size':
			return `${cap(the(nameOf(p.thing)))} mide ${units('cubito', p.cubitos)} o ${units('clip', p.cubitos / 2)}. Cada clip es como 2 cubitos: hacen falta más cubitos y menos clips.`;
		case 'weigh': {
			const heavy = WEIGHTS[p.things[WEIGHTS[p.things[0]].weight > WEIGHTS[p.things[1]].weight ? 0 : 1]];
			const light = WEIGHTS[p.things.find((t) => WEIGHTS[t] !== heavy)!];
			return `La balanza baja del lado de ${the(heavy)}: ${the(heavy)} pesa más y ${the(light)} pesa menos.`;
		}
		case 'capacity': {
			const [a, b] = p.things.map((t) => CONTAINERS[t]);
			const more = p.glasses[0] > p.glasses[1] ? 0 : 1;
			const [m, l] = [p.things[more], p.things[1 - more]].map((t) => CONTAINERS[t]);
			return `${cap(the(a))} llena ${vasos(p.glasses[0])} y ${the(b)} ${vasos(p.glasses[1])}. En ${the(m)} cabe más agua; en ${the(l)} cabe menos.`;
		}
		case 'capacity-count':
			return `Contamos los vasos: ${upTo(p.glasses)}. En ${the(CONTAINERS[p.thing])} caben ${vasos(p.glasses)} de agua.`;
	}
}

function refuerzo(p: MeasureProblem): MeasureStep | null {
	switch (p.type) {
		case 'compare':
			if (p.dim !== 'length') return null;
			return {
				kind: 'explore',
				text: 'Toca «Alinear» y mira cómo los dos empiezan en la misma raya. Así se ve cuál es más largo.',
				widget: { type: 'align', things: p.things, sizes: p.sizes, starts: p.starts[0] === p.starts[1] ? [0, 3] : p.starts }
			};
		case 'count':
		case 'which-right':
			return {
				kind: 'explore',
				text: `Toca «Otro» y pon los ${UNITS[p.unit].many} uno detrás de otro, sin huecos.`,
				widget: { type: 'lay', thing: p.thing, unit: p.unit, size: p.size }
			};
		case 'weigh':
			return { kind: 'explore', text: 'Toca «Pesar» y mira la balanza: el lado que baja es el que pesa más.', widget: { type: 'balance', things: p.things } };
		case 'capacity':
		case 'capacity-count': {
			const thing = p.type === 'capacity' ? p.things[0] : p.thing;
			const glasses = p.type === 'capacity' ? p.glasses[0] : p.glasses;
			return { kind: 'explore', text: 'Toca «Otro vaso» hasta vaciarlo. Cuenta los vasos que llena.', widget: { type: 'pour', thing, glasses } };
		}
		default:
			return null;
	}
}

/**
 * Measuring and comparing (M1): longer and shorter, non-standard units, heavier and lighter, holds more.
 * Answers are counts or option indexes. No written work.
 */
export const measure: Activity<MeasureProblem, MeasureDemo, null> = {
	id: 'measure',
	mistakes: MEASURE_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectMeasure,
	diagnose: (p, { answer }) => diagnoseMeasure(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as MeasureMistake),
	worked: workedMeasure,
	demoNeedsDone: () => true,
	refuerzo,
	checkInText: 'Mira bien y responde.'
};
