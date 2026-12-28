<script lang="ts">
	import { ANGLE_OBJECTS, degOf, kindIn, kindOf } from '$lib/math/angles';
	import { speak } from '$lib/theme/narration';
	import Icon from '$lib/widgets/Icon.svelte';
	import { angleName, shapeCount, type AnglesDemo } from './activity';
	import Picture from './Picture.svelte';

	let { widget, ondone }: { widget: AnglesDemo; ondone: () => void } = $props();

	const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
	const sized = 'min(clamp(9rem, 38cqi, 18rem), 60cqb)';
	const half = 'min(clamp(8rem, 30cqi, 14rem), 55cqb)';
	let heard: number[] = $state([]);

	function hear(i: number, text: string, total: number) {
		speak(text);
		if (!heard.includes(i)) heard = [...heard, i];
		if (heard.length === total) ondone();
	}
</script>

{#if widget.type === 'kinds'}
	<div class="meet">
		{#each widget.angles as angle, i (i)}
			{@const name = cap(angleName(kindOf(degOf(angle))))}
			<button class="btn card" onclick={() => hear(i, name, widget.angles.length)}>
				<Picture {angle} clue seed={i + 3} size="100%" />
				<span class={{ hidden: !heard.includes(i) }}>{name}</span>
			</button>
		{/each}
	</div>
{:else if widget.type === 'same'}
	<div class="pair">
		{#each widget.angles as angle, i (i)}
			<figure>
				<Picture {angle} seed={i + 3} size={half} />
				<figcaption>{i === 0 ? 'Lados largos' : 'Lados cortos'}</figcaption>
			</figure>
		{/each}
	</div>
{:else if widget.type === 'angle'}
	<figure>
		<Picture angle={widget.angle} clue seed={4} size={sized} />
		<figcaption>{widget.caption ?? cap(angleName(kindOf(degOf(widget.angle))))}</figcaption>
	</figure>
{:else if widget.type === 'shape'}
	<figure>
		<Picture shape={widget.shape} seed={4} size={sized} />
		<figcaption>{cap(shapeCount(widget.shape))}</figcaption>
	</figure>
{:else}
	{@const o = ANGLE_OBJECTS[widget.object]}
	<figure>
		<Icon id={widget.object} size={sized} />
		<figcaption>{cap(o.name)}: {o.parts} forman un <b>{angleName(kindIn({ type: 'object', object: widget.object }))}</b></figcaption>
	</figure>
{/if}

<style>
	.meet {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.75rem;
		width: min(100%, 48rem, (100cqb - 3rem) * 4);
	}
	@container (max-width: 560px) {
		.meet {
			grid-template-columns: repeat(2, 1fr);
			width: min(100%, (100cqb - 6rem) * 1);
		}
	}
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
		padding: 0.5rem;
		font-size: clamp(1rem, 3.5cqi, 1.3rem);
		min-height: 44px;
	}
	.hidden {
		visibility: hidden;
	}
	.pair {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem 2rem;
	}
	figure {
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	figcaption {
		font-size: clamp(1.1rem, 4cqi, 1.4rem);
		text-align: center;
		max-width: 22rem;
	}
</style>
