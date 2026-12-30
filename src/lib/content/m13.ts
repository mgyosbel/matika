import { sexagesimal, type SexagesimalDemo, type SexagesimalStep } from '$lib/activities/sexagesimal/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateSexagesimal, type SexagesimalDomain, type SexagesimalOp, type SexagesimalProblem, type SexagesimalType } from '$lib/math/sexagesimal';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: SexagesimalProblem): SexagesimalStep => ({
	kind: 'practice',
	text,
	support,
	problem
});

const explore = (text: string, widget?: SexagesimalDemo): SexagesimalStep => (widget ? { kind: 'explore', text, widget } : { kind: 'explore', text });

type Texts = Record<Support, string>;

const CONVERT: Texts = {
	guided: 'Recuerda: cada cambio en el sistema sexagesimal es de 60. Para bajar multiplica por 60; para subir divide entre 60.',
	independent: 'Cambia de unidad usando 60.',
	paper: 'Escribe la cuenta en tu cuaderno y luego escribe aquí el resultado.'
};

const MEASURE: Texts = {
	guided: 'El vértice está en el centro y un lado pasa por el 0°. Sigue esa misma escala hasta el otro lado.',
	independent: 'Mide el ángulo leyendo la escala que empieza en 0°.',
	paper: 'Anota la medida en tu cuaderno y elige la respuesta.'
};

const CALC_ADD: Texts = {
	guided: 'Suma primero los minutos. Si llegan a 60 o más, cambia 60 por 1 unidad grande.',
	independent: 'Suma agrupando de 60 en 60.',
	paper: 'Haz la suma en tu cuaderno y elige la respuesta.'
};

const CALC_SUB: Texts = {
	guided: 'Si no tienes bastantes minutos, cambia 1 unidad grande por 60 minutos antes de restar.',
	independent: 'Resta desagrupando de 60 en 60.',
	paper: 'Haz la resta en tu cuaderno y elige la respuesta.'
};

const make =
	(type: SexagesimalType, opts: { domain?: SexagesimalDomain; direction?: 'down' | 'up'; op?: SexagesimalOp } = {}) =>
	(seed: number, support: Support) => {
		const problem = generateSexagesimal(seed, { type, ...opts });
		const text =
			type === 'convert'
				? CONVERT[support]
				: type === 'measure'
					? MEASURE[support]
					: problem.type === 'calc' && problem.op === 'sub'
						? CALC_SUB[support]
						: CALC_ADD[support];
		return step(text, support, problem);
	};

/** Unit M13 · Sistema sexagesimal. Base-60 conversions for time and angles, measuring angles with a protractor, and adding/subtracting with carrying/regrouping across 60. */
export function unitM13(seed = Date.now()): Unit<SexagesimalProblem, SexagesimalDemo> {
	const s = (n: number) => seed + n;
	return {
		id: 'm13',
		title: 'Sistema sexagesimal',
		lessons: [
			{
				id: 'm13-l1',
				title: 'Cambiar unidades de tiempo y ángulos',
				steps: [
					explore('En el tiempo y en los ángulos contamos de 60 en 60. Toca cada tarjeta para escucharla.', {
						type: 'scale60',
						domain: 'time'
					}),
					explore('Los ángulos también van de 60 en 60: 1 grado son 60 minutos y 1 minuto son 60 segundos.', {
						type: 'scale60',
						domain: 'angle'
					}),
					make('convert', { domain: 'time', direction: 'down' })(s(1), 'guided'),
					make('convert', { domain: 'angle', direction: 'down' })(s(2), 'guided'),
					make('convert', { domain: 'time', direction: 'up' })(s(3), 'independent'),
					make('convert', { domain: 'angle', direction: 'up' })(s(4), 'independent'),
					make('convert', { domain: 'time', direction: 'down' })(s(5), 'paper')
				]
			},
			{
				id: 'm13-l2',
				title: 'Medir ángulos con el transportador',
				steps: [
					explore('El transportador tiene dos escalas. Empieza siempre por el 0° que está sobre uno de los lados.', {
						type: 'protractor',
						deg: 40,
						side: 'right'
					}),
					make('measure')(s(11), 'guided'),
					make('measure')(s(12), 'guided'),
					make('measure')(s(13), 'independent'),
					make('measure')(s(14), 'independent'),
					make('measure')(s(15), 'independent'),
					make('measure')(s(16), 'paper')
				]
			},
			{
				id: 'm13-l3',
				title: 'Sumar y restar en base 60',
				steps: [
					explore('Para sumar y restar medidas de tiempo o ángulos, agrupamos y desagrupamos de 60 en 60.', {
						type: 'scale60',
						domain: 'angle'
					}),
					make('calc', { domain: 'time', op: 'add' })(s(21), 'guided'),
					make('calc', { domain: 'angle', op: 'add' })(s(22), 'guided'),
					make('calc', { domain: 'time', op: 'sub' })(s(23), 'guided'),
					make('calc', { domain: 'angle', op: 'sub' })(s(24), 'independent'),
					make('calc', { domain: 'time', op: 'add' })(s(25), 'independent'),
					make('calc', { domain: 'angle', op: 'sub' })(s(26), 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const CHECK_IN_GENERATORS: ((seed: number) => SexagesimalProblem)[] = [
	(s) => generateSexagesimal(s, { type: 'convert', domain: 'time', direction: 'down' }),
	(s) => generateSexagesimal(s, { type: 'convert', domain: 'angle', direction: 'up' }),
	(s) => generateSexagesimal(s, { type: 'measure' }),
	(s) => generateSexagesimal(s, { type: 'measure' }),
	(s) => generateSexagesimal(s, { type: 'calc', domain: 'time', op: 'add' }),
	(s) => generateSexagesimal(s, { type: 'calc', domain: 'angle', op: 'sub' }),
	(s) => generateSexagesimal(s, { type: 'calc', domain: 'angle', op: 'add' }),
	(s) => generateSexagesimal(s, { type: 'convert', domain: 'time', direction: 'up' })
];

export function checkInM13(seed = Date.now()): SexagesimalProblem[] {
	return checkInProblems(
		sexagesimal,
		(s, i) => CHECK_IN_GENERATORS[i % CHECK_IN_GENERATORS.length](s),
		seed,
		CHECK_IN_SIZE
	);
}

export const m13 = defineUnit({
	activity: sexagesimal,
	unit: unitM13,
	checkIn: checkInM13
});
