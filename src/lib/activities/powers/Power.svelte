<script lang="ts">
	import { numberWord } from '$lib/math/place-value';
	import { readPower } from '$lib/math/powers';

	/** bᵉ with a real superscript, read aloud as «cuatro al cuadrado»; `e` null leaves the exponent as a box to fill. */
	let { b, e }: { b: number; e: number | null } = $props();

	const label = $derived(e === null ? `${numberWord(b)} elevado a cuánto` : readPower(b, e));
</script>

<span class="power" role="img" aria-label={label}
	><span aria-hidden="true">{b}<sup class={{ q: e === null }}>{e ?? '?'}</sup></span></span
>

<style>
	.power {
		white-space: nowrap;
	}
	sup {
		font-size: 0.6em;
		line-height: 0;
		vertical-align: 0.9em;
		margin-left: 0.05em;
	}
</style>
