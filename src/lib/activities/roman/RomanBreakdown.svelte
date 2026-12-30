<script lang="ts">
	import { explainRomanParts, ROMAN_VALUE, toRoman, type RomanSymbol } from '$lib/math/roman';

	/**
	 * Shows a Roman numeral split into its additive and subtractive chunks.
	 * Colour-blind-safe: subtractive pairs carry a dashed frame, bold «resta» label and the explicit difference (e.g. 5 − 1).
	 */
	let { n }: { n: number } = $props();

	const parts = $derived(explainRomanParts(n));
	const roman = $derived(toRoman(n));

	function detail(part: ReturnType<typeof explainRomanParts>[number]): string {
		if (part.kind === 'subtract') {
			const a = ROMAN_VALUE[part.roman[0] as RomanSymbol];
			const b = ROMAN_VALUE[part.roman[1] as RomanSymbol];
			return `${b} − ${a} = ${part.value}`;
		}
		return `${part.value}`;
	}
</script>

<div class="breakdown">
	<div class="headline">
		<span class="roman">{roman}</span>
		<span class="eq">=</span>
		<span class="num">{n}</span>
	</div>
	<div class="chunks">
		{#each parts as part, i (i)}
			{#if i > 0}<span class="plus" aria-hidden="true">+</span>{/if}
			<div class={['chunk', part.kind]}>
				<span class="part-roman">{part.roman}</span>
				<span class="part-val">{detail(part)}</span>
				{#if part.kind === 'subtract'}<span class="badge">resta</span>{/if}
			</div>
		{/each}
	</div>
</div>

<style>
	.breakdown {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 2cqb, 0.85rem);
		padding: 0.65rem 0.9rem;
		border: 2.5px solid var(--ink);
		border-radius: 14px;
		background: #fffdf4;
		box-shadow: 3px 3px 0 var(--ink);
	}
	.headline {
		display: flex;
		align-items: baseline;
		gap: 0.45rem;
	}
	.roman {
		font-family: Georgia, 'Times New Roman', serif;
		font-size: clamp(1.5rem, min(6cqi, 7cqb), 2.4rem);
		font-weight: 700;
		letter-spacing: 0.08em;
	}
	.eq {
		color: var(--pencil);
		font-size: clamp(1.2rem, 4cqi, 1.8rem);
	}
	.num {
		font-family: var(--digits);
		font-size: clamp(1.5rem, min(6cqi, 7cqb), 2.4rem);
		font-weight: 700;
	}
	.chunks {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.35rem;
	}
	.plus {
		font-family: var(--digits);
		font-size: 1.2rem;
		font-weight: 700;
		color: var(--pencil);
	}
	.chunk {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0.25rem 0.55rem;
		border: 2px solid var(--ink);
		border-radius: 10px;
		background: #fff;
		line-height: 1.1;
	}
	.chunk.subtract {
		border-style: dashed;
		border-width: 2.5px;
		background: #fff2db;
	}
	.part-roman {
		font-family: Georgia, 'Times New Roman', serif;
		font-size: clamp(1.1rem, 4cqi, 1.5rem);
		font-weight: 700;
		letter-spacing: 0.06em;
	}
	.part-val {
		font-family: var(--digits);
		font-size: clamp(0.8rem, 2.8cqi, 1rem);
		color: var(--pencil);
		white-space: nowrap;
	}
	.badge {
		font-size: 0.7rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--ink);
		margin-top: 0.1rem;
	}
</style>
