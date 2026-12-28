<script lang="ts">
	import { bagText } from '$lib/math/chance';
	import type { ChanceDemo } from './activity';
	import Bag from './Bag.svelte';

	let { widget }: { widget: ChanceDemo; ondone: () => void } = $props();
</script>

<div class="demo">
	<Bag balls={widget.balls} />
	<p>Hay {bagText(widget.balls)}.</p>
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
		font-size: clamp(1.1rem, 5cqi, 1.5rem);
		text-align: center;
	}
</style>
