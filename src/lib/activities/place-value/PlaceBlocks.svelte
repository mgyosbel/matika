<script lang="ts">
	import { sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { speak } from '$lib/theme/narration';
	import { numberWord, placeCount } from '$lib/math/place-value';
	import { placesFull, placesText } from './activity';

	/**
	 * A number as hundreds flats (green squares), tens rods (red) and unit cubes (blue), drawn in a scalable SVG.
	 * `mode`: `show` just draws it; `group` starts with every cube loose and groups ten at a time;
	 * `break` breaks one ten into 10 units; `bundle` starts with every ten as a loose rod and groups ten
	 * rods into a hundred at a time. Calls ondone once grouped or broken.
	 * With hundreds (or `bundle`) the labels name all three places, zeros included.
	 */
	let {
		hundreds = 0,
		tens,
		units,
		mode = 'show',
		labels = true,
		compact = false,
		ondone = () => {}
	}: {
		hundreds?: number;
		tens: number;
		units: number;
		mode?: 'show' | 'group' | 'break' | 'bundle';
		labels?: boolean;
		compact?: boolean;
		ondone?: () => void;
	} = $props();

	const U = 20;
	const GAP = 6;
	const F = U * 10;
	// svelte-ignore state_referenced_locally
	const wide = hundreds > 0 || mode === 'bundle';
	// svelte-ignore state_referenced_locally
	let h = $state(mode === 'bundle' ? 0 : hundreds);
	// svelte-ignore state_referenced_locally
	let t = $state(mode === 'group' ? 0 : mode === 'bundle' ? hundreds * 10 + tens : tens);
	// svelte-ignore state_referenced_locally
	let u = $state(mode === 'group' ? tens * 10 + units : units);
	let done = $state(false);

	const looseCols = $derived(u > 10 ? 10 : 5);
	// Flats go in two rows so the picture stays tall enough to count; rods stay in one row so they never look like a flat.
	const flatRows = $derived(h > 1 ? 2 : 1);
	const flatsW = $derived(Math.ceil(h / flatRows) * (F + GAP) + (h ? GAP : 0));
	const rodRows = 1;
	const rodsW = $derived(Math.ceil(t / rodRows) * (U + GAP));
	const looseRows = $derived(Math.ceil(u / looseCols));
	const width = $derived(Math.max(flatsW + rodsW + (u ? looseCols * U + (t ? 2 * GAP : 0) : 0), U * 5));
	const height = $derived(
		Math.max(h || t ? Math.max(h ? flatRows : 0, t ? rodRows : 0) * (F + GAP) - GAP : 0, looseRows * U, U) + 4
	);

	const flat = (i: number) => {
		const [x, y] = [Math.floor(i / flatRows) * (F + GAP) + 2, (i % flatRows) * (F + GAP) + 2];
		return [
			...sketchRect(x, y, F - 2, F - 2, { seed: i * 11 + 301, stroke: 'var(--hundreds)', fill: '#c4e8cf', fillStyle: 'solid' }),
			...Array.from({ length: 9 }, (_, k) => [
				...sketchRect(x, y + (k + 1) * U, F - 2, 0.1, { seed: i * 11 + k + 302, stroke: 'var(--hundreds)', strokeWidth: 1 }),
				...sketchRect(x + (k + 1) * U, y, 0.1, F - 2, { seed: i * 11 + k + 402, stroke: 'var(--hundreds)', strokeWidth: 1 })
			]).flat()
		];
	};
	const rod = (i: number) => {
		const [x, y] = [flatsW + Math.floor(i / rodRows) * (U + GAP) + 2, (i % rodRows) * (F + GAP) + 2];
		return [
			...sketchRect(x, y, U - 2, U * 10 - 2, { seed: i * 7 + 1, stroke: 'var(--tens)', fill: '#f6c9c5', fillStyle: 'solid' }),
			...Array.from({ length: 9 }, (_, k) =>
				sketchRect(x, y + (k + 1) * U, U - 2, 0.1, { seed: i * 7 + k + 2, stroke: 'var(--tens)', strokeWidth: 1 })
			).flat()
		];
	};
	const cube = (i: number) => {
		const x0 = flatsW + rodsW + (t ? 2 * GAP : 0);
		const [x, y] = [x0 + (i % looseCols) * U, Math.floor(i / looseCols) * U];
		return sketchRect(x + 2, y + 2, U - 4, U - 4, { seed: i * 3 + 101, stroke: 'var(--units)', fill: '#c3d6f7', fillStyle: 'solid' });
	};

	const label = $derived(wide ? placesFull(h * 100 + t * 10 + u) : placesText([u, t]));

	function finish() {
		done = true;
		speak(`${label}. ¡Es el ${numberWord(h * 100 + t * 10 + u)}!`);
		ondone();
	}

	function bundle() {
		if (t < 10) return;
		h += 1;
		t -= 10;
		if (t < 10) finish();
		else speak(placeCount(h, 2));
	}

	function group() {
		if (u < 10) return;
		t += 1;
		u -= 10;
		if (u < 10) finish();
		else speak(placeCount(t, 1));
	}

	function breakTen() {
		if (t < 1 || done) return;
		t -= 1;
		u += 10;
		finish();
	}
</script>

<div class={['place-blocks', { compact, wide }]}>
	<svg viewBox="0 0 {width} {height}" role="img" aria-label={label}>
		{#each Array.from({ length: h }, (_, i) => i) as i (i)}
			<Sketch paths={flat(i)} />
		{/each}
		{#each Array.from({ length: t }, (_, i) => i) as i (i)}
			<Sketch paths={rod(i)} />
		{/each}
		{#each Array.from({ length: u }, (_, i) => i) as i (i)}
			<Sketch paths={cube(i)} />
		{/each}
	</svg>
	{#if labels && wide}
		<p class="count">
			<b class="hundreds">{placeCount(h, 2)}</b>, <b class="tens">{placeCount(t, 1)}</b> y <b class="units">{placeCount(u, 0)}</b>
		</p>
	{:else if labels}
		<p class="count"><b class="tens">{placeCount(t, 1)}</b> y <b class="units">{placeCount(u, 0)}</b></p>
	{/if}
	{#if mode === 'group' && u >= 10}
		<button class="btn primary" onclick={group}>Hacer una decena</button>
	{:else if mode === 'bundle' && t >= 10}
		<button class="btn primary" onclick={bundle}>Hacer una centena</button>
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
	.wide {
		width: min(100%, 34rem);
	}
	.wide.compact {
		width: min(100%, 20rem);
	}
	.wide.compact svg {
		max-height: 8rem;
	}
	.count {
		margin: 0;
		font-size: 1.3rem;
		text-align: center;
	}
	.hundreds {
		color: var(--hundreds);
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
