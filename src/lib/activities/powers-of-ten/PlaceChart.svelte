<script lang="ts">
	import { CHART_LABELS, chartRows, shifted, type Op } from '$lib/math/powers-of-ten';

	/**
	 * The place-value chart (tabla de valores): n on top and, below it, n × 10^k or n : 10^k with every digit moved
	 * k places. `hidden` leaves the bottom row empty with a «?» in the units, and hides the arrow, for the child to work out.
	 */
	let { n, k, op, hidden = false }: { n: number; k: number; op: Op; hidden?: boolean } = $props();

	const CLASS = ['units', 'tens', 'hundreds', 'thousands', 'thousands', 'thousands'];
	const result = $derived(shifted(op, n, k));
	const width = $derived(Math.max(4, String(Math.max(n, result)).length));
	const rows = $derived(chartRows([n, result], width));
	const labels = $derived(CHART_LABELS.slice(-width));
	const arrow = $derived(`${op === 'times' ? '←' : '→'} ${k} ${k === 1 ? 'lugar' : 'lugares'}`);
</script>

<div class="chart-wrap">
	<table class="chart" aria-label="Tabla de valores">
		<thead>
			<tr>
				{#each labels as l, i (l)}<th class={CLASS[width - 1 - i]}>{l}</th>{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as row, r (r)}
				<tr class={{ after: r === 1 }}>
					{#each row as d, i (i)}
						<td class={CLASS[width - 1 - i]}>{r === 1 && hidden ? (i === width - 1 ? '?' : '') : d}</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
	{#if !hidden}<p class="arrow">{arrow}</p>{/if}
</div>

<style>
	.chart-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		max-width: 100%;
	}
	.chart {
		border-collapse: collapse;
		font-family: var(--digits);
		font-weight: 700;
		font-size: clamp(1.3rem, min(7cqi, 9cqb), 2.4rem);
	}
	th,
	td {
		border: 2px solid var(--ink);
		width: 1.6em;
		height: 1.4em;
		padding: 0 0.1em;
		text-align: center;
	}
	th {
		font-size: 0.55em;
		height: 2em;
	}
	.after td {
		background: #fff8d6;
	}
	.arrow {
		margin: 0;
		font-size: clamp(1rem, 4cqi, 1.3rem);
		font-weight: 700;
	}
	.thousands {
		color: var(--thousands);
	}
	.hundreds {
		color: var(--hundreds);
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
	@media (max-height: 500px) {
		.chart {
			font-size: clamp(1.1rem, 11cqb, 1.6rem);
		}
	}
</style>
