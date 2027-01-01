import type { Activity, Step } from '$lib/engine/types';
import {
	answerOfMass,
	diagnoseMass,
	DIALS,
	g,
	gramos,
	isCorrectMass,
	JUG,
	kg,
	l,
	CHECKED,
	kilos,
	litros,
	MASS_MISTAKES,
	MASS_THINGS,
	nameOf,
	natural,
	heavierIndex,
	type Dial,
	type MassMistake,
	type MassProblem,
	type MassThing,
	type ScaleThing
} from '$lib/math/mass';

/** Demo Widgets: weighing two things on a balanza, a scale's needle going round mark by mark, a jug filled a cuarto at a time. */
export type MassDemo =
	| { type: 'balance'; things: [MassThing, MassThing] }
	| { type: 'scale'; dial: Dial; thing: ScaleThing; value: number }
	| { type: 'jug'; quarters: number }
	| { type: 'bucket'; litres: number };

export type MassStep = Step<MassProblem, MassDemo>;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export const the = (t: ScaleThing) => `${nameOf(t).feminine ? 'la' : 'el'} ${nameOf(t).one}`;
/** "3 kg" or "300 g", by dial. */
export const onDial = (dial: Dial, v: number) => (dial === 'g' ? g(v) : kg(v));
const JUG_WORDS = ['la primera raya', 'la segunda raya', 'la tercera raya', 'la cuarta raya'];

export function question(p: MassProblem): string {
	switch (p.type) {
		case 'heavier':
			return `¿Qué pesa ${p.ask === 'heavy' ? 'más' : 'menos'}?`;
		case 'scale':
			return `¿Cuántos ${p.dial === 'g' ? 'gramos' : 'kilos'} pesa ${the(p.thing)}?`;
		case 'convert':
			switch (p.what) {
				case 'kg-g':
					return `¿Cuántos gramos son ${kilos(p.n)}?`;
				case 'half-kg':
					return '¿Cuántos gramos son medio kilo?';
				case 'quarter-kg':
					return '¿Cuántos gramos son un cuarto de kilo?';
				case 'half-l':
					return '¿Cuántas botellas de medio litro llenan una jarra de 1 litro?';
				case 'quarter-l':
					return '¿Cuántos vasos de un cuarto de litro llenan una jarra de 1 litro?';
			}
			break;
		case 'unit':
			return `¿Cuánto pesa, más o menos, ${the(p.thing)}?`;
		case 'jug':
			return '¿Cuánta agua hay en la jarra?';
		case 'bucket':
			return '¿Cuántos litros de agua hay en el cubo?';
	}
}

/** The labels of a multiple-choice problem, by answer index; null when the answer is a number. */
export function options(p: MassProblem): string[] | null {
	switch (p.type) {
		case 'heavier':
			return p.things.map((t) => cap(MASS_THINGS[t].one));
		case 'unit':
			return p.units.map((u) => `${natural(p.thing).n}\u00a0${u}`);
		case 'jug':
			return JUG.map((j) => cap(j.label));
		default:
			return null;
	}
}

const JUG_HINT = 'La jarra tiene 4 rayas iguales hasta 1 litro. Mira hasta qué raya llega el agua.';
const BUCKET_HINT = 'Cada raya es 1 litro. Cuenta las rayas desde abajo hasta donde llega el agua.';
const KG_G_UNIT = 'Un gramo pesa muy poco, como un trocito de papel. Un kilo pesa como un paquete de azúcar: 1 kilo son 1000 gramos.';

function hintFor(p: MassProblem, mistake: MassMistake): string {
	switch (mistake) {
		case 'mass:bigger-heavier':
			return 'Lo más grande no siempre pesa más. Mira la balanza: el plato que baja tiene lo que pesa más.';
		case 'mass:heavy-light-swapped':
			return 'El plato que baja tiene lo que pesa más. El plato que sube tiene lo que pesa menos.';
		case 'mass:counted-marks':
			if (p.type === 'scale' && p.dial === 'g') return 'Has contado rayitas. Cada rayita son 100 g: cuenta de 100 en 100 desde el 0.';
			if (p.type === 'scale') return 'Has contado rayitas. Hay una rayita cada medio kilo: dos rayitas son 1 kilo. Lee el número donde apunta la aguja.';
			break;
		case 'mass:wrong-mark':
			if (p.type === 'scale') return 'Mira la rayita justo donde apunta la aguja, y cuenta desde el 0.';
			if (p.type === 'jug') return JUG_HINT;
			if (p.type === 'bucket') return BUCKET_HINT;
			break;
		case 'mass:kg-g':
			if (p.type === 'unit') return KG_G_UNIT;
			return '1 kilo son 1000 gramos: 1 kg = 1000 g.';
		case 'mass:half-quarter':
			if (p.type === 'jug') return 'La jarra tiene 4 rayas iguales hasta 1 litro. Hasta la segunda raya es medio litro. Hasta la primera, un cuarto de litro.';
			if (p.type === 'convert' && (p.what === 'half-l' || p.what === 'quarter-l'))
				return 'Medio litro es la mitad de 1 litro. Un cuarto de litro es la mitad de medio litro: es más pequeño, así que caben más.';
			return 'Medio kilo es la mitad de 1 kilo: 500 g. Un cuarto de kilo es la mitad de medio kilo: 250 g.';
	}
	switch (p.type) {
		case 'heavier':
			return 'Mira la balanza: el plato que baja tiene lo que pesa más.';
		case 'scale':
			return p.dial === 'g' ? 'Cada rayita son 100 g. Cuenta de 100 en 100 desde el 0 hasta la aguja.' : 'Lee el número donde apunta la aguja.';
		case 'convert':
			if (p.what === 'kg-g') return '1 kilo son 1000 gramos. Cuenta de 1000 en 1000.';
			if (p.what === 'half-kg') return '1 kilo son 1000 gramos. Medio kilo es la mitad.';
			if (p.what === 'quarter-kg') return 'Medio kilo son 500 gramos. Un cuarto de kilo es la mitad de medio kilo.';
			return 'Piensa cuántas veces cabe en 1 litro.';
		case 'unit':
			return KG_G_UNIT;
		case 'jug':
			return JUG_HINT;
		case 'bucket':
			return BUCKET_HINT;
	}
}

export function workedMass(p: MassProblem): string {
	switch (p.type) {
		case 'heavier': {
			const h = p.things[heavierIndex(p.things)];
			const light = p.things.find((t) => t !== h)!;
			const smaller = MASS_THINGS[h].look < MASS_THINGS[light].look ? `, aunque es más ${MASS_THINGS[h].feminine ? 'pequeña' : 'pequeño'}` : '';
			const tail = p.ask === 'heavy' ? '' : ` ${cap(the(light))} pesa menos.`;
			return `La balanza baja del lado de ${the(h)}: ${the(h)} pesa más que ${the(light)}${smaller}.${tail}`;
		}
		case 'scale': {
			const t = cap(the(p.thing));
			if (p.dial === 'kg') return `La aguja apunta al ${p.value}. ${t} pesa ${kg(p.value)}, ${kilos(p.value)}.`;
			const steps = Array.from({ length: p.value / DIALS.g.step }, (_, i) => (i + 1) * DIALS.g.step).join(', ');
			return `Cada rayita son 100 g. Contamos de 100 en 100 hasta la aguja: ${steps}. ${t} pesa ${g(p.value)}.`;
		}
		case 'convert':
			switch (p.what) {
				case 'kg-g':
					return p.n === 1
						? '1 kilo son 1000 gramos: 1 kg = 1000 g.'
						: `1 kilo son 1000 gramos, así que ${kilos(p.n)} son ${p.n * 1000} gramos: ${kg(p.n)} = ${g(p.n * 1000)}.`;
				case 'half-kg':
					return '1 kilo son 1000 gramos. Medio kilo es la mitad: 500 gramos, 500 g.';
				case 'quarter-kg':
					return 'Medio kilo son 500 gramos. Un cuarto de kilo es la mitad de medio kilo: 250 gramos, 250 g.';
				case 'half-l':
					return 'Medio litro es la mitad de 1 litro. Con 2 botellas de medio litro llenamos la jarra de 1 litro.';
				case 'quarter-l':
					return 'Un cuarto de litro es la mitad de medio litro. Con 4 vasos de un cuarto de litro llenamos la jarra de 1 litro.';
			}
			break;
		case 'unit': {
			const { n, unit } = natural(p.thing);
			const t = cap(the(p.thing));
			return unit === 'g'
				? `${t} pesa unos ${gramos(n)}, ${g(n)}. Pesa poco: se pesa en gramos.`
				: `${t} pesa unos ${kilos(n)}, ${kg(n)}. Pesa bastante: se pesa en kilos.`;
		}
		case 'jug': {
			const j = JUG.find((x) => x.quarters === p.quarters)!;
			return `La jarra tiene 4 rayas iguales hasta 1 litro. El agua llega a ${JUG_WORDS[p.quarters - 1]}: hay ${j.label}.`;
		}
		case 'bucket':
			return `Cada raya es 1 litro. El agua llega a la raya del ${p.litres}: hay ${litros(p.litres)}, ${l(p.litres)}.`;
	}
}

function refuerzo(p: MassProblem): MassStep | null {
	switch (p.type) {
		case 'heavier':
			return { kind: 'explore', text: 'Toca «Pesar» y mira qué plato baja.', widget: { type: 'balance', things: p.things } };
		case 'scale':
			return {
				kind: 'explore',
				text: p.dial === 'g' ? 'Toca «Otro»: cada vez la aguja avanza una rayita, 100 g.' : 'Toca «Otro»: cada vez la aguja avanza 1 kilo.',
				widget: { type: 'scale', dial: p.dial, thing: p.thing, value: p.value }
			};
		case 'convert':
			if (p.what === 'kg-g' || p.what === 'half-kg')
				return {
					kind: 'explore',
					text: 'Toca «Otro»: cada vez la aguja avanza 100 g. Cuenta hasta 1000 g, que es 1 kilo.',
					widget: { type: 'scale', dial: 'g', thing: 'caja', value: 1000 }
				};
			if (p.what === 'quarter-kg')
				return { kind: 'explore', text: '1 kilo son 1000 g. Medio kilo es la mitad: 500 g. Un cuarto de kilo es la mitad de medio kilo: 250 g.' };
			if (p.what === 'half-l' || p.what === 'quarter-l')
				return { kind: 'explore', text: 'Toca «Otro»: cada vez echamos un cuarto de litro en la jarra.', widget: { type: 'jug', quarters: 4 } };
			break;
		case 'jug':
			return { kind: 'explore', text: 'Toca «Otro»: cada vez echamos un cuarto de litro en la jarra.', widget: { type: 'jug', quarters: 4 } };
		case 'bucket':
			return { kind: 'explore', text: 'Toca «Otro»: cada vez echamos 1 litro en el cubo. Cuenta las rayas.', widget: { type: 'bucket', litres: p.litres } };
		case 'unit':
			if (CHECKED.includes(p.thing)) {
				const { n, unit } = natural(p.thing);
				return {
					kind: 'explore',
					text: `Vamos a pesar ${the(p.thing)} en la báscula. Toca «Otro» y mira hasta dónde llega la aguja.`,
					widget: { type: 'scale', dial: unit, thing: p.thing, value: n }
				};
			}
			return { kind: 'explore', text: KG_G_UNIT };
	}
	return null;
}

/**
 * Mass and capacity (M8): heavier or lighter on a balanza, kilos and gramos, reading a kitchen scale,
 * litros, medio and cuarto. Answers are numbers or option indexes. No written work.
 */
export const mass: Activity<MassProblem, MassDemo, null> = {
	id: 'mass',
	mistakes: MASS_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectMass,
	diagnose: (p, { answer }) => diagnoseMass(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as MassMistake),
	worked: workedMass,
	demoNeedsDone: () => true,
	refuerzo,
	checkInText: 'Mira bien y responde.'
};

export { answerOfMass };
