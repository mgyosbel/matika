<script lang="ts">
	import { iconsOf } from '$lib/math/charts';
	import { SURVEYS, type DataTable } from '$lib/math/data';
	import Icon from '$lib/widgets/Icon.svelte';

	/**
	 * A pictogram: one row per category, with its picture and name, then one icon per `scale` things; when 1 icon = 2,
	 * an odd count ends with half an icon. The key says what an icon is worth in words. With `labels`, the running count
	 * is written under each icon. With `edit`, row `edit.row` shows `edit.value` icons instead of its count, to be built.
	 */
	let {
		table,
		scale,
		labels = false,
		edit = null,
		title = true,
		compact = false
	}: { table: DataTable; scale: 1 | 2; labels?: boolean; edit?: { row: number; value: number } | null; title?: boolean; compact?: boolean } = $props();

	const survey = $derived(SURVEYS[table.survey]);
	const keyIcon = $derived(survey.categories[table.rows[0].category].icon);

	function cells(row: number, count: number) {
		const n = edit?.row === row ? edit.value * scale : count;
		const { whole, half } = iconsOf(n, scale);
		const out = Array.from({ length: whole }, (_, i) => ({ half: false, total: (i + 1) * scale }));
		if (half) out.push({ half: true, total: n });
		return out;
	}
</script>

<figure class={['pict', { compact, building: edit }]}>
	{#if title}<figcaption>{survey.title}</figcaption>{/if}
	<table>
		<tbody>
			{#each table.rows as row, i (row.category)}
				{@const c = survey.categories[row.category]}
				<tr class={{ editing: edit?.row === i }}>
					<th scope="row"><span class="name"><Icon id={c.icon} size={compact ? '1.5rem' : '1.7rem'} /> {c.many}</span></th>
					<td>
						<span class="icons" role="img" aria-label="{c.many}: {cells(i, row.count).length} dibujos">
							{#each cells(i, row.count) as cell, k (k)}
								<span class="cell">
									<span class={['pic', { half: cell.half }]}><Icon id={c.icon} size="100%" seed={k + 1} /></span>
									{#if labels}<span class="label">{cell.total}</span>{/if}
								</span>
							{/each}
						</span>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
	<p class="key">
		<span class="pic small"><Icon id={keyIcon} size="100%" /></span>
		{#if scale === 1}
			Cada dibujo es 1.
		{:else}
			Cada dibujo vale 2.
			<span class="pic small half"><Icon id={keyIcon} size="100%" /></span>
			Medio dibujo vale 1.
		{/if}
	</p>
</figure>

<style>
	.pict {
		margin: 0;
		background: #fff;
		border: 2px solid var(--ink, #222);
		border-radius: 1rem;
		padding: 0.5rem 0.75rem;
		max-width: 100%;
		box-sizing: border-box;
		font-size: clamp(0.95rem, 3cqi, 1.15rem);
	}
	figcaption {
		font-weight: 700;
		text-align: center;
		padding-bottom: 0.3rem;
	}
	table {
		border-collapse: collapse;
	}
	th,
	td {
		border-bottom: 2px solid var(--grid);
		padding: 0.15rem 0.4rem;
		text-align: left;
		vertical-align: middle;
	}
	th {
		font-weight: 600;
		border-right: 2px solid var(--ink, #222);
	}
	.name {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		white-space: nowrap;
	}
	td {
		min-width: clamp(4rem, 16cqi, 10rem);
	}
	.icons {
		display: flex;
		align-items: flex-start;
		gap: 0.15rem;
		min-height: 2rem;
	}
	.cell {
		display: inline-flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.pic {
		display: inline-block;
		width: clamp(1.2rem, 3.2cqi, 1.6rem);
		height: clamp(1.2rem, 3.2cqi, 1.6rem);
		overflow: hidden;
		flex: none;
	}
	.pic :global(svg) {
		width: clamp(1.2rem, 3.2cqi, 1.6rem) !important;
		height: clamp(1.2rem, 3.2cqi, 1.6rem) !important;
	}
	.pic.half {
		width: calc(clamp(1.2rem, 3.2cqi, 1.6rem) / 2);
		border-right: 2px dashed var(--ink, #222);
	}
	.pic.small,
	.pic.small :global(svg) {
		width: 1.5rem !important;
		height: 1.5rem !important;
		vertical-align: middle;
	}
	.pic.small.half {
		width: 0.75rem !important;
	}
	.label {
		align-self: center;
		line-height: 1;
		font-family: var(--digits);
		font-size: 0.85rem;
		font-weight: 700;
		color: var(--warn);
	}
	.building th {
		font-size: 0.9em;
	}
	.editing {
		background: var(--warn-soft);
	}
	.key {
		margin: 0.4rem 0 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem;
		font-size: 0.95em;
	}
	.compact th,
	.compact td {
		padding: 0.1rem 0.3rem;
	}
	/* Phone portrait: a long name goes onto two lines, so seven icons still fit. */
	@container (max-width: 480px) {
		.name {
			white-space: normal;
			line-height: 1.1;
		}
		th,
		td {
			padding: 0.1rem 0.25rem;
		}
	}
	/* Phone landscape: no title, smaller pictures, so the question and the answer stay on screen. */
	@media (max-height: 500px) {
		.pict {
			font-size: 0.9rem;
			padding: 0.2rem 0.4rem;
		}
		figcaption {
			display: none;
		}
		.pic,
		.pic :global(svg) {
			width: 1.1rem !important;
			height: 1.1rem !important;
		}
		.pic.half {
			width: 0.55rem !important;
		}
		.label {
			font-size: 0.7rem;
		}
		.icons {
			min-height: 1.2rem;
		}
		.name :global(svg) {
			width: 1.2rem !important;
			height: 1.2rem !important;
		}
		th,
		td {
			padding: 0 0.3rem;
		}
		.key {
			margin-top: 0.1rem;
		}
		th,
		td {
			padding: 0.1rem 0.3rem;
		}
	}
</style>
