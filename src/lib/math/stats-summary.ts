import { between, pick } from './random';

type Rng = () => number;

export type StatMeasure = 'mean' | 'mode' | 'range';

export interface StatsSummaryProblem {
	kind: StatMeasure;
	title: string;
	unit: string;
	values: readonly number[];
	sorted?: boolean;
}

export const STATS_SUMMARY_MISTAKES = [
	'stats-summary:forgot-divide',
	'stats-summary:wrong-divisor',
	'stats-summary:picked-median',
	'stats-summary:picked-max',
	'stats-summary:picked-frequency',
	'stats-summary:added-min-max',
	'stats-summary:range-off-by-one',
	'stats-summary:wrong-statistic'
] as const;

export type StatsSummaryMistake = (typeof STATS_SUMMARY_MISTAKES)[number];

export interface FrequencyEntry {
	value: number;
	count: number;
}

export function sumOf(values: readonly number[]): number {
	return values.reduce((acc, v) => acc + v, 0);
}

export function minOf(values: readonly number[]): number {
	return Math.min(...values);
}

export function maxOf(values: readonly number[]): number {
	return Math.max(...values);
}

export function hasExactMean(values: readonly number[]): boolean {
	if (values.length === 0) return false;
	return sumOf(values) % values.length === 0;
}

export function meanOf(values: readonly number[]): number {
	return sumOf(values) / values.length;
}

export function frequenciesOf(values: readonly number[]): FrequencyEntry[] {
	const counts = new Map<number, number>();
	for (const v of values) {
		counts.set(v, (counts.get(v) ?? 0) + 1);
	}
	return [...counts.entries()].sort((a, b) => a[0] - b[0]).map(([value, count]) => ({ value, count }));
}

export function modeOf(values: readonly number[]): number | null {
	const freqs = frequenciesOf(values);
	if (freqs.length === 0) return null;
	let best = freqs[0];
	let tied = false;
	for (let i = 1; i < freqs.length; i++) {
		if (freqs[i].count > best.count) {
			best = freqs[i];
			tied = false;
		} else if (freqs[i].count === best.count) {
			tied = true;
		}
	}
	return tied ? null : best.value;
}

export function rangeOf(values: readonly number[]): number {
	if (values.length === 0) return 0;
	return maxOf(values) - minOf(values);
}

export function medianOf(values: readonly number[]): number {
	const s = [...values].sort((a, b) => a - b);
	const mid = Math.floor(s.length / 2);
	if (s.length % 2 === 1) return s[mid];
	return (s[mid - 1] + s[mid]) / 2;
}

export function isValidDataset(values: readonly number[]): boolean {
	if (values.length < 4 || values.length > 7) return false;
	if (!values.every((v) => Number.isInteger(v) && v >= 0)) return false;
	if (!hasExactMean(values)) return false;
	if (modeOf(values) === null) return false;
	if (rangeOf(values) <= 0) return false;
	return true;
}

export function answerOf(p: StatsSummaryProblem): number {
	if (p.kind === 'mean') return meanOf(p.values);
	if (p.kind === 'mode') {
		const m = modeOf(p.values);
		if (m === null) throw new Error('Dataset has no unique mode');
		return m;
	}
	return rangeOf(p.values);
}

export function isCorrectStat(p: StatsSummaryProblem, answer: number): boolean {
	return answer === answerOf(p);
}

export function diagnoseStat(p: StatsSummaryProblem, answer: number): StatsSummaryMistake | null {
	const expected = answerOf(p);
	if (answer === expected) return null;

	const sum = sumOf(p.values);
	const n = p.values.length;
	const min = minOf(p.values);
	const max = maxOf(p.values);
	const mean = meanOf(p.values);
	const mode = modeOf(p.values);
	const range = rangeOf(p.values);

	if (p.kind === 'mean') {
		if (answer === sum) return 'stats-summary:forgot-divide';
		if (answer === mode || answer === range) return 'stats-summary:wrong-statistic';
		if (n > 2 && sum % (n - 1) === 0 && answer === sum / (n - 1)) return 'stats-summary:wrong-divisor';
		if (sum % (n + 1) === 0 && answer === sum / (n + 1)) return 'stats-summary:wrong-divisor';
		const med = medianOf(p.values);
		if (Number.isInteger(med) && answer === med) return 'stats-summary:picked-median';
		return null;
	}

	if (p.kind === 'mode') {
		const freqs = frequenciesOf(p.values);
		const modeEntry = freqs.find((f) => f.value === mode);
		if (answer === max) return 'stats-summary:picked-max';
		if (modeEntry && answer === modeEntry.count) return 'stats-summary:picked-frequency';
		if (answer === mean || answer === range) return 'stats-summary:wrong-statistic';
		return null;
	}

	// range
	if (answer === max + min) return 'stats-summary:added-min-max';
	if (answer === max) return 'stats-summary:picked-max';
	if (answer === range + 1 || answer === range - 1) return 'stats-summary:range-off-by-one';
	if (answer === mean || answer === mode) return 'stats-summary:wrong-statistic';
	return null;
}

export function formatDataset(values: readonly number[]): string {
	return values.join(', ');
}

export interface DatasetOptions {
	count?: number;
	min?: number;
	max?: number;
}

const FALLBACK_DATASETS: Record<number, number[]> = {
	4: [2, 4, 4, 6],
	5: [2, 4, 4, 6, 9],
	6: [1, 3, 3, 5, 5, 7].map((v, i) => (i === 5 ? 3 : v)),
	7: [2, 3, 4, 4, 4, 5, 6]
};

export function makeDataset(rng: Rng, opts: DatasetOptions = {}): number[] {
	const count = Math.max(4, Math.min(7, opts.count ?? between(rng, 4, 7)));
	const min = opts.min ?? 1;
	const max = opts.max ?? 12;

	for (let attempt = 0; attempt < 200; attempt++) {
		const modeVal = between(rng, min, max);
		const modeFreq = count >= 6 ? between(rng, 2, 3) : 2;
		const values: number[] = Array(modeFreq).fill(modeVal);
		while (values.length < count) {
			const v = between(rng, min, max);
			if (v !== modeVal) values.push(v);
		}
		if (isValidDataset(values)) {
			// Shuffle deterministically
			for (let i = values.length - 1; i > 0; i--) {
				const j = between(rng, 0, i);
				[values[i], values[j]] = [values[j], values[i]];
			}
			return values;
		}
	}

	return [...(FALLBACK_DATASETS[count] ?? [2, 4, 4, 6])];
}

export const STATS_CONTEXTS = [
	{ title: 'Goles por partido', unit: 'goles' },
	{ title: 'Libros leídos', unit: 'libros' },
	{ title: 'Canicas por bolsa', unit: 'canicas' },
	{ title: 'Puntos en la partida', unit: 'puntos' },
	{ title: 'Minutos de lectura', unit: 'minutos' },
	{ title: 'Cromos por sobre', unit: 'cromos' }
] as const;

export function pickStatsContext(rng: Rng): { title: string; unit: string } {
	return pick(rng, STATS_CONTEXTS);
}
