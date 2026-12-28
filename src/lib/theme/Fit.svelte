<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * The stage: fills the height between a question and its button. When the Widgets' own CSS sizing
	 * still leaves the content too big, it scales it down, but never so far that a tap target drops
	 * below 44 px; past that it scrolls, with a cue at the bottom (AGENTS.md, Layout).
	 * It measures its own box and content, never the screen; the content lays out at full size first.
	 */
	let { children }: { children: Snippet } = $props();

	const TAP = 44;

	let outer: HTMLDivElement;
	let inner: HTMLDivElement;
	let scale = $state(1);
	let height = $state(0);
	let more = $state(false);

	function smallestTap() {
		let min = Infinity;
		for (const el of inner.querySelectorAll('button, [role=button], a')) {
			const r = el.getBoundingClientRect();
			const size = Math.min(r.width, r.height) / scale;
			// Targets already under 44 px (the Hundred chart on a phone) don't hold the scale up.
			if (size >= TAP) min = Math.min(min, size);
		}
		return min;
	}

	function cue() {
		more = outer.scrollTop + outer.clientHeight < outer.scrollHeight - 2;
	}

	$effect(() => {
		const fit = () => {
			height = inner.offsetHeight;
			const wanted = Math.min(1, outer.clientHeight / height, outer.clientWidth / Math.max(inner.scrollWidth, 1));
			const floor = Math.min(1, TAP / smallestTap());
			scale = Math.max(floor, Math.floor(wanted * 100) / 100);
			requestAnimationFrame(cue);
		};
		const observer = new ResizeObserver(fit);
		observer.observe(outer);
		observer.observe(inner);
		return () => observer.disconnect();
	});
</script>

<div class="fit" bind:this={outer} onscroll={cue}>
	<div
		class="content"
		bind:this={inner}
		style:transform={scale < 1 ? `scale(${scale})` : null}
		style:margin-bottom={scale < 1 ? `${-height * (1 - scale)}px` : null}
	>
		{@render children()}
	</div>
	{#if more}<div class="more" aria-hidden="true">↓</div>{/if}
</div>

<style>
	.fit {
		/* Widgets size themselves to this with cqi and cqb units and flex-wrap (AGENTS.md, Layout). */
		container-type: size;
		flex: 1;
		min-height: 0;
		width: 100%;
		overflow: auto;
		display: flex;
		flex-direction: column;
	}
	.content {
		margin-block: auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		transform-origin: top center;
	}
	/* Full width: a shrink-to-fit flex-wrap row would wrap even when its items fit side by side. */
	.content > :global(.practice) {
		width: 100%;
		/* One gap for every Activity, so a picture and the Keypad fit side by side on a tablet. */
		column-gap: 1rem;
	}
	/* Landscape: the picture and the answer controls stay side by side, the picture giving up
	   width (most pictures size to 100% of their box), since height is what runs out. */
	@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
		.content > :global(.practice) {
			flex-wrap: nowrap;
		}
		.content > :global(.practice > :first-child) {
			min-width: 0;
			flex-shrink: 1;
		}
		/* The answer side takes what's left, but never less than its narrowest layout, nor so narrow
		   that text answers break a word a line. */
		.content > :global(.practice > :not(:first-child)) {
			flex: 1 0 min(10rem, 25%);
		}
	}
	.more {
		position: sticky;
		bottom: 0;
		flex: none;
		margin-top: -2.5rem;
		height: 2.5rem;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		font-size: 1.6rem;
		font-weight: 700;
		color: var(--ink);
		background: linear-gradient(transparent, var(--paper));
		pointer-events: none;
	}
</style>
