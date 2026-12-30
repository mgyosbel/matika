<script lang="ts">
	import { ROMAN_SYMBOLS } from '$lib/math/roman';

	/**
	 * Tactile Roman numeral builder pad: I, V, X, L, C, D, M and ⌫.
	 * Allows typing up to `maxLength` symbols (so Learners can enter e.g. IIII or VV and get diagnosed).
	 */
	let {
		answer = $bindable(null),
		locked = false,
		maxLength = 10,
		note
	}: {
		answer?: string | null;
		locked?: boolean;
		maxLength?: number;
		note?: string;
	} = $props();

	let typed = $state('');

	$effect(() => {
		answer = typed === '' ? null : typed;
	});

	function press(k: string) {
		if (locked) return;
		if (k === '⌫') typed = typed.slice(0, -1);
		else if (typed.length < maxLength) typed += k;
	}
</script>

<div class="roman-entry">
	<div class="display">
		{#if note}<div class="note">{note}</div>{/if}
		<div class="box" aria-label="Número romano escrito">{typed || '\u00A0'}</div>
	</div>
	{#if !locked}
		<div class="pad" role="group" aria-label="Teclas de números romanos">
			{#each ROMAN_SYMBOLS as s (s.symbol)}
				<button class="btn key" onclick={() => press(s.symbol)} aria-label={s.symbol}>{s.symbol}</button>
			{/each}
			<button class="btn key erase" onclick={() => press('⌫')} aria-label="borrar">⌫</button>
		</div>
	{/if}
</div>

<style>
	.roman-entry {
		flex: 1 1 0;
		min-width: min-content;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 2.5cqi, 1.1rem) 1.5rem;
	}
	.display {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}
	.note {
		color: var(--pencil);
		font-size: 1rem;
		text-align: center;
	}
	.box {
		font-family: Georgia, 'Times New Roman', serif;
		font-size: clamp(1.6rem, 6.5cqi, 2.6rem);
		font-weight: 700;
		letter-spacing: 0.08em;
		min-width: 5.5em;
		border-bottom: 3px dashed var(--ink);
		text-align: center;
		line-height: 1.25;
		white-space: nowrap;
	}
	.pad {
		display: grid;
		grid-template-columns: repeat(4, 64px);
		gap: 10px;
	}
	.key {
		font-family: Georgia, 'Times New Roman', serif;
		font-size: 1.5rem;
		font-weight: 700;
		padding: 0;
		height: 64px;
		min-width: 44px;
	}
	.erase {
		font-family: var(--digits);
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.pad {
			grid-template-columns: repeat(4, clamp(48px, 18cqi, 64px));
			gap: 8px;
		}
		.key {
			height: clamp(48px, 15cqi, 58px);
		}
		.box {
			min-width: 4.5em;
			font-size: 1.9rem;
		}
	}
	@media (max-height: 500px) {
		.roman-entry {
			gap: 0.35rem 0.9rem;
		}
		.pad {
			grid-template-columns: repeat(4, 44px);
			gap: 6px;
		}
		.key {
			height: 44px;
			font-size: 1.2rem;
		}
		.box {
			font-size: 1.55rem;
			min-width: 4.2em;
		}
	}
</style>
