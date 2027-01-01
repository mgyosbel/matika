<script lang="ts">
	import type { MulDivModel, Seg } from '$lib/math/muldiv';
	import BarModel, { type BarRow } from '$lib/widgets/BarModel.svelte';

	/**
	 * A hand-drawn bar model of a multiplication or division story, roughly to scale. Each bar is a row of
	 * segments, named on the left in a comparison; a split bar may carry its total after it («= ?»). An
	 * agrupamiento asks under the bars how many pieces fit. The result of step 1 (show: mid) shows `mid`.
	 */
	let {
		model,
		reveal = false,
		mid = 'paso 1',
		seed = 1,
		width = 440,
		row = 50
	}: { model: MulDivModel; reveal?: boolean; mid?: string; seed?: number; width?: number; row?: number } = $props();

	const MIN = 56;
	const named = $derived(model.rows.some((r) => r.name !== ''));
	const totalled = $derived(model.rows.some((r) => r.total));
	const L = $derived(named ? 84 : 4);
	const R = $derived(totalled ? 70 : 4);
	const T = $derived(width - L - R);
	const scale = $derived(Math.max(...model.rows.map((r) => r.segs.reduce((t, s) => t + s.value, 0))));

	function label(s: Seg): string {
		if (s.show === 'none') return '';
		if (s.show === 'value' || reveal) return String(s.value);
		return s.show === 'q' ? '?' : mid;
	}
	const font = (w: number, t: string) => Math.min(28, Math.max(14, (w * 1.5) / Math.max(1.6, t.length)));

	const rows = $derived<BarRow[]>(
		model.rows.map((r) => {
			const total = r.segs.reduce((t, s) => t + s.value, 0);
			const rw = Math.round((T * total) / scale);
			let ws = r.segs.map((s) => (rw * s.value) / total);
			if (r.segs.length === 2 && r.segs[0].value !== r.segs[1].value) {
				const w0 = Math.min(rw - MIN, Math.max(MIN, Math.round(ws[0])));
				ws = [w0, rw - w0];
			}
			return {
				name: r.name || undefined,
				total: r.total ? label(r.total) : undefined,
				cells: r.segs.map((s, j) => {
					const t = label(s);
					return {
						value: s.value,
						label: t,
						dashed: s.dashed,
						tag: s.show === 'mid' && t === mid && !reveal,
						fontSize: t ? font(ws[j], t) : undefined
					};
				})
			};
		})
	);

	const footer = $derived(
		model.count ? (reveal ? `Caben ${model.count.seg.value} trozos de ${model.count.of}` : `¿Cuántos trozos de ${model.count.of} caben?`) : ''
	);
	const ariaLabel = $derived(
		[
			...rows.map(
				(r) => `${r.name ? r.name + ': ' : ''}${r.cells.map((c) => c.label || 'trozo').join(', ')}${r.total !== undefined ? `, en total ${r.total}` : ''}`
			),
			footer
		]
			.filter(Boolean)
			.join('; ')
	);
</script>

<BarModel {rows} {ariaLabel} {footer} {seed} {width} {row} nameWidth={84} minCellWidth={MIN} />
