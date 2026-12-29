import {
	equivalentFractionsActivity,
	type EquivalentFractionDemo,
	type EquivalentFractionStep
} from '$lib/activities/equivalent-fractions/activity';
import type { Lesson, Unit } from '$lib/engine/types';
import { missingTermProblem, simplifyProblem, visualPickProblem, type EquivalentFractionProblem } from '$lib/math/equivalent-fractions';
import { checkInProblems } from '$lib/engine/check-in';
import { defineUnit } from './unit';

const explore = (text: string, widget: EquivalentFractionDemo): EquivalentFractionStep => ({
	kind: 'explore',
	text,
	widget
});

const practice = (text: string, support: 'guided' | 'independent' | 'paper', problem: EquivalentFractionProblem): EquivalentFractionStep => ({
	kind: 'practice',
	text,
	support,
	problem
});

/** Unit F5 — Fracciones equivalentes (and simplifying to fracción irreducible). */
export function unitF5(seed = 1): Unit<EquivalentFractionProblem, EquivalentFractionDemo> {
	const lessons: Lesson<EquivalentFractionProblem, EquivalentFractionDemo>[] = [
		{
			id: 'f5-l1',
			title: 'La misma cantidad',
			steps: [
				explore('Dos fracciones son equivalentes cuando representan la misma parte de la unidad.', {
					kind: 'bars',
					items: [
						{ num: 1, den: 2 },
						{ num: 2, den: 4 },
						{ num: 4, den: 8 }
					],
					showEquals: true,
					caption: 'Un medio = dos cuartos = cuatro octavos'
				}),
				explore('Un medio también es igual a tres sextos: más trozos, pero la misma longitud pintada.', {
					kind: 'bars',
					items: [
						{ num: 1, den: 2 },
						{ num: 3, den: 6 }
					],
					showEquals: true,
					caption: 'Un medio y tres sextos ocupan exactamente lo mismo'
				}),
				practice('Elige la fracción que ocupa la misma parte.', 'guided', visualPickProblem(seed + 1)),
				practice('Elige la fracción equivalente.', 'guided', visualPickProblem(seed + 2)),
				practice('Ahora sin barras: ¿cuál es equivalente?', 'independent', visualPickProblem(seed + 3))
			]
		},
		{
			id: 'f5-l2',
			title: 'Multiplicar y dividir',
			steps: [
				explore('Para hacer una fracción equivalente, multiplicamos numerador y denominador por el mismo número.', {
					kind: 'bars',
					items: [
						{ num: 1, den: 3 },
						{ num: 2, den: 6 }
					],
					showEquals: true,
					opLabel: '×2',
					caption: '1 × 2 = 2 y 3 × 2 = 6'
				}),
				practice('Completa el número que falta multiplicando arriba y abajo.', 'guided', missingTermProblem(seed + 11, { op: 'mul', missing: 'num' })),
				practice('Ahora busca el denominador que falta.', 'guided', missingTermProblem(seed + 12, { op: 'mul', missing: 'den' })),
				explore('También podemos dividir numerador y denominador entre el mismo número.', {
					kind: 'bars',
					items: [
						{ num: 6, den: 8 },
						{ num: 3, den: 4 }
					],
					showEquals: true,
					opLabel: ':2',
					caption: '6 : 2 = 3 y 8 : 2 = 4'
				}),
				practice('Completa dividiendo arriba y abajo entre el mismo número.', 'independent', missingTermProblem(seed + 13, { op: 'div', missing: 'num' })),
				practice('En tu cuaderno: busca el término que falta.', 'paper', missingTermProblem(seed + 14, { op: 'mul', missing: 'den' }))
			]
		},
		{
			id: 'f5-l3',
			title: 'Fracción irreducible',
			steps: [
				explore('Simplificar es dividir numerador y denominador entre un divisor común hasta que no se pueda más.', {
					kind: 'bars',
					items: [
						{ num: 4, den: 8 },
						{ num: 1, den: 2 }
					],
					showEquals: true,
					opLabel: ':4',
					caption: 'Un medio es la fracción irreducible de cuatro octavos'
				}),
				practice('Simplifica hasta la fracción irreducible.', 'guided', simplifyProblem(seed + 21)),
				practice('Simplifica esta fracción dividiendo arriba y abajo.', 'independent', simplifyProblem(seed + 22)),
				practice('En tu cuaderno: encuentra la fracción irreducible.', 'paper', simplifyProblem(seed + 23))
			]
		}
	];

	return {
		id: 'f5',
		title: 'Fracciones equivalentes',
		lessons
	};
}

/** Tracked Check-in (Reto) for F5: 8 mixed problems without repeats. */
export const checkInF5 = (seed = 1): EquivalentFractionProblem[] =>
	checkInProblems<EquivalentFractionProblem>(
		equivalentFractionsActivity,
		(s, i) => {
			switch (i % 8) {
				case 0:
				case 1:
					return visualPickProblem(s);
				case 2:
					return missingTermProblem(s, { op: 'mul', missing: 'num' });
				case 3:
					return missingTermProblem(s, { op: 'mul', missing: 'den' });
				case 4:
					return missingTermProblem(s, { op: 'div', missing: 'num' });
				case 5:
					return missingTermProblem(s, { op: 'div', missing: 'den' });
				default:
					return simplifyProblem(s);
			}
		},
		seed,
		8
	);

export const f5 = defineUnit({
	activity: equivalentFractionsActivity,
	unit: unitF5,
	checkIn: checkInF5
});
