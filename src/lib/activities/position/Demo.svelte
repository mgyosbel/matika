<script lang="ts">
	import { cap, itemName, turnText } from '$lib/math/position';
	import { speak } from '$lib/theme/narration';
	import Icon from '$lib/widgets/Icon.svelte';
	import { sayOf, type PosDemo } from './activity';
	import Grid from './Grid.svelte';
	import Hand from './Hand.svelte';
	import Scene from './Scene.svelte';

	let { widget, ondone }: { widget: PosDemo; ondone: () => void } = $props();

	let heard: number[] = $state([]);
	let said = $state('');
	let moves = $state(0);

	function hear(i: number, total: number) {
		if (widget.type !== 'scene') return;
		said = sayOf(widget.scene, i);
		speak(said);
		if (!heard.includes(i)) heard = [...heard, i];
		if (heard.length === total) ondone();
	}

	const MOVE = (m: { kind: 'avanza'; n: number } | { kind: 'gira'; side: string }) =>
		m.kind === 'avanza' ? `Avanza ${m.n} ${m.n === 1 ? 'casilla' : 'casillas'}.` : `${turnText(m.side as 'izquierda' | 'derecha')}.`;

	function next() {
		if (widget.type !== 'route') return;
		const m = widget.route.moves[moves];
		moves++;
		said = MOVE(m);
		speak(said);
		if (moves === widget.route.moves.length) ondone();
	}
</script>

<div class="demo">
	{#if widget.type === 'scene'}
		<Scene scene={widget.scene} labels={widget.labels} size="min(100%, 34rem, 80cqb)" />
		<p class="said" aria-live="polite">{said || 'Toca cada cosa.'}</p>
		<div class="things">
			{#each widget.scene.items as it, i (i)}
				<button class={['btn thing', { heard: heard.includes(i) }]} onclick={() => hear(i, widget.scene.items.length)}>
					<Icon id={it.icon} size="2.2rem" seed={i + 3} />
					<span>{cap(itemName(widget.scene, i))}</span>
					{#if heard.includes(i)}<span class="tick" aria-label="oído">✓</span>{/if}
				</button>
			{/each}
		</div>
	{:else if widget.type === 'hand'}
		<Hand item={widget.item} side={widget.side} named size="min(100%, 24rem, 75cqb)" />
		<p class="said">Él nos mira: su mano derecha está en tu lado izquierdo.</p>
	{:else}
		<Grid route={widget.route} done={moves} size="min(100%, 20rem, 62cqb)" />
		<p class="said" aria-live="polite">{said || 'El robot sale de la casilla de la flecha. La salida no cuenta.'}</p>
		<button class="btn go" disabled={moves === widget.route.moves.length} onclick={next}>Siguiente orden</button>
	{/if}
</div>

<style>
	.demo {
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.said {
		margin: 0;
		font-size: clamp(1.1rem, 4cqi, 1.35rem);
		text-align: center;
		min-height: 1.4em;
	}
	.things {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.6rem;
	}
	.thing {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		min-height: 44px;
		padding: 0.3rem 0.7rem;
		font-size: clamp(1.05rem, 4cqi, 1.25rem);
	}
	.heard {
		background: #e6f4ea;
		outline: 3px solid var(--good);
	}
	.tick {
		font-weight: bold;
	}
	.go {
		min-height: 44px;
		font-size: 1.2rem;
		padding: 0.3rem 1rem;
	}
	@media (max-height: 500px) {
		.demo {
			flex-direction: row;
			flex-wrap: wrap;
			justify-content: center;
		}
	}
</style>
