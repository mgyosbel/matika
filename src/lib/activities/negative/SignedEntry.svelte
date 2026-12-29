<script lang="ts">
	/**
	 * Signed integer entry Widget with a dedicated real-minus (−) toggle key.
	 * Tablet: 3 columns of 64 px keys (never shrunk).
	 * Portrait phone: 4 columns of ≥48 px keys.
	 * Short landscape phone: 4 columns of 44 px keys.
	 */
	let {
		text,
		unit,
		note,
		maxLength = 2,
		answer = $bindable(null),
		locked = false
	}: {
		text?: string;
		unit?: string;
		note?: string;
		maxLength?: number;
		answer?: number | null;
		locked?: boolean;
	} = $props();

	let digits = $state('');
	let isNegative = $state(false);

	const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '−', '0', '⌫'];

	const display = $derived.by(() => {
		if (digits === '') return isNegative ? '−' : '';
		const n = Number(digits);
		if (n === 0) return '0';
		return isNegative ? `−${digits}` : digits;
	});

	$effect(() => {
		if (digits === '') {
			answer = null;
			return;
		}
		const n = Number(digits);
		answer = n === 0 ? 0 : isNegative ? -n : n;
	});

	function press(k: string) {
		if (locked) return;
		if (k === '−') {
			if (digits !== '' && Number(digits) === 0) isNegative = false;
			else isNegative = !isNegative;
		} else if (k === '⌫') {
			if (digits.length > 0) digits = digits.slice(0, -1);
			else isNegative = false;
		} else if (digits.length < maxLength) {
			if (k === '0' && digits === '0') return;
			digits = digits === '0' ? k : digits + k;
			if (digits === '0') isNegative = false;
		}
	}
</script>

<div class="signed-entry">
	<div class="card">
		{#if note}<div class="note">{note}</div>{/if}
		<div class="readout">
			{#if text}<span>{text}</span>{/if}
			<span class="box" aria-live="polite">{display}</span>
			{#if unit}<span class="unit">{unit}</span>{/if}
		</div>
	</div>
	{#if !locked}
		<div class="pad">
			{#each keys as k (k)}
				<button
					class={['btn', 'key', { minus: k === '−', active: k === '−' && isNegative, erase: k === '⌫' }]}
					aria-label={k === '⌫' ? 'borrar' : k === '−' ? 'signo menos' : k}
					aria-pressed={k === '−' ? isNegative : undefined}
					onclick={() => press(k)}
				>
					{k}
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.signed-entry {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 2.5cqi, 1.3rem) clamp(0.8rem, 3cqi, 1.8rem);
	}
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}
	.note {
		color: var(--pencil);
		font-size: clamp(0.95rem, 3cqi, 1.15rem);
		font-weight: 700;
	}
	.readout {
		display: flex;
		align-items: baseline;
		gap: 0.35rem;
		font-family: var(--digits);
		font-size: clamp(1.5rem, 6cqi, 2.6rem);
		font-weight: 700;
		white-space: nowrap;
	}
	.box {
		display: inline-block;
		min-width: 2.2em;
		min-height: 1.25em;
		border-bottom: 3px dashed var(--ink);
		text-align: center;
		color: var(--ink);
	}
	.unit {
		font-size: 0.78em;
		color: var(--pencil);
	}
	.pad {
		display: grid;
		grid-template-columns: repeat(3, 64px);
		gap: 10px;
	}
	.key {
		font-family: var(--digits);
		font-size: 1.6rem;
		font-weight: 700;
		height: 64px;
		padding: 0;
		overflow: clip;
	}
	.key.minus {
		font-size: 2rem;
	}
	.key.minus.active {
		background: #ffe27a;
		border-width: 4px;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.pad {
			grid-template-columns: repeat(4, clamp(48px, 15cqi, 64px));
			gap: 8px;
		}
		.key {
			height: clamp(48px, 13cqi, 64px);
		}
	}
	@media (max-height: 500px) {
		.signed-entry {
			gap: 0.35rem 0.75rem;
		}
		.readout {
			font-size: 1.45rem;
		}
		.pad {
			grid-template-columns: repeat(4, 44px);
			gap: 5px;
		}
		.key {
			height: 44px;
			font-size: 1.35rem;
		}
		.key.minus {
			font-size: 1.65rem;
		}
	}
</style>
