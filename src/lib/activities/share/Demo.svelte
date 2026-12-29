<script lang="ts">
	import type { ShareDemo } from './activity';
	import Scene from './Scene.svelte';

	let { widget }: { widget: ShareDemo; ondone: () => void } = $props();
</script>

<div class="demo">
	{#if widget.picture}<Scene picture={widget.picture} room={Math.max(...widget.picture.counts)} />{/if}
	{#if widget.caption}<p>{widget.caption}</p>{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
	}
	p {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.1rem, 4.5cqi, 1.6rem);
		text-align: center;
	}
</style>
