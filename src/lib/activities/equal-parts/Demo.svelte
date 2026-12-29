<script lang="ts">
	import type { EqualPartsDemo } from './activity';
	import ObjectGroups from './ObjectGroups.svelte';
	import ShapePicture from './ShapePicture.svelte';

	let { widget }: { widget: EqualPartsDemo; ondone: () => void } = $props();
</script>

<div class="demo">
	{#if widget.kind === 'shapes'}
		<div class="row">
			{#each widget.items as item, i (i)}
				<figure class="card">
					<ShapePicture
						spec={item.spec}
						seed={i * 13 + 7}
						numberPieces={item.numberPieces ?? false}
						size="min(clamp(6rem, 26cqi, 13rem), 48cqb)"
						label={item.caption}
					/>
					<figcaption>{item.caption}</figcaption>
				</figure>
			{/each}
		</div>
	{:else}
		<div class="objects">
			<ObjectGroups item={widget.item} total={widget.total} part={widget.part} grouped />
		</div>
	{/if}
	{#if widget.caption}
		<p class="caption">{widget.caption}</p>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 2cqb, 0.9rem);
		width: 100%;
	}
	.row {
		display: flex;
		flex-wrap: nowrap;
		justify-content: center;
		align-items: flex-start;
		gap: clamp(0.5rem, 3cqi, 1.8rem);
		width: 100%;
	}
	.card {
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
		flex: 0 1 13rem;
		min-width: 0;
	}
	figcaption {
		font-size: clamp(0.85rem, 3.2cqi, 1.15rem);
		font-weight: 700;
		text-align: center;
		line-height: 1.25;
	}
	.objects {
		width: min(100%, 38rem);
	}
	.caption {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1rem, 4cqi, 1.5rem);
		font-weight: 700;
		text-align: center;
	}
	@media (max-height: 500px) {
		figcaption {
			font-size: 0.85rem;
		}
		.caption {
			font-size: 1.1rem;
		}
	}
</style>
