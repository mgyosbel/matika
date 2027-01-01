/**
 * Pure math logic for Unit M11 (Medidas con decimales).
 * Zero floating-point arithmetic: every measure is stored as an integer in its smaller unit
 * (cm, m, g, ml or céntimos). Formatted with Spain's decimal comma `,` and `\u00a0` before units/`€`.
 */

import { formatNumber } from './format';
import { between, pick, rng } from './random';

export type DecimalPairUnit = 'm' | 'cm' | 'km' | 'kg' | 'g' | 'l' | 'ml';
export type DecimalScale = 100 | 1000;

export const DECIMAL_MEASURE_MISTAKES = [
	'decimal-measure:missing-zero',
	'decimal-measure:wrong-place',
	'decimal-measure:wrong-direction',
	'decimal-measure:unknown'
] as const;

export type DecimalMeasureMistake = (typeof DECIMAL_MEASURE_MISTAKES)[number];

export type DecimalMeasureOption = {
	label: string;
	spoken: string;
	mistake?: DecimalMeasureMistake;
};

export type DecimalMeasureProblem = {
	kind: 'to-decimal' | 'to-simple' | 'complex-to-decimal' | 'decimal-to-complex' | 'money' | 'word';
	/** Displayed prompt equation or short story. */
	prompt: string;
	/** Spoken version of the prompt for TTS / aria-label without leaking the answer. */
	promptSpoken: string;
	/** Optional short symbolic expression shown inside the card (e.g. "1\u00a0m 35\u00a0cm = ?\u00a0m"). */
	equation?: string;
	equationSpoken?: string;
	/** Short explanation used when a Learner misses twice. */
	workedText: string;
	/** Targeted hint per mistake id; falls back to generic hint. */
	hintText: string;
	options: DecimalMeasureOption[];
	correct: number;
};

const UNIT_NAMES: Record<DecimalPairUnit, { singular: string; plural: string }> = {
	km: { singular: 'kilómetro', plural: 'kilómetros' },
	m: { singular: 'metro', plural: 'metros' },
	cm: { singular: 'centímetro', plural: 'centímetros' },
	kg: { singular: 'kilogramo', plural: 'kilogramos' },
	g: { singular: 'gramo', plural: 'gramos' },
	l: { singular: 'litro', plural: 'litros' },
	ml: { singular: 'mililitro', plural: 'mililitros' }
};

export const unitWord = (n: number, unit: DecimalPairUnit): string => (n === 1 ? UNIT_NAMES[unit].singular : UNIT_NAMES[unit].plural);

export function scaleOf(major: DecimalPairUnit, minor: DecimalPairUnit): DecimalScale {
	if (major === 'm' && minor === 'cm') return 100;
	if (major === 'km' && minor === 'm') return 1000;
	if (major === 'kg' && minor === 'g') return 1000;
	if (major === 'l' && minor === 'ml') return 1000;
	throw new Error(`Unsupported decimal unit pair: ${major} / ${minor}`);
}

/** Formats an integer `value` divided by `scale` using Spain's decimal comma, with zero floating-point math. */
export function formatScaled(value: number, scale: DecimalScale, forceAll = false): string {
	const whole = Math.floor(value / scale);
	const rem = value % scale;
	const width = scale === 100 ? 2 : 3;
	const padded = String(rem).padStart(width, '0');
	const frac = forceAll ? padded : padded.replace(/0+$/, '');
	return frac.length === 0 ? formatNumber(whole) : `${formatNumber(whole)},${frac}`;
}

/** Formats a decimal quantity in full Spanish words for TTS and aria-label. */
export function spokenScaled(value: number, scale: DecimalScale, unit: DecimalPairUnit): string {
	const formatted = formatScaled(value, scale);
	const isOne = value === scale;
	const word = unitWord(isOne ? 1 : 2, unit);
	return `${formatted.replace(',', ' coma ')} ${word}`;
}

/** Formats integer céntimos as Spain euro notation (e.g. `12,50\u00a0€`). */
export const formatEuros = (cents: number): string => `${formatScaled(cents, 100, true)}\u00a0€`;

/** Speaks integer céntimos in natural Spanish. */
export function spokenEuros(cents: number): string {
	const euros = Math.floor(cents / 100);
	const rem = cents % 100;
	const ePart = euros > 0 ? `${euros} ${euros === 1 ? 'euro' : 'euros'}` : '';
	const cPart = rem > 0 ? `${rem} ${rem === 1 ? 'céntimo' : 'céntimos'}` : '';
	if (ePart && cPart) return `${ePart} y ${cPart}`;
	return ePart || cPart || '0 euros';
}

export const qty = (n: number, unit: DecimalPairUnit): string => `${formatNumber(n)}\u00a0${unit}`;
export const qtySpoken = (n: number, unit: DecimalPairUnit): string => `${n} ${unitWord(n, unit)}`;

function shuffle<T>(r: () => number, xs: readonly T[]): T[] {
	const out = [...xs];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

function finalizeOptions(r: () => number, right: DecimalMeasureOption, wrongs: DecimalMeasureOption[]): { options: DecimalMeasureOption[]; correct: number } {
	const seen = new Set<string>([right.label]);
	const uniqueWrongs: DecimalMeasureOption[] = [];
	for (const w of wrongs) {
		if (!seen.has(w.label)) {
			seen.add(w.label);
			uniqueWrongs.push(w);
		}
		if (uniqueWrongs.length === 3) break;
	}
	const shuffled = shuffle(r, [right, ...uniqueWrongs]);
	const correct = shuffled.findIndex((o) => o.label === right.label);
	return { options: shuffled, correct };
}

/** Direct conversion: smaller unit → decimal larger unit (e.g. `135 cm → 1,35 m`). */
export function generateToDecimal(seed: number, minor: DecimalPairUnit, major: DecimalPairUnit): DecimalMeasureProblem {
	const r = rng(seed);
	const scale = scaleOf(major, minor);
	const whole = between(r, 1, 5);
	const rem = scale === 100 ? pick(r, [5, 25, 35, 40, 50, 65, 75, 80]) : pick(r, [50, 250, 350, 500, 750, 800]);
	const value = whole * scale + rem;
	const rightLabel = `${formatScaled(value, scale)}\u00a0${major}`;
	const right: DecimalMeasureOption = { label: rightLabel, spoken: spokenScaled(value, scale, major) };

	const wrongShift = value * 10;
	const wrongSmall = Math.floor(value / 10);
	const wrongDir = value * 10;
	const wrongMissingZero = whole * scale + Number(String(rem).replace(/^0+/, '').replace(/0+$/, ''));
	const wrongPlus = value + scale;

	const { options, correct } = finalizeOptions(r, right, [
		{ label: `${formatScaled(wrongShift, scale)}\u00a0${major}`, spoken: spokenScaled(wrongShift, scale, major), mistake: 'decimal-measure:wrong-place' },
		{
			label: `${formatScaled(wrongMissingZero, scale)}\u00a0${major}`,
			spoken: spokenScaled(wrongMissingZero, scale, major),
			mistake: 'decimal-measure:missing-zero'
		},
		{ label: `${formatScaled(wrongSmall, scale)}\u00a0${major}`, spoken: spokenScaled(wrongSmall, scale, major), mistake: 'decimal-measure:wrong-place' },
		{ label: `${formatNumber(wrongDir)}\u00a0${major}`, spoken: qtySpoken(wrongDir, major), mistake: 'decimal-measure:wrong-direction' },
		{ label: `${formatScaled(wrongPlus, scale)}\u00a0${major}`, spoken: spokenScaled(wrongPlus, scale, major), mistake: 'decimal-measure:unknown' }
	]);

	return {
		kind: 'to-decimal',
		prompt: `¿Cuántos ${UNIT_NAMES[major].plural} son ${qty(value, minor)}?`,
		promptSpoken: `¿Cuántos ${UNIT_NAMES[major].plural} son ${qtySpoken(value, minor)}?`,
		equation: `${qty(value, minor)} = ?\u00a0${major}`,
		equationSpoken: `${qtySpoken(value, minor)} igual a cuántos ${UNIT_NAMES[major].plural}`,
		workedText: `1\u00a0${major} = ${formatNumber(scale)}\u00a0${minor}. Dividimos entre ${formatNumber(scale)}: ${qty(value, minor)} = ${rightLabel}.`,
		hintText: `Recuerda que 1\u00a0${major} son ${formatNumber(scale)}\u00a0${minor}: coloca la coma moviendo las cifras a la derecha.`,
		options,
		correct
	};
}

/** Direct conversion: decimal larger unit → simple smaller unit (e.g. `1,4 m → 140 cm`). */
export function generateToSimple(seed: number, major: DecimalPairUnit, minor: DecimalPairUnit): DecimalMeasureProblem {
	const r = rng(seed);
	const scale = scaleOf(major, minor);
	const whole = between(r, 1, 5);
	const rem = scale === 100 ? pick(r, [5, 20, 25, 40, 50, 75, 80]) : pick(r, [50, 200, 250, 500, 750]);
	const value = whole * scale + rem;
	const decStr = formatScaled(value, scale);
	const rightLabel = qty(value, minor);
	const right: DecimalMeasureOption = { label: rightLabel, spoken: qtySpoken(value, minor) };

	const wrongNoZero = Number(`${whole}${String(rem).replace(/0+$/, '')}`);
	const wrongTen = Math.floor(value / 10);
	const wrongBig = value * 10;
	const wrongAlt = whole * (scale / 10) + rem;

	const { options, correct } = finalizeOptions(r, right, [
		{ label: qty(wrongNoZero, minor), spoken: qtySpoken(wrongNoZero, minor), mistake: 'decimal-measure:missing-zero' },
		{ label: qty(wrongTen, minor), spoken: qtySpoken(wrongTen, minor), mistake: 'decimal-measure:wrong-place' },
		{ label: qty(wrongBig, minor), spoken: qtySpoken(wrongBig, minor), mistake: 'decimal-measure:wrong-place' },
		{ label: qty(wrongAlt, minor), spoken: qtySpoken(wrongAlt, minor), mistake: 'decimal-measure:wrong-direction' }
	]);

	return {
		kind: 'to-simple',
		prompt: `¿Cuántos ${UNIT_NAMES[minor].plural} son ${decStr}\u00a0${major}?`,
		promptSpoken: `¿Cuántos ${UNIT_NAMES[minor].plural} son ${spokenScaled(value, scale, major)}?`,
		equation: `${decStr}\u00a0${major} = ?\u00a0${minor}`,
		equationSpoken: `${spokenScaled(value, scale, major)} igual a cuántos ${UNIT_NAMES[minor].plural}`,
		workedText: `1\u00a0${major} = ${formatNumber(scale)}\u00a0${minor}. Multiplicamos por ${formatNumber(scale)}: ${decStr}\u00a0${major} = ${rightLabel}.`,
		hintText: `1\u00a0${major} son ${formatNumber(scale)}\u00a0${minor}: multiplica por ${formatNumber(scale)}.`,
		options,
		correct
	};
}

/** Complex → decimal form (e.g. `1 m 35 cm → 1,35 m`, or `2 kg 50 g → 2,05 kg`). */
export function generateComplexToDecimal(seed: number, major: DecimalPairUnit, minor: DecimalPairUnit, needsZero = false): DecimalMeasureProblem {
	const r = rng(seed);
	const scale = scaleOf(major, minor);
	const whole = between(r, 1, 6);
	const rem =
		scale === 100
			? needsZero
				? between(r, 1, 9)
				: pick(r, [15, 25, 35, 45, 50, 65, 75, 85])
			: needsZero
				? pick(r, [5, 8, 25, 50, 75])
				: pick(r, [150, 250, 350, 500, 750]);
	const value = whole * scale + rem;
	const rightLabel = `${formatScaled(value, scale)}\u00a0${major}`;
	const right: DecimalMeasureOption = { label: rightLabel, spoken: spokenScaled(value, scale, major) };

	const remTrim = String(rem).replace(/0+$/, '');
	const wrongMissingZero = `${whole},${remTrim}\u00a0${major}`;
	const wrongMissingZeroSpoken = `${whole} coma ${remTrim} ${UNIT_NAMES[major].plural}`;
	const wrongPlace = `${whole},0${remTrim}\u00a0${major}`;
	const wrongPlaceSpoken = `${whole} coma 0 ${remTrim} ${UNIT_NAMES[major].plural}`;
	const wrongSwapped = `${rem},${whole}\u00a0${major}`;
	const wrongSwappedSpoken = `${rem} coma ${whole} ${UNIT_NAMES[major].plural}`;
	const wrongExtraFrac = String(rem).padStart(scale === 100 ? 3 : 2, '0');
	const wrongExtra = `${whole},${wrongExtraFrac}\u00a0${major}`;
	const wrongExtraSpoken = `${whole} coma ${wrongExtraFrac} ${UNIT_NAMES[major].plural}`;
	const wrongPlus = value + scale;

	const { options, correct } = finalizeOptions(r, right, [
		{ label: wrongMissingZero, spoken: wrongMissingZeroSpoken, mistake: 'decimal-measure:missing-zero' },
		{ label: wrongPlace, spoken: wrongPlaceSpoken, mistake: 'decimal-measure:wrong-place' },
		{ label: wrongExtra, spoken: wrongExtraSpoken, mistake: 'decimal-measure:wrong-place' },
		{ label: wrongSwapped, spoken: wrongSwappedSpoken, mistake: 'decimal-measure:unknown' },
		{ label: `${formatScaled(wrongPlus, scale)}\u00a0${major}`, spoken: spokenScaled(wrongPlus, scale, major), mistake: 'decimal-measure:unknown' }
	]);

	const expr = `${qty(whole, major)} ${qty(rem, minor)}`;
	const exprSpoken = `${qtySpoken(whole, major)} y ${qtySpoken(rem, minor)}`;

	return {
		kind: 'complex-to-decimal',
		prompt: `Escribe ${expr} en ${UNIT_NAMES[major].plural} con coma.`,
		promptSpoken: `Escribe ${exprSpoken} en ${UNIT_NAMES[major].plural} con coma.`,
		equation: `${expr} = ?\u00a0${major}`,
		equationSpoken: `${exprSpoken} igual a cuántos ${UNIT_NAMES[major].plural}`,
		workedText: `${qty(rem, minor)} son ${formatScaled(rem, scale)}\u00a0${major}. Juntando: ${expr} = ${rightLabel}.`,
		hintText: `1\u00a0${major} = ${formatNumber(scale)}\u00a0${minor}. Si faltan cifras después de la coma, rellena con ceros.`,
		options,
		correct
	};
}

/** Decimal → complex form (e.g. `3,25 m → 3 m 25 cm`). */
export function generateDecimalToComplex(seed: number, major: DecimalPairUnit, minor: DecimalPairUnit): DecimalMeasureProblem {
	const r = rng(seed);
	const scale = scaleOf(major, minor);
	const whole = between(r, 1, 6);
	const rem = scale === 100 ? pick(r, [5, 25, 35, 50, 75, 80]) : pick(r, [50, 250, 500, 750]);
	const value = whole * scale + rem;
	const decStr = `${formatScaled(value, scale)}\u00a0${major}`;
	const rightLabel = `${qty(whole, major)} ${qty(rem, minor)}`;
	const right: DecimalMeasureOption = { label: rightLabel, spoken: `${qtySpoken(whole, major)} y ${qtySpoken(rem, minor)}` };

	const wrongSmallRem = Math.max(1, Math.floor(rem / 10));
	const wrongBigRem = rem * 10;

	const { options, correct } = finalizeOptions(r, right, [
		{
			label: `${qty(whole, major)} ${qty(wrongSmallRem, minor)}`,
			spoken: `${qtySpoken(whole, major)} y ${qtySpoken(wrongSmallRem, minor)}`,
			mistake: 'decimal-measure:wrong-place'
		},
		{
			label: `${qty(whole, major)} ${qty(wrongBigRem, minor)}`,
			spoken: `${qtySpoken(whole, major)} y ${qtySpoken(wrongBigRem, minor)}`,
			mistake: 'decimal-measure:wrong-place'
		},
		{
			label: `${qty(rem, major)} ${qty(whole, minor)}`,
			spoken: `${qtySpoken(rem, major)} y ${qtySpoken(whole, minor)}`,
			mistake: 'decimal-measure:unknown'
		}
	]);

	return {
		kind: 'decimal-to-complex',
		prompt: `¿Cómo se escribe ${decStr} con dos unidades?`,
		promptSpoken: `¿Cómo se escribe ${spokenScaled(value, scale, major)} con dos unidades?`,
		equation: `${decStr} = ?`,
		equationSpoken: `${spokenScaled(value, scale, major)} con dos unidades`,
		workedText: `La parte entera son ${qty(whole, major)} y la decimal son ${qty(rem, minor)}: ${rightLabel}.`,
		hintText: `Separa la parte de antes de la coma (${UNIT_NAMES[major].plural}) y la de después (${UNIT_NAMES[minor].plural}).`,
		options,
		correct
	};
}

/** Money in euros and cents (always integer céntimos). */
export function generateMoneyProblem(seed: number, direction: 'to-euros' | 'to-cents'): DecimalMeasureProblem {
	const r = rng(seed);
	const euros = between(r, 1, 15);
	const cents = pick(r, [5, 10, 20, 25, 50, 75, 80, 95]);
	const total = euros * 100 + cents;

	if (direction === 'to-euros') {
		const rightLabel = formatEuros(total);
		const right: DecimalMeasureOption = { label: rightLabel, spoken: spokenEuros(total) };
		const wrongShift = total * 10;
		const wrongZero = euros * 100 + (cents < 10 ? cents * 10 : Math.floor(cents / 10));
		const wrongSmall = `${formatScaled(total, 1000, true)}\u00a0€`;
		const wrongSmallSpoken = `${formatScaled(total, 1000, true).replace(',', ' coma ')} euros`;
		const wrongPlus = total + 100;
		const { options, correct } = finalizeOptions(r, right, [
			{ label: formatEuros(wrongShift), spoken: spokenEuros(wrongShift), mistake: 'decimal-measure:wrong-place' },
			{ label: formatEuros(wrongZero), spoken: spokenEuros(wrongZero), mistake: 'decimal-measure:missing-zero' },
			{ label: wrongSmall, spoken: wrongSmallSpoken, mistake: 'decimal-measure:wrong-place' },
			{ label: formatEuros(wrongPlus), spoken: spokenEuros(wrongPlus), mistake: 'decimal-measure:unknown' }
		]);
		return {
			kind: 'money',
			prompt: `¿Cuántos euros son ${total} céntimos?`,
			promptSpoken: `¿Cuántos euros son ${total} céntimos?`,
			equation: `${total}\u00a0cént. = ?\u00a0€`,
			equationSpoken: `${total} céntimos igual a cuántos euros`,
			workedText: `1\u00a0€ = 100 céntimos. ${total} céntimos = ${rightLabel}.`,
			hintText: '1 euro son 100 céntimos: deja dos cifras después de la coma.',
			options,
			correct
		};
	}

	const rightLabel = `${total} céntimos`;
	const right: DecimalMeasureOption = { label: rightLabel, spoken: rightLabel };
	const euroStr = formatEuros(total);
	const { options, correct } = finalizeOptions(r, right, [
		{ label: `${Math.floor(total / 10)} céntimos`, spoken: `${Math.floor(total / 10)} céntimos`, mistake: 'decimal-measure:wrong-place' },
		{ label: `${total * 10} céntimos`, spoken: `${total * 10} céntimos`, mistake: 'decimal-measure:wrong-place' },
		{ label: `${euros + cents} céntimos`, spoken: `${euros + cents} céntimos`, mistake: 'decimal-measure:wrong-direction' }
	]);
	return {
		kind: 'money',
		prompt: `¿Cuántos céntimos son ${euroStr}?`,
		promptSpoken: `¿Cuántos céntimos son ${spokenEuros(total)}?`,
		equation: `${euroStr} = ?\u00a0cént.`,
		equationSpoken: `${spokenEuros(total)} igual a cuántos céntimos`,
		workedText: `1\u00a0€ = 100 céntimos. ${euroStr} = ${total} céntimos.`,
		hintText: 'Multiplica los euros por 100 y suma los céntimos.',
		options,
		correct
	};
}

/** Short word problems with metric decimals or euros/céntimos. */
export function generateWordProblem(seed: number, topic: 'metric' | 'money'): DecimalMeasureProblem {
	const r = rng(seed);
	if (topic === 'money') {
		const a = between(r, 1, 6) * 100 + pick(r, [25, 50, 75]);
		const b = between(r, 1, 4) * 100 + pick(r, [20, 50, 80]);
		const total = a + b;
		const rightLabel = formatEuros(total);
		const right: DecimalMeasureOption = { label: rightLabel, spoken: spokenEuros(total) };
		const { options, correct } = finalizeOptions(r, right, [
			{ label: formatEuros(total - 100), spoken: spokenEuros(total - 100), mistake: 'decimal-measure:wrong-direction' },
			{ label: formatEuros(total + 10), spoken: spokenEuros(total + 10), mistake: 'decimal-measure:wrong-place' },
			{ label: formatEuros(total + 100), spoken: spokenEuros(total + 100), mistake: 'decimal-measure:unknown' }
		]);
		return {
			kind: 'word',
			prompt: `Un cuaderno cuesta ${formatEuros(a)} y un lápiz ${formatEuros(b)}. ¿Cuánto cuestan juntos?`,
			promptSpoken: `Un cuaderno cuesta ${spokenEuros(a)} y un lápiz ${spokenEuros(b)}. ¿Cuánto cuestan juntos?`,
			workedText: `${formatEuros(a)} + ${formatEuros(b)} = ${rightLabel}.`,
			hintText: 'Suma los euros con los euros y los céntimos con los céntimos (100 céntimos = 1\u00a0€).',
			options,
			correct
		};
	}

	const a = between(r, 1, 3) * 100 + pick(r, [20, 35, 50, 75]);
	const b = pick(r, [25, 45, 50, 65, 80]);
	const total = a + b;
	const rightLabel = `${formatScaled(total, 100)}\u00a0m`;
	const right: DecimalMeasureOption = { label: rightLabel, spoken: spokenScaled(total, 100, 'm') };
	const { options, correct } = finalizeOptions(r, right, [
		{ label: `${formatScaled(total + 10, 100)}\u00a0m`, spoken: spokenScaled(total + 10, 100, 'm'), mistake: 'decimal-measure:wrong-place' },
		{ label: `${formatScaled(total - 100, 100)}\u00a0m`, spoken: spokenScaled(total - 100, 100, 'm'), mistake: 'decimal-measure:wrong-direction' },
		{ label: `${formatScaled(a + b * 10, 100)}\u00a0m`, spoken: spokenScaled(a + b * 10, 100, 'm'), mistake: 'decimal-measure:missing-zero' }
	]);
	return {
		kind: 'word',
		prompt: `Una cuerda mide ${qty(a, 'cm')} y le añadimos ${qty(b, 'cm')}. ¿Cuántos metros mide ahora?`,
		promptSpoken: `Una cuerda mide ${qtySpoken(a, 'cm')} y le añadimos ${qtySpoken(b, 'cm')}. ¿Cuántos metros mide ahora?`,
		workedText: `${a} + ${b} = ${total}\u00a0cm = ${rightLabel}.`,
		hintText: 'Primero suma los centímetros y después pasa el total a metros dividiendo entre 100.',
		options,
		correct
	};
}

export const isCorrectDecimalMeasure = (p: DecimalMeasureProblem, answer: number): boolean => answer === p.correct;

export function diagnoseDecimalMeasure(p: DecimalMeasureProblem, answer: number): DecimalMeasureMistake {
	return p.options[answer]?.mistake ?? 'decimal-measure:unknown';
}
