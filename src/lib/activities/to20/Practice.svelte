<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import AddPractice from '../addition/Practice.svelte';
	import SubPractice from '../sub10/Practice.svelte';
	import type { To20Problem } from './activity';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { problem: To20Problem; support: Support; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();
</script>

{#if p.op === 'add'}
	<AddPractice problem={p.problem} {support} {reveal} {locked} bind:answer />
{:else}
	<SubPractice problem={p.problem} {support} {reveal} {locked} bind:answer />
{/if}
