<script lang="ts">
	import { goto } from '$app/navigation';
	import { base } from '$app/paths';
	import { unitS6 } from '$lib/content/s6';
	import LessonRunner from '$lib/engine/LessonRunner.svelte';
	import { resumeStep } from '$lib/progress/progress';
	import { currentLearnerId, progressStore } from '$lib/progress/device';

	const learnerId = currentLearnerId();
	const store = progressStore();
	// A Bookmark marks a Lesson left mid-way, so only start saving one after the first Attempt.
	let bookmarking = false;

	const ready = (async () => {
		if (!learnerId) {
			await goto(`${base}/`, { replaceState: true });
			return null;
		}
		const lessonId = unitS6(0).lessons[0].id;
		const resume = resumeStep(await store.bookmark({ learnerId, unitId: 's6', lessonId }), Date.now());
		const seed = resume?.seed ?? Date.now();
		bookmarking = resume !== null;
		return { unit: unitS6(seed), seed, start: resume?.step ?? 0 };
	})();

</script>

{#await ready then r}
	{#if r && learnerId}
		{@const lesson = r.unit.lessons[0]}
		{@const ids = { learnerId, unitId: r.unit.id, lessonId: lesson.id }}
		<LessonRunner
			{lesson}
			start={r.start}
			onstep={(step) => bookmarking && store.saveBookmark({ ...ids, step, seed: r.seed, savedAt: Date.now() })}
			onattempt={(a) => {
				store.recordAttempt({ ...ids, ...a, at: Date.now() });
				if (!bookmarking) store.saveBookmark({ ...ids, step: a.step, seed: r.seed, savedAt: Date.now() });
				bookmarking = true;
			}}
			oncomplete={() => store.completeLesson({ ...ids, at: Date.now() })}
		/>
	{/if}
{/await}
