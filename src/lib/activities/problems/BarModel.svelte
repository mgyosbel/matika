<script lang="ts">
	import type { BarModel as ProblemBarModel, Cell } from '$lib/math/problems';
	import BarModel, { type BarCell, type BarRow } from '$lib/widgets/BarModel.svelte';

	/**
	 * A hand-drawn bar model, roughly to scale. Part–part–whole: the whole bar on top and its two parts below, lined
	 * up. Comparison: each bar named on its left, the shorter one followed by the difference, dashed, so both rows
	 * end together. Every bar carries its number, a ?, or (for `blank`) an empty box with `filled` typed in it.
	 * The result of step 1 of a two-step story (role m) shows `mid`.
	 */
	let {
		model,
		reveal = false,
		blank = null,
		filled = null,
		seed = 1,
		mid = '?',
		width = 440,
		row = 50
	}: {
		model: ProblemBarModel;
		reveal?: boolean;
		blank?: 'x' | 'y' | null;
		filled?: number | null;
		seed?: number;
		mid?: string;
		/** The drawing's width: narrower for two bar models side by side, so their numbers stay big. */
		width?: number;
		/** The height of each bar: lower for two bar models, so a whole two-step Step fits. */
		row?: number;
	} = $props();

	/** A bar's text, or null for the blank box. */
	function label(c: Cell): string | null {
		if (reveal && (c.role === 'q' || c.role === 'm')) return String(c.value);
		if (c.role === 'q') return '?';
		if (c.role === 'm') return mid;
		return c.role === blank ? null : String(c.value);
	}

	function toCell(c: Cell, dashed = false): BarCell {
		const t = label(c);
		return {
			value: c.value,
			label: t,
			dashed,
			q: t === '?',
			tag: c.role === 'm' && t !== null && Number.isNaN(Number(t)) && t !== '?',
			fill: t === null ? (reveal ? String(c.value) : filled === null ? '' : String(filled)) : undefined
		};
	}

	const rows = $derived.by((): BarRow[] => {
		if (model.kind === 'ppw') {
			return [
				{ cells: [toCell(model.whole)] },
				{ cells: [toCell(model.parts[0]), toCell(model.parts[1])] }
			];
		}
		return [
			{ name: model.rows[0].name, cells: [toCell(model.rows[0].cell)] },
			{ name: model.rows[1].name, cells: [toCell(model.rows[1].cell), toCell(model.diff, true)] }
		];
	});

	const ariaLabel = $derived(
		rows
			.flatMap((r) => r.cells.map((c) => c.label ?? 'hueco'))
			.join(', ')
	);
</script>

<BarModel {rows} {ariaLabel} {seed} {width} {row} nameWidth={92} minCellWidth={70} />
