<script lang="ts">
	import { OBJECTS, SHAPE_NAME } from '$lib/math/shapes';
	import { speak } from '$lib/theme/narration';
	import Shape from '$lib/widgets/Shape.svelte';
	import ShapeObject from '$lib/widgets/ShapeObject.svelte';
	import type { ShapeDemo } from './activity';

	let { widget, ondone }: { widget: ShapeDemo; ondone: () => void } = $props();

	const FILLS = ['#9fd4a8', '#7fb3f0', '#f5c542', '#f08a8a', '#c9a8f0', '#f7c59f'];
	let heard: number[] = $state([]);
	let turns = $state(0);

	function hear(i: number, name: string) {
		speak(name);
		if (!heard.includes(i)) heard = [...heard, i];
		if (widget.type === 'meet' && heard.length === widget.shapes.length) ondone();
	}

	function turn() {
		turns += 1;
		speak('Sigue siendo un cuadrado.');
		ondone();
	}
</script>

{#if widget.type === 'meet'}
	<div class="meet">
		{#each widget.shapes as d, i (i)}
			{@const name = SHAPE_NAME[d.kind]}
			<button class="btn card" onclick={() => hear(i, name)}>
				<Shape shape={d} seed={i + 3} fill={FILLS[i % FILLS.length]} size="100%" />
				<span class={{ hidden: !heard.includes(i) }}>{name}</span>
			</button>
		{/each}
	</div>
{:else if widget.type === 'count'}
	<div class="col">
		<Shape shape={widget.shape} mark={widget.what} size="clamp(15rem, 60cqi, 19rem)" {ondone} />
		<p class="say">Toca {widget.what === 'lados' ? 'cada lado' : 'cada vértice'}.</p>
	</div>
{:else if widget.type === 'turn'}
	<div class="col">
		<div class="spin" style:transform="rotate({turns * 30}deg)">
			<Shape shape={widget.shape} seed={5} />
		</div>
		<button class="btn primary" onclick={turn}>Girar ↻</button>
		{#if turns}<p class="say">Sigue siendo un cuadrado: 4 lados iguales.</p>{/if}
	</div>
{:else}
	<div class="col">
		<ShapeObject object={widget.object} />
		<p class="say">{OBJECTS[widget.object].name}: forma de <b>{SHAPE_NAME[OBJECTS[widget.object].shape]}</b>.</p>
	</div>
{/if}

<style>
	.meet {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(7.5rem, 40%), 1fr));
		gap: 1rem;
		width: min(100%, 48rem);
	}
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
		padding: 0.75rem;
		font-size: 1.3rem;
	}
	.hidden {
		visibility: hidden;
	}
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.25rem;
	}
	.spin {
		transition: transform 0.6s ease;
	}
	.col .btn {
		font-size: 1.5rem;
		padding: 0.6rem 2rem;
	}
	.say {
		margin: 0;
		font-size: 1.5rem;
		text-align: center;
	}
</style>
