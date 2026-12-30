<script lang="ts">
	import rough from 'roughjs';
	import { decomposeDecimal, formatDecimal } from '$lib/math/decimals';

	let {
		kind,
		value100,
		start = 0,
		highlight,
		interactive = false,
		selected = null,
		reveal = false,
		onpick
	}: {
		kind: 'bar' | 'grid' | 'table' | 'line';
		value100: number;
		start?: number;
		highlight?: 'units' | 'tenths' | 'hundredths';
		interactive?: boolean;
		selected?: number | null;
		reveal?: boolean;
		onpick?: (val100: number) => void;
	} = $props();

	const parts = $derived(decomposeDecimal(value100));
	const shadedTenths = $derived(parts.tenths);
	const shadedHundredths = $derived(value100 % 100 === 0 && value100 > 0 ? 100 : value100 % 100);
	const ticks = $derived(Array.from({ length: 11 }, (_, i) => start * 100 + i * 10));

	let svgEl = $state<SVGSVGElement | null>(null);

	$effect(() => {
		const el = svgEl;
		if (!el) return;
		if (kind !== 'bar' && kind !== 'grid') return;

		while (el.firstChild) el.removeChild(el.firstChild);
		const rc = rough.svg(el);
		const seed = Math.abs(value100 * 31 + (kind === 'bar' ? 7 : 13)) + 1;

		if (kind === 'bar') {
			for (let i = 0; i < 10; i++) {
				const isShaded = i < shadedTenths;
				el.appendChild(
					rc.rectangle(10 + i * 30, 10, 30, 56, {
						fill: isShaded ? '#5da9e9' : '#fffdf7',
						fillStyle: isShaded ? 'hachure' : 'solid',
						fillWeight: isShaded ? 2.2 : 1,
						hachureAngle: 45,
						hachureGap: 6,
						stroke: '#1b4965',
						strokeWidth: 2.2,
						roughness: 1.0,
						seed: seed + i
					})
				);
			}
		} else {
			for (let i = 0; i < 100; i++) {
				const col = Math.floor(i / 10);
				const row = i % 10;
				const isShaded = i < shadedHundredths;
				el.appendChild(
					rc.rectangle(10 + col * 20, 10 + row * 20, 20, 20, {
						fill: isShaded ? '#5da9e9' : '#fffdf7',
						fillStyle: isShaded ? 'hachure' : 'solid',
						fillWeight: isShaded ? 1.8 : 1,
						hachureAngle: 45,
						hachureGap: 5,
						stroke: '#1b4965',
						strokeWidth: 1.0,
						roughness: 0.7,
						seed: seed + i
					})
				);
			}
			el.appendChild(
				rc.rectangle(10, 10, 200, 200, {
					stroke: '#1b4965',
					strokeWidth: 2.6,
					roughness: 0.9,
					seed: seed + 999
				})
			);
		}
	});
</script>

{#if kind === 'bar'}
	<svg bind:this={svgEl} class="dec-svg bar-svg" viewBox="0 0 320 76" role="img" aria-label="Barra dividida en 10 partes iguales"></svg>
{:else if kind === 'grid'}
	<svg bind:this={svgEl} class="dec-svg grid-svg" viewBox="0 0 220 220" role="img" aria-label="Cuadrícula de 10 por 10, cien partes iguales"></svg>
{:else if kind === 'table'}
	<div class="pv-table" role="table" aria-label="Tabla de valor posicional: unidades, coma, décimas y centésimas">
		<div class="pv-row pv-head" role="row">
			<span class={['pv-cell', { hl: highlight === 'units' }]} role="columnheader">U</span>
			<span class="pv-comma" role="columnheader" aria-label="coma decimal">,</span>
			<span class={['pv-cell', { hl: highlight === 'tenths' }]} role="columnheader">d</span>
			<span class={['pv-cell', { hl: highlight === 'hundredths' }]} role="columnheader">c</span>
		</div>
		<div class="pv-row pv-vals" role="row">
			<span class={['pv-cell', { hl: highlight === 'units' }]} role="cell">{parts.units}</span>
			<span class="pv-comma" role="cell">,</span>
			<span class={['pv-cell', { hl: highlight === 'tenths' }]} role="cell">{parts.tenths}</span>
			<span class={['pv-cell', { hl: highlight === 'hundredths' }]} role="cell">{parts.hundredths}</span>
		</div>
	</div>
{:else if kind === 'line'}
	<div class="line-wrap">
		<div class="line-track" aria-hidden="true"></div>
		<div class="line-ticks" role={interactive ? 'group' : 'img'} aria-label="Recta numérica dividida en diez décimas">
			{#each ticks as val, idx}
				{@const isEnd = idx === 0 || idx === 10}
				{@const isRight = reveal && val === value100}
				{@const isWrong = reveal && selected === val && val !== value100}
				{@const isPicked = !reveal && selected === val}
				{#if interactive || reveal}
					<button
						type="button"
						class={['tick-btn', { end: isEnd, picked: isPicked, right: isRight, wrong: isWrong }]}
						onclick={() => interactive && !reveal && onpick?.(val)}
						disabled={!interactive || reveal}
						aria-pressed={selected === val}
						aria-label={`Rayita ${idx}`}
					>
						<span class="tick-mark"></span>
						{#if isEnd}
							<span class="tick-label">{val / 100}</span>
						{/if}
						{#if isRight}
							<span class="tick-badge" aria-hidden="true">✓︎</span>
						{:else if isWrong}
							<span class="tick-badge" aria-hidden="true">✗︎</span>
						{:else if isPicked}
							<span class="tick-dot" aria-hidden="true"></span>
						{/if}
					</button>
				{:else}
					<div class={['tick-btn static', { end: isEnd, right: val === value100 }]}>
						<span class="tick-mark"></span>
						{#if isEnd}
							<span class="tick-label">{val / 100}</span>
						{:else if val === value100}
							<span class="tick-label mark-val">{formatDecimal(val)}</span>
						{/if}
					</div>
				{/if}
			{/each}
		</div>
	</div>
{/if}

<style>
	.dec-svg {
		display: block;
		height: auto;
	}
	.bar-svg {
		width: min(100%, 420px, 68cqi);
		max-height: 28cqb;
	}
	.grid-svg {
		width: min(100%, 240px, 52cqb);
		max-height: 52cqb;
	}

	.pv-table {
		display: inline-flex;
		flex-direction: column;
		border: 3px solid var(--ink);
		border-radius: 12px;
		overflow: hidden;
		background: #fffdf7;
		font-family: var(--digits);
	}
	.pv-row {
		display: grid;
		grid-template-columns: 3.4rem 1.4rem 3.4rem 3.4rem;
		align-items: center;
		text-align: center;
	}
	.pv-head {
		background: #eef4fa;
		border-bottom: 2.5px solid var(--ink);
		font-weight: 800;
		font-size: 1.3rem;
		color: var(--ink);
	}
	.pv-vals {
		font-weight: 800;
		font-size: 2rem;
		color: var(--ink);
	}
	.pv-cell {
		padding: 0.45rem 0.25rem;
	}
	.pv-cell.hl {
		background: #ffe27a;
		outline: 2.5px solid var(--ink);
		outline-offset: -2.5px;
	}
	.pv-comma {
		font-weight: 900;
		color: var(--ink);
	}

	.line-wrap {
		position: relative;
		width: min(100%, 560px, 96cqi);
		padding: 1.2rem 0.25rem 1.8rem;
	}
	.line-track {
		position: absolute;
		left: 4.5%;
		right: 4.5%;
		top: 50%;
		height: 3.5px;
		background: var(--ink);
		border-radius: 2px;
		transform: translateY(-50%);
	}
	.line-ticks {
		position: relative;
		display: grid;
		grid-template-columns: repeat(11, 1fr);
		align-items: center;
		justify-items: center;
	}
	.tick-btn {
		position: relative;
		min-width: 44px;
		min-height: 44px;
		background: transparent;
		border: 2px solid transparent;
		border-radius: 10px;
		padding: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		color: var(--ink);
	}
	.tick-btn:disabled {
		cursor: default;
	}
	.tick-btn.static {
		cursor: default;
	}
	.tick-mark {
		display: block;
		width: 3px;
		height: 16px;
		background: var(--ink);
		border-radius: 2px;
	}
	.tick-btn.end .tick-mark {
		width: 4px;
		height: 26px;
	}
	.tick-btn.picked {
		background: #ffe27a;
		border-color: var(--ink);
	}
	.tick-btn.right {
		background: #d8f3dc;
		border-color: #1b4332;
	}
	.tick-btn.wrong {
		background: #fde2e4;
		border: 2px dashed #9b2226;
	}
	.tick-label {
		position: absolute;
		top: calc(100% + 2px);
		font-family: var(--digits);
		font-weight: 800;
		font-size: 1.05rem;
		white-space: nowrap;
	}
	.tick-label.mark-val {
		color: #1b4332;
	}
	.tick-badge {
		position: absolute;
		bottom: calc(100% + 1px);
		font-weight: 900;
		font-size: 1rem;
	}
	.tick-dot {
		position: absolute;
		bottom: calc(100% + 4px);
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--ink);
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.line-wrap {
			padding: 0.9rem 0.15rem 1.8rem;
		}
		.line-track {
			display: none;
		}
		.line-ticks {
			grid-template-columns: repeat(6, minmax(44px, 1fr));
			row-gap: 1.6rem;
		}
		.tick-btn {
			border-color: #d6d3cb;
			background: #fffdf7;
		}
	}
</style>
