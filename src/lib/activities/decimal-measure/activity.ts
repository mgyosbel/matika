import type { Activity, Step } from '$lib/engine/types';
import {
	DECIMAL_MEASURE_MISTAKES,
	diagnoseDecimalMeasure,
	isCorrectDecimalMeasure,
	type DecimalMeasureMistake,
	type DecimalMeasureProblem
} from '$lib/math/decimal-measure';

/** Demo Widget: a hand-drawn card showing an equivalence between simple, complex and decimal forms. */
export type DecimalMeasureDemo = {
	title: string;
	leftLabel: string;
	rightLabel: string;
	note: string;
	spoken: string;
};

export type DecimalMeasureStep = Step<DecimalMeasureProblem, DecimalMeasureDemo>;

function hintFor(p: DecimalMeasureProblem, mistake: DecimalMeasureMistake): string {
	switch (mistake) {
		case 'decimal-measure:missing-zero':
			return '¡Cuidado con los ceros! Rellena las cifras que faltan después de la coma con un 0.';
		case 'decimal-measure:wrong-place':
			return `Revisa el lugar de la coma: ${p.hintText}`;
		case 'decimal-measure:wrong-direction':
			return `Revisa si tienes que multiplicar o dividir: ${p.hintText}`;
		case 'decimal-measure:unknown':
			return p.hintText;
	}
}

function refuerzo(p: DecimalMeasureProblem): DecimalMeasureStep {
	return {
		kind: 'explore',
		text: `Fíjate en la equivalencia y luego vuelve a intentarlo.`,
		widget: {
			title: 'Recuerda',
			leftLabel: p.equation ? p.equation.split('=')[0].trim() : p.prompt,
			rightLabel: p.options[p.correct].label,
			note: p.workedText,
			spoken: p.workedText
		}
	};
}

/**
 * Medidas con decimales (M11): km/m/cm, kg/g, l/ml and euros/céntimos
 * with Spain's decimal comma `,` and zero floating-point math.
 */
export const decimalMeasure: Activity<DecimalMeasureProblem, DecimalMeasureDemo, null> = {
	id: 'decimal-measure',
	mistakes: DECIMAL_MEASURE_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectDecimalMeasure,
	diagnose: (p, { answer }) => diagnoseDecimalMeasure(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as DecimalMeasureMistake),
	worked: (p) => p.workedText,
	demoNeedsDone: () => true,
	refuerzo,
	checkInText: 'Elige la medida correcta.'
};
