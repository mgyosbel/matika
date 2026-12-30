<script lang="ts">
	import type { Dir } from '$lib/math/instructions';

	/** Crisp inline SVG directional arrow (no device emoji). */
	let {
		dir,
		size = '1.25em',
		stroke = 'currentColor',
		label
	}: {
		dir: Dir;
		size?: string;
		stroke?: string;
		label?: string;
	} = $props();

	const ROT: Record<Dir, number> = {
		up: -90,
		right: 0,
		down: 90,
		left: 180
	};
</script>

<svg class="arrow" viewBox="0 0 24 24" width={size} height={size} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
	<g transform="rotate({ROT[dir]} 12 12)">
		<path d="M4 12 H19 M13 6 L19.5 12 L13 18" fill="none" {stroke} stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
	</g>
</svg>

<style>
	.arrow {
		display: inline-block;
		vertical-align: middle;
		flex: none;
	}
</style>
