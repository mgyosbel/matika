<script lang="ts">
	import type { Thing } from '$lib/math/counting';
	import { sketchCircle, sketchLine, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { speak } from '$lib/theme/narration';

	/**
	 * Countable objects (canicas or cromos) in ten-frames: each full ten is framed in the tens colour.
	 * Tapping an object marks it as counted; `counter` shows the running count and says it aloud.
	 */
	let {
		count,
		thing,
		counter = false,
		locked = false,
		compact = false,
		ondone = () => {}
	}: { count: number; thing: Thing; counter?: boolean; locked?: boolean; compact?: boolean; ondone?: () => void } = $props();

	/** One object's cell, which is also its tap target (44px at least). */
	const C = 44;
	const frames = $derived(
		Array.from({ length: Math.ceil(count / 10) }, (_, f) => ({ f, n: Math.min(10, count - f * 10) }))
	);
	let marked: boolean[] = $state([]);
	// Without the running count, on a phone (and always in the Reto) the objects are only a picture: one
	// SVG, two frames a row from three frames up, that the stage's height can shrink (no tap targets to
	// keep at 44 px). Larger screens keep the tap-to-tick buttons; CSS picks which one shows.
	const FW = C * 5 + 8;
	const FH = C * 2 + 8;
	const GAP = 16;
	const cols = $derived(frames.length >= 3 ? 2 : 1);
	const picW = $derived(cols * FW + (cols - 1) * GAP);
	const picH = $derived(Math.ceil(frames.length / cols) * (FH + 8) - 8);
	let total = $derived(marked.filter(Boolean).length);

	const frameShape = (f: number, full: boolean) => [
		...sketchRect(2, 2, C * 5 + 4, C * 2 + 4, {
			seed: f * 13 + 3,
			stroke: full ? 'var(--tens)' : 'var(--pencil)',
			strokeWidth: full ? 2.5 : 1.5
		}),
		...sketchLine(2, C + 4, C * 5 + 6, C + 4, { seed: f * 13 + 5, stroke: 'var(--grid)', strokeWidth: 1 })
	];
	const objectShape = (i: number) =>
		thing === 'canica'
			? sketchCircle(C / 2, C / 2, C - 10, { seed: i + 1, stroke: 'var(--ink)', fill: '#7fb3f0', fillStyle: 'solid' })
			: sketchRect(8, 5, C - 16, C - 10, { seed: i + 1, stroke: 'var(--ink)', fill: '#f7c86b', fillStyle: 'solid' });
	const tick = (i: number) => [
		...sketchLine(10, C / 2, C / 2 - 2, C - 10, { seed: i + 5, stroke: 'var(--good)', strokeWidth: 4 }),
		...sketchLine(C / 2 - 2, C - 10, C - 8, 8, { seed: i + 6, stroke: 'var(--good)', strokeWidth: 4 })
	];

	function tap(i: number) {
		if (locked || marked[i]) return;
		marked[i] = true;
		if (counter) speak(String(total));
		if (total === count) ondone();
	}
</script>

<div class="counters">
	{#if !counter}
		<svg
			class={['picture', { always: compact }]}
			viewBox="0 0 {picW} {picH}"
			style:width="min({picW}px, 100%, calc(60cqb * {picW / picH}))"
			role="img"
			aria-label="{count} {thing}s"
		>
			{#each frames as { f, n } (f)}
				<g transform="translate({(f % cols) * (FW + GAP)} {Math.floor(f / cols) * (FH + 8)})">
					<Sketch paths={frameShape(f, n === 10)} />
					{#each Array.from({ length: n }, (_, k) => f * 10 + k) as i (i)}
						<g transform="translate({4 + (i % 5) * C} {4 + (Math.floor(i / 5) % 2) * C})"><Sketch paths={objectShape(i)} /></g>
					{/each}
				</g>
			{/each}
		</svg>
	{/if}
	{#if counter || !compact}
		<div class={['frames', { wide: count > (compact ? 20 : 40), taps: !counter }]} style:--frame="{C * 5 + 8}px">
			{#each frames as { f, n } (f)}
				<div class="frame" style:width="{C * 5 + 8}px" style:height="{C * 2 + 8}px">
					<svg class="bg" width={C * 5 + 8} height={C * 2 + 8}><Sketch paths={frameShape(f, n === 10)} /></svg>
					{#each Array.from({ length: n }, (_, k) => f * 10 + k) as i (i)}
						<button
							class="obj"
							style:left="{4 + (i % 5) * C}px"
							style:top="{4 + (Math.floor(i / 5) % 2) * C}px"
							onclick={() => tap(i)}
							aria-label={thing}
						>
							<svg width={C} height={C}>
								<Sketch paths={objectShape(i)} />
								{#if marked[i]}<Sketch paths={tick(i)} />{/if}
							</svg>
						</button>
					{/each}
				</div>
			{/each}
		</div>
	{/if}
	{#if counter}
		<p class="counter">Llevas <b>{total}</b></p>
	{/if}
</div>

<style>
	.counters {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.frames {
		display: flex;
		flex-direction: column;
		gap: 8px 16px;
	}
	/* Two frames a row when there is room; one under the other on a phone. */
	.frames.wide {
		flex-direction: row;
		flex-wrap: wrap;
		justify-content: center;
		max-width: calc(var(--frame) * 2 + 16px);
	}
	/* Short landscape phones: always two frames a row, as the height is what runs out. */
	@media (max-height: 500px) {
		.frames {
			flex-direction: row;
			flex-wrap: wrap;
			justify-content: center;
			max-width: calc(var(--frame) * 2 + 16px);
		}
		.counters {
			gap: 0.2rem;
		}
		.counter {
			font-size: 1.1rem;
		}
		.counter b {
			font-size: 1.4rem;
		}
	}
	.picture {
		height: auto;
	}
	.picture:not(.always) {
		display: none;
	}
	@media (max-height: 500px), (orientation: portrait) and (max-width: 600px) {
		.picture:not(.always) {
			display: block;
		}
		.frames.taps {
			display: none;
		}
	}
	.frame {
		position: relative;
	}
	.bg {
		position: absolute;
		inset: 0;
	}
	.obj {
		position: absolute;
		background: none;
		border: none;
		padding: 0;
		line-height: 0;
	}
	.counter {
		margin: 0;
		font-size: 1.4rem;
	}
	.counter b {
		font-family: var(--digits);
		font-size: 1.8rem;
	}
</style>
