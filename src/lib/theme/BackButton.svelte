<script lang="ts">
	import { base } from '$app/paths';

	let { href, label, inline = false }: { href: string; label: string; inline?: boolean } = $props();
</script>

<a class="back btn" class:inline href="{base}{href}">← {label}</a>

<style>
	.back {
		position: fixed;
		top: 1rem;
		left: 1rem;
		z-index: 10;
		text-decoration: none;
	}
	.back.inline {
		position: static;
		flex-shrink: 0;
	}
</style>
