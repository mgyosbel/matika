<script lang="ts">
	import { columnText } from './activity';

	/**
	 * paid − price written in columns, as in the notebook: whole euros with units under units, or with
	 * céntimos (comma under comma) when either amount has céntimos. `shown` result digits are written,
	 * from the right (all with `shown` = Infinity, none with 0).
	 */
	let { price, paid, shown = 0 }: { price: number; paid: number; shown?: number } = $props();

	const c = $derived(columnText(price, paid));
	const width = $derived(Math.max(c.top.length, c.bottom.length + 1, c.result.length));
	const pad = (s: string) => s.padStart(width, ' ').split('');
	/** The result's characters, with the digits not yet worked out left blank (the comma counts with its digit). */
	const result = $derived.by(() => {
		const chars = pad(c.result);
		let digits = 0;
		return chars
			.map((ch, i) => ({ ch, i }))
			.reverse()
			.map(({ ch }) => {
				if (/\d/.test(ch)) digits++;
				return digits > shown || (ch === ',' && digits >= shown) ? ' ' : ch;
			})
			.reverse();
	});
	const bottom = $derived(['−', ...pad(c.bottom).slice(1)]);
</script>

<div class="sum" role="img" aria-label="{c.top} menos {c.bottom}{c.unit === '€' ? ' euros' : ''}">
	<div class="row">{#each pad(c.top) as ch, i (i)}<span>{ch}</span>{/each}<span class="unit">{c.unit}</span></div>
	<div class="row">{#each bottom as ch, i (i)}<span>{ch}</span>{/each}<span class="unit">{c.unit}</span></div>
	<div class="row line">{#each result as ch, i (i)}<span>{ch}</span>{/each}<span class="unit">{shown ? c.unit : ''}</span></div>
</div>

<style>
	.sum {
		font-family: var(--digits, monospace);
		font-weight: 700;
		font-size: clamp(1.6rem, min(7cqi, 14cqb), 2.6rem);
		line-height: 1.25;
	}
	.row {
		display: flex;
		justify-content: flex-end;
	}
	.row span {
		display: inline-block;
		width: 0.7em;
		text-align: center;
		white-space: pre;
	}
	.row .unit {
		width: 1.2em;
	}
	.line {
		border-top: 3px solid var(--ink, #222);
		min-height: 1.25em;
	}
	@media (max-height: 500px) {
		.sum {
			font-size: clamp(1.4rem, 9vh, 2rem);
		}
	}
</style>
