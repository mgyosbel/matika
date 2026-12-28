import { mass, type MassDemo, type MassStep } from '$lib/activities/mass/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateBucket,
	generateChecked,
	generateConvert,
	generateHeavier,
	generateJug,
	generateScale,
	generateUnitChoice,
	type MassProblem
} from '$lib/math/mass';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: MassProblem): MassStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: MassDemo): MassStep => ({ kind: 'explore', text, widget });

const HEAVIER_TEXT: Record<Support, string> = {
	guided: 'Mira la balanza: el plato que baja tiene lo que pesa más. Lo más grande no siempre pesa más.',
	independent: 'Mira la balanza.',
	paper: 'Escribe en tu cuaderno qué pesa más y qué pesa menos. Luego responde.'
};
const heavier = (seed: number, support: Support, ask: 'heavy' | 'light', trap = false) => step(HEAVIER_TEXT[support], support, generateHeavier(seed, ask, trap));

const SCALE_TEXT: Record<'g' | 'kg', Record<Support, string>> = {
	g: {
		guided: 'Cada rayita son 100 g, y aquí todas tienen su número. Mira el número donde apunta la aguja.',
		independent: 'Cada rayita son 100 g. Cuenta de 100 en 100 desde el 0 hasta la aguja.',
		paper: 'Escribe en tu cuaderno cuánto pesa. Cada rayita son 100 g.'
	},
	kg: {
		guided: 'Los números son kilos. Entre dos números hay una rayita: medio kilo. Mira el número donde apunta la aguja.',
		independent: 'Los números son kilos. Lee dónde apunta la aguja.',
		paper: 'Escribe en tu cuaderno cuánto pesa, en kilos.'
	}
};
const scale = (seed: number, support: Support, dial: 'g' | 'kg') => step(SCALE_TEXT[dial][support], support, generateScale(seed, dial));

const CONVERT_TEXT: Record<Support, string> = {
	guided: '1 kilo son 1000 gramos: 1 kg = 1000 g.',
	independent: 'Kilos y gramos.',
	paper: 'Escribe la cuenta en tu cuaderno. Luego responde.'
};
const HALF_TEXT: Record<Support, string> = {
	guided: 'Medio kilo es la mitad de 1 kilo. Un cuarto de kilo es la mitad de medio kilo.',
	independent: 'Medio kilo y un cuarto de kilo.',
	paper: 'Escribe la cuenta en tu cuaderno. Luego responde.'
};
const convert = (seed: number, support: Support, what: 'kg-g' | 'half-kg' | 'quarter-kg') =>
	step((what === 'kg-g' ? CONVERT_TEXT : HALF_TEXT)[support], support, generateConvert(seed, what));

const UNIT_TEXT: Record<Support, string> = {
	guided: 'Lo que pesa poco se pesa en gramos (g). Lo que pesa bastante, en kilos (kg).',
	independent: '¿Gramos o kilos?',
	paper: 'Escribe en tu cuaderno dos cosas que pesarías en gramos y dos en kilos. Luego responde.'
};
const unitChoice = (seed: number, support: Support) => step(UNIT_TEXT[support], support, generateUnitChoice(seed));

/** Guess grams or kilos, then weigh the same thing on the scale. */
const estimate = (seed: number, support: Support) => [
	step('Primero estima, sin báscula: ¿pesa unos gramos o unos kilos?', support, generateUnitChoice(seed, true)),
	step('Ahora pésalo en la báscula. ¿Has acertado?', support, generateChecked(seed))
];

const JUG_TEXT: Record<Support, string> = {
	guided: 'La jarra tiene 4 rayas iguales hasta 1 litro. La primera raya es un cuarto de litro. La segunda, medio litro.',
	independent: 'La jarra tiene 4 rayas iguales hasta 1 litro.',
	paper: 'La jarra tiene 4 rayas iguales hasta 1 litro.'
};
const jug = (seed: number, support: Support) => step(JUG_TEXT[support], support, generateJug(seed));

const BUCKET_TEXT: Record<Support, string> = {
	guided: 'Cada raya es 1 litro, y aquí todas tienen su número. Mira hasta dónde llega el agua.',
	independent: 'Cada raya es 1 litro. Cuenta las rayas desde abajo.',
	paper: 'Escribe en tu cuaderno cuántos litros hay. Cada raya es 1 litro.'
};
const bucket = (seed: number, support: Support) => step(BUCKET_TEXT[support], support, generateBucket(seed));

const LITRE_TEXT: Record<Support, string> = {
	guided: 'Medio litro es la mitad de 1 litro. Un cuarto de litro es la mitad de medio litro.',
	independent: 'Medio litro y un cuarto de litro.',
	paper: 'Haz un dibujo en tu cuaderno. Luego responde.'
};
const litre = (support: Support, what: 'half-l' | 'quarter-l') => step(LITRE_TEXT[support], support, generateConvert(0, what));

/** Unit M8 · Masa y capacidad. Heavier or lighter on a balanza, kilos and gramos, reading a kitchen scale, and litros, medio and cuarto. */
export function unitM8(seed = Date.now()): Unit<MassProblem, MassDemo> {
	return {
		id: 'm8',
		title: 'Masa y capacidad',
		lessons: [
			{
				id: 'm8-l1',
				title: '¿Qué pesa más?',
				steps: [
					explore('El globo es grande y la piedra es pequeña. ¿Qué pesará más? Toca «Pesar».', { type: 'balance', things: ['globo', 'piedra'] }),
					heavier(seed + 1, 'guided', 'heavy', true),
					heavier(seed + 2, 'guided', 'light'),
					heavier(seed + 3, 'guided', 'light', true),
					heavier(seed + 4, 'independent', 'heavy'),
					heavier(seed + 5, 'independent', 'heavy', true),
					heavier(seed + 6, 'independent', 'light', true),
					heavier(seed + 7, 'independent', 'light'),
					heavier(seed + 8, 'paper', 'heavy', true)
				]
			},
			{
				id: 'm8-l2',
				title: 'Kilos y gramos',
				steps: [
					explore('Pesamos con kilos (kg) y gramos (g). Toca «Otro»: la aguja avanza 100 g cada vez. ¿Cuántos gramos hacen 1 kilo?', {
						type: 'scale',
						dial: 'g',
						thing: 'caja',
						value: 1000
					}),
					step(CONVERT_TEXT.guided, 'guided', { type: 'convert', what: 'kg-g', n: 1 }),
					convert(seed + 20, 'guided', 'kg-g'),
					convert(seed + 21, 'guided', 'half-kg'),
					convert(seed + 22, 'guided', 'quarter-kg'),
					unitChoice(seed + 23, 'guided'),
					convert(seed + 24, 'independent', 'kg-g'),
					unitChoice(seed + 25, 'independent'),
					convert(seed + 26, 'independent', 'quarter-kg'),
					convert(seed + 27, 'independent', 'half-kg'),
					unitChoice(seed + 28, 'independent'),
					convert(seed + 29, 'paper', 'kg-g')
				]
			},
			{
				id: 'm8-l3',
				title: 'La báscula',
				steps: [
					explore('Esta báscula pesa en kilos. Toca «Otro»: la aguja avanza 1 kilo cada vez.', { type: 'scale', dial: 'kg', thing: 'mochila', value: 3 }),
					scale(seed + 40, 'guided', 'kg'),
					scale(seed + 41, 'guided', 'g'),
					scale(seed + 42, 'guided', 'g'),
					...estimate(seed + 43, 'guided'),
					scale(seed + 44, 'independent', 'g'),
					scale(seed + 45, 'independent', 'kg'),
					...estimate(seed + 46, 'independent'),
					scale(seed + 47, 'independent', 'g'),
					scale(seed + 48, 'paper', 'g')
				]
			},
			{
				id: 'm8-l4',
				title: 'Litros',
				steps: [
					explore('La capacidad es el agua que cabe. Se mide en litros (l). Toca «Otro»: echamos un cuarto de litro cada vez.', { type: 'jug', quarters: 4 }),
					jug(seed + 60, 'guided'),
					jug(seed + 61, 'guided'),
					litre('guided', 'half-l'),
					bucket(seed + 62, 'guided'),
					jug(seed + 63, 'independent'),
					litre('independent', 'quarter-l'),
					bucket(seed + 64, 'independent'),
					jug(seed + 65, 'independent'),
					bucket(seed + 66, 'independent'),
					litre('paper', 'quarter-l')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => MassProblem)[] = [
	(s) => generateHeavier(s, s % 2 ? 'heavy' : 'light', true),
	(s) => generateScale(s, 'g'),
	(s) => generateConvert(s, 'kg-g'),
	(s) => generateJug(s),
	(s) => generateScale(s, 'kg'),
	(s) => generateUnitChoice(s),
	(s) => generateBucket(s),
	(s) => generateConvert(s, s % 2 ? 'half-kg' : 'quarter-kg')
];

/** Fresh problems for the M8 Unit Check-in (UI: Reto). */
export function checkInM8(seed = Date.now()): MassProblem[] {
	return checkInProblems(mass, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const m8 = defineUnit({ activity: mass, unit: unitM8, checkIn: checkInM8 });
