import type { Activity, Step } from '$lib/engine/types';
import {
	diagnoseSexagesimal,
	formatMeasure,
	fromSmall,
	isCorrectSexagesimal,
	measureWords,
	rightAnswer,
	SEXAGESIMAL_MISTAKES,
	unitSymbol,
	unitWord,
	type SexagesimalDomain,
	type SexagesimalMistake,
	type SexagesimalProblem
} from '$lib/math/sexagesimal';

export type SexagesimalDemo = { type: 'protractor'; deg: number; side: 'right' | 'left' } | { type: 'scale60'; domain: SexagesimalDomain };

export type SexagesimalStep = Step<SexagesimalProblem, SexagesimalDemo>;

const MINUS = '−';

export function question(p: SexagesimalProblem): string {
	switch (p.type) {
		case 'convert': {
			const fromW = unitWord(p.domain, p.fromUnit, p.value);
			const toW = unitWord(p.domain, p.toUnit, 2);
			const quant = p.domain === 'time' && p.toUnit === 'big' ? 'Cuántas' : 'Cuántos';
			const verb = p.value === 1 ? 'es' : 'son';
			return `¿${quant} ${toW} ${verb} ${p.value} ${fromW}?`;
		}
		case 'measure':
			return '¿Cuántos grados mide este ángulo en el transportador?';
		case 'calc': {
			const opWord = p.op === 'add' ? 'Calcula la suma' : 'Calcula la resta';
			return `${opWord}: ${formatMeasure(p.domain, p.a)} ${p.op === 'add' ? '+' : MINUS} ${formatMeasure(p.domain, p.b)}`;
		}
	}
}

export function options(p: SexagesimalProblem): { label: string; value: number }[] | null {
	if (p.type === 'measure') {
		return p.options.map((deg) => ({ label: `${deg}°`, value: deg }));
	}
	if (p.type === 'calc') {
		return p.options.map((total) => ({ label: formatMeasure(p.domain, fromSmall(total)), value: total }));
	}
	return null;
}

export function convertText(p: Extract<SexagesimalProblem, { type: 'convert' }>): string {
	return `${p.value}${unitSymbol(p.domain, p.fromUnit)} = (${unitSymbol(p.domain, p.toUnit).trim()})`;
}

function hintFor(p: SexagesimalProblem, mistake: SexagesimalMistake): string {
	switch (mistake) {
		case 'sexagesimal:used-base-100':
			return 'El sistema sexagesimal va de 60 en 60, no de 100 en 100: usa 60 para cambiar o agrupar.';
		case 'sexagesimal:wrong-protractor-scale':
			return 'Has leído la otra escala del transportador. Empieza siempre desde el 0° que está sobre uno de los lados del ángulo.';
		case 'sexagesimal:forgot-carry-60':
			if (p.type === 'calc' && p.op === 'sub') {
				return 'Cuando no tienes bastantes minutos, cambia 1 unidad grande por 60 minutos y recuerda restar 1 a las unidades grandes.';
			}
			return 'Cuando los minutos suman 60 o más, cambia 60 por 1 unidad grande y súmala a las unidades grandes.';
		case 'sexagesimal:unknown':
			if (p.type === 'measure') {
				return 'Sigue el lado del ángulo que pasa por el 0° y lee el número en esa misma escala donde cae el otro lado.';
			}
			if (p.type === 'convert') {
				return 'Para pasar a la unidad siguiente más pequeña multiplica por 60; para pasar a la más grande divide entre 60.';
			}
			return p.op === 'add'
				? 'Suma primero los minutos. Si llegan a 60 o más, cambia 60 por 1 unidad grande.'
				: 'Si el primer número de minutos es menor, cambia 1 unidad grande por 60 minutos antes de restar.';
	}
}

export function workedSexagesimal(p: SexagesimalProblem): string {
	switch (p.type) {
		case 'convert': {
			const ans = rightAnswer(p);
			const fromW = unitWord(p.domain, p.fromUnit, p.value);
			const toW = unitWord(p.domain, p.toUnit, ans);
			const isDown = ans > p.value;
			const op = isDown ? `× 60` : `: 60`;
			const verb = isDown ? 'multiplicamos por 60' : 'dividimos entre 60';
			return `Cada cambio es de 60: ${verb}. ${p.value} ${op} = ${ans}. Así que ${p.value} ${fromW} son ${ans} ${toW}.`;
		}
		case 'measure': {
			const sideText = p.side === 'right' ? 'la derecha' : 'la izquierda';
			return `Empezamos por el 0° de ${sideText} y seguimos la misma escala hasta el otro lado: mide ${p.deg} ${unitWord('angle', 'big', p.deg)}.`;
		}
		case 'calc': {
			const ans = fromSmall(rightAnswer(p));
			const resWords = measureWords(p.domain, ans);
			const resFmt = formatMeasure(p.domain, ans);
			if (p.op === 'add') {
				const sumSmall = p.a.small + p.b.small;
				const rem = sumSmall - 60;
				return `Sumamos los minutos: ${p.a.small} + ${p.b.small} = ${sumSmall}. Cambiamos 60 por 1 unidad grande y quedan ${rem}. En total: ${resFmt} (${resWords}).`;
			}
			const borrowed = p.a.small + 60;
			return `Como ${p.a.small} es menor que ${p.b.small}, cambiamos 1 unidad grande por 60: ahora tenemos ${p.a.big - 1} y ${borrowed}. Restamos: ${resFmt} (${resWords}).`;
		}
	}
}

function refuerzo(p: SexagesimalProblem): SexagesimalStep {
	if (p.type === 'measure') {
		return {
			kind: 'explore',
			text: 'Mira cómo se coloca el transportador: el centro en el vértice y un lado en el 0°. Lee siempre en la escala que empieza en ese 0°.',
			widget: { type: 'protractor', deg: p.deg, side: p.side }
		};
	}
	return {
		kind: 'explore',
		text:
			p.domain === 'time'
				? 'En el tiempo contamos de 60 en 60: 1 hora son 60 minutos y 1 minuto son 60 segundos.'
				: 'En los ángulos contamos de 60 en 60: 1 grado son 60 minutos y 1 minuto son 60 segundos.',
		widget: { type: 'scale60', domain: p.domain }
	};
}

/**
 * Sistema sexagesimal (M13): base-60 conversions for time and angles, measuring angles with a
 * Rough.js protractor, and adding/subtracting with carrying/regrouping across 60.
 */
export const sexagesimal: Activity<SexagesimalProblem, SexagesimalDemo, null> = {
	id: 'sexagesimal',
	mistakes: SEXAGESIMAL_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectSexagesimal,
	diagnose: (p, { answer }) => diagnoseSexagesimal(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as SexagesimalMistake),
	worked: workedSexagesimal,
	demoNeedsDone: () => false,
	refuerzo,
	checkInText: 'Lee bien y responde.'
};
