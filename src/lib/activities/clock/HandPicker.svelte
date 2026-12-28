<script lang="ts">
	/** Chooses which hand the next tap on the clock moves; each button draws its hand, short and thick or long and thin. */
	let { which = $bindable('hour'), locked = false }: { which?: 'hour' | 'minute'; locked?: boolean } = $props();
</script>

<div class="pick" role="radiogroup" aria-label="aguja">
	<button class="btn hand" class:picked={which === 'hour'} role="radio" aria-checked={which === 'hour'} disabled={locked} onclick={() => (which = 'hour')}>
		<svg viewBox="0 0 60 20" aria-hidden="true"><line x1="6" y1="10" x2="34" y2="10" stroke="currentColor" stroke-width="8" stroke-linecap="round" /></svg>
		Aguja corta
	</button>
	<button class="btn hand" class:picked={which === 'minute'} role="radio" aria-checked={which === 'minute'} disabled={locked} onclick={() => (which = 'minute')}>
		<svg viewBox="0 0 60 20" aria-hidden="true"><line x1="4" y1="10" x2="56" y2="10" stroke="currentColor" stroke-width="3" stroke-linecap="round" /></svg>
		Aguja larga
	</button>
</div>

<style>
	.pick {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
	.hand {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		min-height: 44px;
		font-size: 1.05rem;
		padding: 0.3rem 0.7rem;
	}
	.hand svg {
		width: 2.6rem;
		flex: none;
	}
	.picked {
		background: #ffe27a;
	}
</style>
