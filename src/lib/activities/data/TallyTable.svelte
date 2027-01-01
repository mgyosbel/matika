<script lang="ts">
	import { SURVEYS, type DataTable } from '$lib/math/data';
	import Icon from '$lib/widgets/Icon.svelte';
	import Tally from './Tally.svelte';

	/** A tally table: one row per category, each with its picture and name, its tally marks and, with `numbers`, its count. */
	let {
		table,
		numbers = false,
		labels = false,
		highlight = null,
		compact = false
	}: { table: DataTable; numbers?: boolean; labels?: boolean; highlight?: number | null; compact?: boolean } = $props();

	const survey = $derived(SURVEYS[table.survey]);
</script>

<table class={['data', { compact }]}>
	<caption>{survey.title}</caption>
	<tbody>
		{#each table.rows as row, i (row.category)}
			{@const c = survey.categories[row.category]}
			<tr class={{ hl: highlight === i }}>
				<th scope="row"><span class="name"><Icon id={c.icon} size={compact ? '2rem' : '2.5rem'} /> {c.many}</span></th>
				<td><Tally count={row.count} {labels} size={compact ? 2 : 2.4} /></td>
				{#if numbers}<td class="n">{row.count}</td>{/if}
			</tr>
		{/each}
	</tbody>
</table>

<style>
	.data {
		border-collapse: collapse;
		background: #fff;
		font-size: clamp(1rem, 3.5cqi, 1.3rem);
		max-width: 100%;
	}
	caption {
		font-weight: 700;
		padding-bottom: 0.4rem;
	}
	th,
	td {
		border: 2px solid var(--ink, #222);
		padding: 0.35rem 0.6rem;
		text-align: left;
		vertical-align: middle;
	}
	th {
		font-weight: 600;
	}
	.name {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	td {
		min-width: clamp(3rem, 18cqi, 7rem);
	}
	.n {
		min-width: 2.5rem;
		text-align: center;
		font-family: var(--digits);
		font-size: 1.5em;
		font-weight: 700;
	}
	.hl {
		background: var(--warn-soft);
	}
	.compact th,
	.compact td {
		padding: 0.25rem 0.4rem;
	}
	.compact td {
		min-width: 3rem;
	}
	/* Phones: keep the table short so the question and answer fit with it. */
	@media (max-height: 500px), (orientation: portrait) and (max-width: 600px) {
		.data {
			font-size: 1rem;
		}
		caption {
			padding-bottom: 0.2rem;
		}
		th,
		td {
			padding: 0.15rem 0.4rem;
		}
		td {
			min-width: 3rem;
		}
		.data :global(.tally) {
			--h: 1.7rem !important;
		}
		.data :global(.name svg) {
			width: 1.8rem !important;
			height: 1.8rem !important;
		}
	}
</style>
