<script lang="ts">
	import { SEASONS, MONTHS } from '$lib/math/calendar';

	/** The four seasons with the date each starts around; the first `shown` are visible. */
	let { shown = 4 }: { shown?: number } = $props();
</script>

<ol class="seasons" aria-label="Estaciones del año">
	{#each SEASONS as s, i (s.name)}
		<li class={['season', { hidden: i >= shown }]}>
			<span class="name">{s.name}</span>
			<span class="from">alrededor del {s.start[0]} de {MONTHS[s.start[1] - 1]}</span>
		</li>
	{/each}
</ol>

<style>
	.seasons {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 10rem));
		justify-content: center;
		gap: 0.4rem;
		width: min(100%, 21rem);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.season {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding: 0.15rem 0.4rem;
		background: #fff;
		border: 2px solid var(--ink, #222);
		border-radius: 0.6rem;
		font-size: clamp(0.75rem, 1.8cqi, 0.95rem);
	}
	.name {
		font-weight: 700;
		font-size: 1.15em;
	}
	.hidden {
		visibility: hidden;
	}
	/* Short landscape phones: the four in one row. */
	@media (max-height: 500px) {
		.seasons {
			grid-template-columns: repeat(4, minmax(0, 8rem));
			width: min(100%, 34rem);
		}
	}
</style>
