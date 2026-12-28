<script lang="ts">
	import type { TablesDemo } from './activity';
	import Rows from './Rows.svelte';

	let { widget }: { widget: TablesDemo; ondone: () => void } = $props();
</script>

<div class="demo">
	{#if widget.picture}<Rows picture={widget.picture} />{/if}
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
