<script lang="ts">
	import { CONTAINERS, type Container } from '$lib/math/measure';
	import Icon from '$lib/widgets/Icon.svelte';

	/** A container and the equal vasos its water fills, `shown` of them so far. */
	let { thing, shown, numbers = false, compact = false }: { thing: Container; shown: number; numbers?: boolean; compact?: boolean } = $props();
</script>

<div class={['vessel', { compact }]}>
	<div class="container">
		<span class="big"><Icon id={thing} size="100%" /></span>
		<span class="name">{CONTAINERS[thing].one}</span>
	</div>
	<div class="glasses" role="img" aria-label="{shown} {shown === 1 ? 'vaso' : 'vasos'}">
		{#each Array.from({ length: shown }, (_, i) => i) as i (i)}
			<span class="glass">
				<span class="g"><Icon id="vaso" size="100%" seed={i + 2} /></span>
				{#if numbers}<span class="num">{i + 1}</span>{/if}
			</span>
		{/each}
	</div>
</div>

<style>
	.vessel {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.5rem 0.75rem;
		background: #fff;
		border: 2px solid var(--ink, #222);
		border-radius: 1rem;
		max-width: 100%;
		box-sizing: border-box;
	}
	.container {
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.big {
		width: clamp(3.5rem, 11cqi, 5rem);
		height: clamp(3.5rem, 11cqi, 5rem);
	}
	.compact .big {
		width: clamp(3.5rem, 12cqi, 4.5rem);
		height: clamp(3.5rem, 12cqi, 4.5rem);
	}
	.name {
		font-size: 1.1rem;
	}
	.glasses {
		display: grid;
		grid-template-columns: repeat(5, auto);
		gap: 0.15rem 0.3rem;
		min-width: 2rem;
	}
	.glass {
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.g {
		width: clamp(1.5rem, 5cqi, 2rem);
		height: clamp(1.5rem, 5cqi, 2rem);
	}
	.num {
		font-family: var(--digits);
		font-weight: 700;
		font-size: 0.9rem;
		line-height: 1;
	}
</style>
