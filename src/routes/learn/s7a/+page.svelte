<script lang="ts">
	import { unitS7a } from '$lib/content/s7a';
	import LessonRunner from '$lib/engine/LessonRunner.svelte';
	import type { Lesson } from '$lib/engine/types';

	const unit = unitS7a();
	let lesson = $state<Lesson | null>(null);
</script>

{#if lesson}
	<LessonRunner {lesson} oncomplete={() => {}} />
{:else}
	<main>
		<h1>{unit.title}</h1>
		<div class="path">
			{#each unit.lessons as l, i (l.id)}
				<button class="btn primary" onclick={() => (lesson = l)}>Lección {i + 1}: {l.title}</button>
			{/each}
		</div>
	</main>
{/if}

<style>
	main {
		max-width: 700px;
		margin: 0 auto;
		padding: 2rem;
		text-align: center;
	}
	.path {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.4rem;
		margin-top: 2rem;
	}
	.path button {
		width: 340px;
		font-size: 1.2rem;
		padding: 0.8rem;
	}
</style>
