<script lang="ts">
	import type { GroupsDemo } from './activity';
	import Groups from './Groups.svelte';

	let { widget }: { widget: GroupsDemo; ondone: () => void } = $props();
</script>

<div class="demo">
	<Groups picture={widget.picture} />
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
		font-size: clamp(1.2rem, 5cqi, 1.7rem);
		text-align: center;
	}
</style>
