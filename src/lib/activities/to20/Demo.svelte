<script lang="ts">
	import AddDemo from '../addition/Demo.svelte';
	import SubDemo from '../sub10/Demo.svelte';
	import type { To20Demo } from './activity';

	let { widget: w, ondone }: { widget: To20Demo; ondone: () => void } = $props();
</script>

{#if w.op === 'add'}
	<AddDemo widget={w.widget} {ondone} />
{:else}
	<SubDemo widget={w.widget} {ondone} />
{/if}
