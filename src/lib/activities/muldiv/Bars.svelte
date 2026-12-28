<script lang="ts">
	import type { MulDivModel, Seg } from '$lib/math/muldiv';
	import { sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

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
	const GAP = $derived(Math.round((row * 16) / 50));
	const ASK = $derived(model.count ? 34 : 0);
	const H = $derived(model.rows.length * row + (model.rows.length - 1) * GAP + 8 + ASK);
	const scale = $derived(Math.max(...model.rows.map((r) => r.segs.reduce((t, s) => t + s.value, 0))));

	type Box = { x: number; y: number; w: number; seg: Seg };
	const rows = $derived(
		model.rows.map((r, i) => {
			const y = 4 + i * (row + GAP);
			const total = r.segs.reduce((t, s) => t + s.value, 0);
			const rw = Math.round((T * total) / scale);
			let ws = r.segs.map((s) => (rw * s.value) / total);
			// Two unequal parts: keep both wide enough for their label.
			if (r.segs.length === 2 && r.segs[0].value !== r.segs[1].value) {
				const w0 = Math.min(rw - MIN, Math.max(MIN, ws[0]));
				ws = [w0, rw - w0];
			}
			let x = L;
			const boxes: Box[] = ws.map((w, j) => {
				const b = { x, y, w, seg: r.segs[j] };
				x += w;
				return b;
			});
			return { y, rw, boxes, total: r.total, name: r.name };
		})
	);

	const paths = $derived(
		rows.flatMap((r, i) =>
			r.total
				? sketchRect(L, r.y, r.rw, row, { seed: seed + 10 * i, stroke: 'var(--ink)', strokeWidth: 2.5 })
				: r.boxes.flatMap((b, j) => (b.seg.dashed ? [] : sketchRect(b.x, b.y, b.w, row, { seed: seed + 10 * i + j, stroke: 'var(--ink)', strokeWidth: 2.5 })))
		)
	);

	function label(s: Seg): string {
		if (s.show === 'none') return '';
		if (s.show === 'value' || reveal) return String(s.value);
		return s.show === 'q' ? '?' : mid;
	}
	const font = (w: number, t: string) => Math.min(28, Math.max(14, (w * 1.5) / Math.max(1.6, t.length)));
	const countText = $derived(
		model.count ? (reveal ? `Caben ${model.count.seg.value} trozos de ${model.count.of}` : `¿Cuántos trozos de ${model.count.of} caben?`) : ''
	);
	const describe = $derived(
		[
			...rows.map((r) => `${r.name ? r.name + ': ' : ''}${r.boxes.map((b) => label(b.seg) || 'trozo').join(', ')}${r.total ? `, en total ${label(r.total)}` : ''}`),
			countText
		]
			.filter(Boolean)
			.join('; ')
	);
</script>

<svg viewBox="0 0 {width} {H}" role="img" aria-label="Barras: {describe}">
	<Sketch {paths} />
	{#each rows as r, i (i)}
		{#if r.total}
			{#each r.boxes.slice(1) as b, j (j)}
				<line class="split" x1={b.x} y1={b.y + 3} x2={b.x} y2={b.y + row - 3} />
			{/each}
			<text class="num" x={L + r.rw + R / 2} y={r.y + row / 2}>= {label(r.total)}</text>
		{/if}
		{#if r.name}
			<text class="name" x={L - 10} y={r.y + row / 2}>{r.name}</text>
		{/if}
		{#each r.boxes as b, j (j)}
			{#if b.seg.dashed}
				<rect class="rest" x={b.x + 2} y={b.y + 1} width={Math.max(0, b.w - 3)} height={row - 2} />
			{/if}
			{@const t = label(b.seg)}
			{#if t}
				<text class={['num', { tag: b.seg.show === 'mid' && t === mid && !reveal }]} x={b.x + b.w / 2} y={b.y + row / 2} style="font-size: {font(b.w, t)}px">{t}</text>
			{/if}
		{/each}
	{/each}
	{#if model.count}
		<text class="ask" x={width / 2} y={H - ASK / 2}>{countText}</text>
	{/if}
</svg>

<style>
	svg {
		width: 100%;
		max-width: 26rem;
		height: auto;
		display: block;
	}
	text {
		dominant-baseline: central;
		fill: var(--ink);
	}
	.num {
		font-family: var(--digits);
		font-size: 28px;
		font-weight: 700;
		text-anchor: middle;
	}
	.tag {
		font-family: inherit;
		font-weight: 400;
	}
	.name {
		font-size: 20px;
		text-anchor: end;
	}
	.ask {
		font-size: 22px;
		text-anchor: middle;
	}
	.split {
		stroke: var(--ink);
		stroke-width: 2;
		stroke-dasharray: 5 4;
	}
	.rest {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2.5;
		stroke-dasharray: 9 7;
	}
</style>
