import { unitConvert, type UnitConvertDemo, type UnitConvertStep } from '$lib/activities/unit-convert/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateConvert, generateFactor, generateMixed, type MetricUnit, type UnitConvertProblem } from '$lib/math/unit-convert';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: UnitConvertProblem): UnitConvertStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget: UnitConvertDemo): UnitConvertStep => ({ kind: 'explore', text, widget });

const CONVERT_DOWN: Record<Support, string> = {
	guided: 'Al bajar a una unidad más pequeña, multiplicamos.',
	independent: 'Cambia de unidad.',
	paper: 'Escribe la cuenta en tu cuaderno. Luego responde.'
};
const CONVERT_UP: Record<Support, string> = {
	guided: 'Al subir a una unidad más grande, dividimos.',
	independent: 'Cambia de unidad.',
	paper: 'Escribe la cuenta en tu cuaderno. Luego responde.'
};
const FACTOR_TEXT: Record<Support, string> = {
	guided: '¿Multiplicar o dividir, y por cuánto?',
	independent: 'Elige la operación correcta.',
	paper: 'Elige la operación correcta.'
};
const MIXED_TEXT: Record<Support, string> = {
	guided: 'Pasa la unidad grande a la pequeña y suma el resto.',
	independent: 'Junta las dos medidas en una sola unidad.',
	paper: 'Escribe los dos pasos en tu cuaderno. Luego responde.'
};

/** Unit M9 · Cambio de unidades. Whole-number metric conversions across km/m/cm/mm, kg/g and l/ml, plus mixed-to-simple. */
export function unitM9(seed = Date.now()): Unit<UnitConvertProblem, UnitConvertDemo> {
	const down = (s: number, from: MetricUnit, to: MetricUnit, support: Support, big = false) =>
		step(CONVERT_DOWN[support], support, generateConvert(seed + s, from, to, big));
	const up = (s: number, from: MetricUnit, to: MetricUnit, support: Support, big = false) =>
		step(CONVERT_UP[support], support, generateConvert(seed + s, from, to, big));
	const factor = (s: number, from: MetricUnit, to: MetricUnit, support: Support) => step(FACTOR_TEXT[support], support, generateFactor(seed + s, from, to));
	const mixed = (s: number, from: MetricUnit, to: MetricUnit, support: Support, smallRemainder = false) =>
		step(MIXED_TEXT[support], support, generateMixed(seed + s, from, to, smallRemainder));

	return {
		id: 'm9',
		title: 'Cambio de unidades',
		lessons: [
			{
				id: 'm9-l1',
				title: 'De km, m, cm y mm',
				steps: [
					explore('Al bajar la escalera de longitud, multiplicamos. Prueba con 3 kilómetros a metros.', {
						type: 'ladder',
						value: 3,
						from: 'km',
						to: 'm'
					}),
					explore('Al subir la escalera, dividimos. Prueba con 500 centímetros a metros.', {
						type: 'ladder',
						value: 500,
						from: 'cm',
						to: 'm'
					}),
					factor(1, 'km', 'm', 'guided'),
					down(2, 'km', 'm', 'guided'),
					down(3, 'm', 'cm', 'guided'),
					down(4, 'cm', 'mm', 'guided'),
					up(5, 'cm', 'm', 'guided'),
					factor(6, 'cm', 'm', 'independent'),
					up(7, 'm', 'km', 'independent'),
					up(8, 'mm', 'cm', 'independent'),
					down(9, 'm', 'mm', 'independent'),
					down(10, 'm', 'cm', 'independent'),
					up(11, 'mm', 'm', 'paper')
				]
			},
			{
				id: 'm9-l2',
				title: 'Kilos y gramos',
				steps: [
					explore('1 kilogramo son 1000 gramos. Al bajar de kilogramos a gramos multiplicamos por 1000.', {
						type: 'ladder',
						value: 4,
						from: 'kg',
						to: 'g'
					}),
					explore('Al subir de gramos a kilogramos dividimos entre 1000.', {
						type: 'ladder',
						value: 2000,
						from: 'g',
						to: 'kg'
					}),
					factor(20, 'kg', 'g', 'guided'),
					down(21, 'kg', 'g', 'guided'),
					up(22, 'g', 'kg', 'guided'),
					factor(23, 'g', 'kg', 'independent'),
					down(24, 'kg', 'g', 'independent'),
					up(25, 'g', 'kg', 'independent'),
					down(26, 'kg', 'g', 'independent', true),
					down(27, 'kg', 'g', 'paper')
				]
			},
			{
				id: 'm9-l3',
				title: 'Litros y mililitros',
				steps: [
					explore('1 litro son 1000 mililitros. Al bajar de litros a mililitros multiplicamos por 1000.', {
						type: 'ladder',
						value: 2,
						from: 'l',
						to: 'ml'
					}),
					explore('Al subir de mililitros a litros dividimos entre 1000.', {
						type: 'ladder',
						value: 3000,
						from: 'ml',
						to: 'l'
					}),
					factor(40, 'l', 'ml', 'guided'),
					down(41, 'l', 'ml', 'guided'),
					up(42, 'ml', 'l', 'guided'),
					factor(43, 'ml', 'l', 'independent'),
					down(44, 'l', 'ml', 'independent'),
					up(45, 'ml', 'l', 'independent'),
					down(46, 'l', 'ml', 'independent', true),
					up(47, 'ml', 'l', 'paper')
				]
			},
			{
				id: 'm9-l4',
				title: 'Dos unidades en una',
				steps: [
					explore('Para pasar dos unidades a la pequeña, cambia primero la grande y luego suma la pequeña.', {
						type: 'mixed',
						major: 2,
						from: 'm',
						remainder: 35,
						to: 'cm'
					}),
					explore('En masa y capacidad se hace igual. Primero cambia el kilogramo a gramos.', {
						type: 'mixed',
						major: 1,
						from: 'kg',
						remainder: 500,
						to: 'g'
					}),
					mixed(60, 'm', 'cm', 'guided'),
					mixed(61, 'kg', 'g', 'guided'),
					mixed(62, 'l', 'ml', 'guided'),
					mixed(63, 'km', 'm', 'independent'),
					mixed(64, 'm', 'cm', 'independent', true),
					mixed(65, 'cm', 'mm', 'independent'),
					mixed(66, 'kg', 'g', 'independent', true),
					mixed(67, 'l', 'ml', 'independent'),
					mixed(68, 'km', 'm', 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => UnitConvertProblem)[] = [
	(s) => generateConvert(s, 'km', 'm'),
	(s) => generateConvert(s, s % 2 ? 'm' : 'cm', s % 2 ? 'cm' : 'mm'),
	(s) => generateConvert(s, s % 2 ? 'cm' : 'm', s % 2 ? 'm' : 'km'),
	(s) => generateConvert(s, 'kg', 'g'),
	(s) => generateConvert(s, 'g', 'kg'),
	(s) => generateConvert(s, s % 2 ? 'l' : 'ml', s % 2 ? 'ml' : 'l'),
	(s) => generateMixed(s, s % 2 ? 'm' : 'km', s % 2 ? 'cm' : 'm', s % 4 === 0),
	(s) => generateMixed(s, s % 2 ? 'kg' : 'l', s % 2 ? 'g' : 'ml', s % 4 === 1)
];

/** Fresh problems for the M9 Unit Check-in (UI: Reto). */
export function checkInM9(seed = Date.now()): UnitConvertProblem[] {
	return checkInProblems(unitConvert, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const m9 = defineUnit({ activity: unitConvert, unit: unitM9, checkIn: checkInM9 });
