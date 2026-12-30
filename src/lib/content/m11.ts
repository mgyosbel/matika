import { decimalMeasure, type DecimalMeasureDemo, type DecimalMeasureStep } from '$lib/activities/decimal-measure/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateComplexToDecimal,
	generateDecimalToComplex,
	generateMoneyProblem,
	generateToDecimal,
	generateToSimple,
	generateWordProblem,
	type DecimalMeasureProblem
} from '$lib/math/decimal-measure';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: DecimalMeasureProblem): DecimalMeasureStep => ({
	kind: 'practice',
	text,
	support,
	problem
});

const explore = (text: string, widget: DecimalMeasureDemo): DecimalMeasureStep => ({
	kind: 'explore',
	text,
	widget
});

const TEXT_BY_SUPPORT: Record<Support, string> = {
	guided: 'Fíjate en la coma decimal y en las equivalencias.',
	independent: 'Elige la medida correcta.',
	paper: 'Haz el cálculo en tu cuaderno. Luego elige la respuesta.'
};

/** Unit M11 · Medidas con decimales. */
export function unitM11(seed = Date.now()): Unit<DecimalMeasureProblem, DecimalMeasureDemo> {
	return {
		id: 'm11',
		title: 'Medidas con decimales',
		lessons: [
			{
				id: 'm11-l1',
				title: 'Longitud con decimales',
				steps: [
					explore('1 metro son 100 centímetros. Así escribimos 1\u00a0m 35\u00a0cm con coma.', {
						title: 'Metros y centímetros',
						leftLabel: '1\u00a0m 35\u00a0cm',
						rightLabel: '1,35\u00a0m',
						note: 'Los 35\u00a0cm son 35 centésimas de metro.',
						spoken: '1 metro y 35 centímetros son 1 coma 35 metros.'
					}),
					explore('1 kilómetro son 1000 metros. Fíjate en los tres lugares después de la coma.', {
						title: 'Kilómetros y metros',
						leftLabel: '2\u00a0km 500\u00a0m',
						rightLabel: '2,5\u00a0km',
						note: '500\u00a0m es medio kilómetro: 0,5\u00a0km.',
						spoken: '2 kilómetros y 500 metros son 2 coma 5 kilómetros.'
					}),
					step(TEXT_BY_SUPPORT.guided, 'guided', generateToDecimal(seed + 1, 'cm', 'm')),
					step(TEXT_BY_SUPPORT.guided, 'guided', generateComplexToDecimal(seed + 2, 'm', 'cm', false)),
					step(TEXT_BY_SUPPORT.independent, 'independent', generateComplexToDecimal(seed + 3, 'm', 'cm', true)),
					step(TEXT_BY_SUPPORT.independent, 'independent', generateToSimple(seed + 4, 'm', 'cm')),
					step(TEXT_BY_SUPPORT.independent, 'independent', generateDecimalToComplex(seed + 5, 'm', 'cm')),
					step(TEXT_BY_SUPPORT.paper, 'paper', generateToDecimal(seed + 6, 'm', 'km'))
				]
			},
			{
				id: 'm11-l2',
				title: 'Masa y capacidad',
				steps: [
					explore('1 kilogramo son 1000 gramos. Si faltan cifras, se pone un cero.', {
						title: 'Kilogramos y gramos',
						leftLabel: '2\u00a0kg 50\u00a0g',
						rightLabel: '2,05\u00a0kg',
						note: '50\u00a0g son 0,05\u00a0kg: ¡no olvides el cero!',
						spoken: '2 kilogramos y 50 gramos son 2 coma 0 5 kilogramos.'
					}),
					step(TEXT_BY_SUPPORT.guided, 'guided', generateToDecimal(seed + 11, 'g', 'kg')),
					step(TEXT_BY_SUPPORT.guided, 'guided', generateToDecimal(seed + 12, 'ml', 'l')),
					step(TEXT_BY_SUPPORT.independent, 'independent', generateComplexToDecimal(seed + 13, 'kg', 'g', true)),
					step(TEXT_BY_SUPPORT.independent, 'independent', generateToSimple(seed + 14, 'l', 'ml')),
					step(TEXT_BY_SUPPORT.paper, 'paper', generateDecimalToComplex(seed + 15, 'l', 'ml'))
				]
			},
			{
				id: 'm11-l3',
				title: 'Euros y céntimos',
				steps: [
					explore('1 euro son 100 céntimos. Con el símbolo € siempre escribimos dos decimales.', {
						title: 'Euros y céntimos',
						leftLabel: '1250\u00a0cént.',
						rightLabel: '12,50\u00a0€',
						note: '12 euros enteros y 50 céntimos.',
						spoken: '1250 céntimos son 12 euros y 50 céntimos.'
					}),
					step(TEXT_BY_SUPPORT.guided, 'guided', generateMoneyProblem(seed + 21, 'to-euros')),
					step(TEXT_BY_SUPPORT.guided, 'guided', generateMoneyProblem(seed + 22, 'to-cents')),
					step(TEXT_BY_SUPPORT.independent, 'independent', generateMoneyProblem(seed + 23, 'to-euros')),
					step(TEXT_BY_SUPPORT.independent, 'independent', generateMoneyProblem(seed + 24, 'to-cents')),
					step(TEXT_BY_SUPPORT.paper, 'paper', generateMoneyProblem(seed + 25, 'to-euros'))
				]
			},
			{
				id: 'm11-l4',
				title: 'Problemas con medidas',
				steps: [
					step(TEXT_BY_SUPPORT.guided, 'guided', generateWordProblem(seed + 31, 'money')),
					step(TEXT_BY_SUPPORT.guided, 'guided', generateWordProblem(seed + 32, 'metric')),
					step(TEXT_BY_SUPPORT.independent, 'independent', generateWordProblem(seed + 33, 'money')),
					step(TEXT_BY_SUPPORT.independent, 'independent', generateWordProblem(seed + 34, 'metric')),
					step(TEXT_BY_SUPPORT.paper, 'paper', generateWordProblem(seed + 35, 'money'))
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => DecimalMeasureProblem)[] = [
	(s) => generateToDecimal(s, 'cm', 'm'),
	(s) => generateToSimple(s, 'l', 'ml'),
	(s) => generateComplexToDecimal(s, 'kg', 'g', true),
	(s) => generateDecimalToComplex(s, 'm', 'cm'),
	(s) => generateMoneyProblem(s, 'to-euros'),
	(s) => generateMoneyProblem(s, 'to-cents'),
	(s) => generateWordProblem(s, 'money'),
	(s) => generateWordProblem(s, 'metric')
];

/** Fresh problems for the M11 Unit Check-in (UI: Reto). */
export function checkInM11(seed = Date.now()): DecimalMeasureProblem[] {
	return checkInProblems(decimalMeasure, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const m11 = defineUnit({
	activity: decimalMeasure,
	unit: unitM11,
	checkIn: checkInM11
});
