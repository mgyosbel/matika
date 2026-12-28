<script lang="ts">
	import { sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { speak } from '$lib/theme/narration';
	import { numberWord } from '$lib/math/place-value';
	import { placesText } from './activity';

	/**
	 * A number as tens rods (red) and unit cubes (blue), drawn in a scalable SVG.
	 * `mode`: `show` just draws it; `group` starts with every cube loose and groups ten at a time;
	 * `break` breaks one ten into 10 units. Calls ondone once grouped or broken.
	 */
	let {
		tens,
		units,
		mode = 'show',
		labels = true,
		compact = false,
		ondone = () => {}
	}: {
		tens: number;
		units: number;
		mode?: 'show' | 'group' | 'break';
		labels?: boolean;
		compact?: boolean;
		ondone?: () => void;
	} = $props();

	const U = 20;
	const GAP = 6;
	// svelte-ignore state_referenced_locally
	let t = $state(mode === 'group' ? 0 : tens);
	// svelte-ignore state_referenced_locally
	let u = $state(mode === 'group' ? tens * 10 + units : units);
	let done = $state(false);

	const looseCols = $derived(u > 10 ? 10 : 5);
	const rodsW = $derived(t * (U + GAP));
	const looseRows = $derived(Math.ceil(u / looseCols));
	const width = $derived(Math.max(rodsW + (u ? looseCols * U + (t ? 2 * GAP : 0) : 0), U * 5));
	const height = $derived(Math.max(t ? U * 10 : 0, looseRows * U, U) + 4);

	const rod = (i: number) => [
		...sketchRect(i * (U + GAP) + 2, 2, U - 2, U * 10 - 2, { seed: i * 7 + 1, stroke: 'var(--tens)', fill: '#f6c9c5', fillStyle: 'solid' }),
		...Array.from({ length: 9 }, (_, k) =>
			sketchRect(i * (U + GAP) + 2, 2 + (k + 1) * U, U - 2, 0.1, { seed: i * 7 + k + 2, stroke: 'var(--tens)', strokeWidth: 1 })
		).flat()
	];
	const cube = (i: number) => {
		const x0 = rodsW + (t ? 2 * GAP : 0);
		const [x, y] = [x0 + (i % looseCols) * U, Math.floor(i / looseCols) * U];
		return sketchRect(x + 2, y + 2, U - 4, U - 4, { seed: i * 3 + 101, stroke: 'var(--units)', fill: '#c3d6f7', fillStyle: 'solid' });
	};

	function finish() {
		done = true;
		speak(`${placesText([u, t])}. ¡Es el ${numberWord(t * 10 + u)}!`);
		ondone();
	}

	function group() {
		if (u < 10) return;
		t += 1;
		u -= 10;
		if (u < 10) finish();
		else speak(`${t} ${t === 1 ? 'decena' : 'decenas'}`);
	}

	function breakTen() {
		if (t < 1 || done) return;
		t -= 1;
		u += 10;
		finish();
	}
</script>

<div class={['place-blocks', { compact }]}>
	<svg viewBox="0 0 {width} {height}" role="img" aria-label={placesText([u, t])}>
		{#each Array.from({ length: t }, (_, i) => i) as i (i)}
			<Sketch paths={rod(i)} />
		{/each}
		{#each Array.from({ length: u }, (_, i) => i) as i (i)}
			<Sketch paths={cube(i)} />
		{/each}
	</svg>
	{#if labels}
		<p class="count"><b class="tens">{t} {t === 1 ? 'decena' : 'decenas'}</b> y <b class="units">{u} {u === 1 ? 'unidad' : 'unidades'}</b></p>
	{/if}
	{#if mode === 'group' && u >= 10}
		<button class="btn primary" onclick={group}>Hacer una decena</button>
	{:else if mode === 'break' && !done}
		<button class="btn primary" onclick={breakTen}>Romper una decena</button>
	{/if}
</div>

<style>
	.place-blocks {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		width: min(100%, 26rem);
	}
	svg {
		width: 100%;
		max-height: 14rem;
	}
	.compact svg {
		max-height: 10rem;
	}
	.count {
		margin: 0;
		font-size: 1.3rem;
		text-align: center;
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
	.btn {
		min-height: 44px;
		font-size: 1.3rem;
		padding: 0.5rem 1.5rem;
	}
</style>
