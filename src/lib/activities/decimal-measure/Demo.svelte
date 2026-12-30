<script lang="ts">
	import rough from 'roughjs';
	import type { DecimalMeasureDemo } from './activity';

	let {
		widget,
		onDone
	}: {
		widget: DecimalMeasureDemo;
		onDone?: () => void;
	} = $props();

	let revealed = $state(false);
	let svgEl: SVGSVGElement | undefined = $state();

	$effect(() => {
		if (!svgEl) return;
		while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);
		const rc = rough.svg(svgEl);
		svgEl.appendChild(
			rc.rectangle(6, 6, 388, 128, {
				roughness: 1.3,
				strokeWidth: 2.2,
				stroke: '#2c3e50',
				fill: '#fff9e6',
				fillStyle: 'solid'
			})
		);
		svgEl.appendChild(rc.line(160, 70, 232, 70, { roughness: 1.1, strokeWidth: 2.4, stroke: '#2c3e50' }));
		svgEl.appendChild(rc.line(220, 60, 232, 70, { roughness: 1.1, strokeWidth: 2.4, stroke: '#2c3e50' }));
		svgEl.appendChild(rc.line(220, 80, 232, 70, { roughness: 1.1, strokeWidth: 2.4, stroke: '#2c3e50' }));
	});

	function show() {
		revealed = true;
		onDone?.();
	}
</script>

<div class="demo">
	<div class="card">
		<svg bind:this={svgEl} viewBox="0 0 400 140" class="frame" aria-hidden="true"></svg>
		<div class="overlay" aria-label={revealed ? widget.spoken : widget.title}>
			<span class="title">{widget.title}</span>
			<div class="row">
				<span class="side">{widget.leftLabel}</span>
				<span class="side right">{revealed ? widget.rightLabel : '?'}</span>
			</div>
		</div>
	</div>

	{#if revealed}
		<p class="note">{widget.note}</p>
	{:else}
		<button type="button" class="reveal-btn" onclick={show}>Ver equivalencia</button>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
	}
	.card {
		position: relative;
		width: min(100%, 420px, 65cqi);
		max-height: 45cqb;
		aspect-ratio: 400 / 140;
	}
	.frame {
		width: 100%;
		height: 100%;
		display: block;
	}
	.overlay {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		padding: 0.5rem 1rem;
		pointer-events: none;
	}
	.title {
		font-size: clamp(0.85rem, 2.8cqi, 1.05rem);
		font-weight: 700;
		color: var(--ink-muted, #4a5568);
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 90%;
		font-size: clamp(1.1rem, 4cqi, 1.6rem);
		font-weight: 800;
		color: var(--ink);
	}
	.side {
		flex: 1;
		text-align: center;
	}
	.right {
		color: var(--accent, #1d4ed8);
	}
	.note {
		margin: 0;
		font-size: clamp(0.95rem, 2.8cqi, 1.15rem);
		text-align: center;
		max-width: 34ch;
		color: var(--ink);
	}
	.reveal-btn {
		min-height: 44px;
		padding: 0.6rem 1.4rem;
		font-size: 1rem;
		font-weight: 700;
		border-radius: 12px;
		border: 2px solid var(--ink);
		background: var(--surface, #fff);
		color: var(--ink);
		cursor: pointer;
	}
</style>
