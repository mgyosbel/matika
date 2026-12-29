<script lang="ts">
	import { BIG_PLACE_CODES, bigDigitAt, bigDigitsOf, formatBig } from '$lib/math/big-numbers';

	/**
	 * Place-value table grouped into triads (Millones | Millares | Unidades)
	 * with codes CMM..U. Colour-blind-safe: thick group borders, period headers,
	 * and a solid outline + marker triangle for any highlighted place.
	 */
	let {
		nums,
		highlight,
		showWords = false
	}: {
		nums: number[];
		highlight?: number;
		showWords?: boolean;
	} = $props();

	const maxDigits = $derived(Math.max(...nums.map((n) => bigDigitsOf(n)), highlight !== undefined ? highlight + 1 : 0));
	const totalCols = $derived(maxDigits > 6 ? 9 : 6);
	const groups = $derived(
		totalCols === 9
			? [
					{ key: 'millones', label: 'Millones', places: [8, 7, 6] },
					{ key: 'millares', label: 'Millares', places: [5, 4, 3] },
					{ key: 'unidades', label: 'Unidades', places: [2, 1, 0] }
				]
			: [
					{ key: 'millares', label: 'Millares', places: [5, 4, 3] },
					{ key: 'unidades', label: 'Unidades', places: [2, 1, 0] }
				]
	);
	const places = $derived(groups.flatMap((g) => g.places));
	const hasDigitAt = (n: number, place: number) => place < bigDigitsOf(n);
</script>

<div class="table-wrap">
	<table class="pv-table" aria-label="Tabla de valor posicional">
		<thead>
			<tr class="periods">
				{#each groups as g, gi (g.key)}
					<th colspan="3" class={['period', g.key, { 'group-sep': gi > 0 }]}>{g.label}</th>
				{/each}
			</tr>
			<tr class="codes">
				{#each places as p, idx (p)}
					<th
						scope="col"
						class={[
							'code',
							{
								'group-sep': idx > 0 && idx % 3 === 0,
								hl: highlight === p
							}
						]}
					>
						{#if highlight === p}<span class="arrow" aria-hidden="true">&#x25BC;</span>{/if}{BIG_PLACE_CODES[p]}
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each nums as n, ri (ri)}
				<tr>
					{#each places as p, idx (p)}
						<td
							class={[
								'cell',
								{
									'group-sep': idx > 0 && idx % 3 === 0,
									hl: highlight === p,
									empty: !hasDigitAt(n, p)
								}
							]}
						>
							{hasDigitAt(n, p) ? bigDigitAt(n, p) : ''}
						</td>
					{/each}
				</tr>
				{#if showWords}
					<tr class="formatted-row">
						<td colspan={totalCols}>{formatBig(n)}</td>
					</tr>
				{/if}
			{/each}
		</tbody>
	</table>
</div>

<style>
	.table-wrap {
		width: 100%;
		max-width: 34rem;
	}
	.pv-table {
		width: 100%;
		border-collapse: collapse;
		table-layout: fixed;
		background: #fff;
		border: 2.5px solid var(--ink);
		box-shadow: 3px 3px 0 var(--ink);
	}
	.period {
		padding: 0.22rem 0.15rem;
		font-size: clamp(0.68rem, 2.5cqi, 0.95rem);
		font-weight: 700;
		text-align: center;
		border-bottom: 2px solid var(--ink);
		letter-spacing: 0.01em;
	}
	.period.millones {
		background: #ede4f7;
	}
	.period.millares {
		background: #e1f2e7;
	}
	.period.unidades {
		background: #e2ecfb;
	}
	.code {
		padding: 0.2rem 0.05rem;
		font-family: var(--digits);
		font-size: clamp(0.58rem, 2.2cqi, 0.85rem);
		font-weight: 700;
		text-align: center;
		border-bottom: 2px solid var(--ink);
		border-right: 1px dashed var(--grid);
		color: var(--ink);
		position: relative;
		white-space: nowrap;
	}
	.code:last-child,
	.cell:last-child {
		border-right: none;
	}
	.cell {
		padding: clamp(0.25rem, 1.4cqb, 0.65rem) 0.05rem;
		font-family: var(--digits);
		font-size: clamp(1rem, 4.4cqi, 1.85rem);
		font-weight: 700;
		text-align: center;
		line-height: 1.1;
		border-right: 1px dashed var(--grid);
		border-top: 1px solid var(--grid);
	}
	.cell.empty {
		background: #f6f6f2;
	}
	.group-sep {
		border-left: 3px solid var(--ink);
	}
	.code.hl {
		background: #ffe27a;
		outline: 2.5px solid var(--ink);
		outline-offset: -2.5px;
	}
	.cell.hl {
		background: #fff3b8;
		outline: 2.5px solid var(--ink);
		outline-offset: -2.5px;
	}
	.arrow {
		display: block;
		font-size: 0.55rem;
		line-height: 0.9;
	}
	.formatted-row td {
		padding: 0.15rem 0.4rem;
		text-align: center;
		font-family: var(--digits);
		font-size: clamp(0.95rem, 3.6cqi, 1.25rem);
		font-weight: 700;
		border-top: 1px solid var(--grid);
		color: var(--pencil);
	}
	@media (max-height: 500px) {
		.period {
			padding: 0.12rem 0.1rem;
			font-size: 0.68rem;
		}
		.code {
			padding: 0.12rem 0.05rem;
			font-size: 0.62rem;
		}
		.cell {
			padding: 0.18rem 0.05rem;
			font-size: 1.15rem;
		}
	}
</style>
