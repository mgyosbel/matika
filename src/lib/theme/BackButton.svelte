<script lang="ts">
	import { base } from '$app/paths';

	let { href, label }: { href: string; label: string } = $props();
</script>

<a class="back btn" href="{base}{href}">← {label}</a>

<style>
	.back {
		position: fixed;
		top: 1rem;
		left: 1rem;
		z-index: 10;
		text-decoration: none;
	}
</style>
