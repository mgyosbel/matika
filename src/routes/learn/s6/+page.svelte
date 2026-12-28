<script lang="ts">
	import { goto } from '$app/navigation';
	import { base } from '$app/paths';
	import { unitS6 } from '$lib/content/s6';
	import LessonRunner from '$lib/engine/LessonRunner.svelte';
	import { resumeStep, type LessonRef } from '$lib/progress/progress';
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
		const { id: unitId, lessons } = unitS6(0);
		const ref: LessonRef = { learnerId, unitId, lessonId: lessons[0].id };
		const resume = resumeStep(await store.bookmark(ref), Date.now());
		const seed = resume?.seed ?? Date.now();
		bookmarking = resume !== null;
		return { ref, lesson: unitS6(seed).lessons[0], seed, start: resume?.step ?? 0 };
	})();

	function saveBookmark(ref: LessonRef, seed: number, step: number) {
		bookmarking = true;
		store.saveBookmark({ ...ref, step, seed, savedAt: Date.now() });
	}
</script>

{#await ready then r}
	{#if r}
		<LessonRunner
			lesson={r.lesson}
			start={r.start}
			onstep={(step) => bookmarking && saveBookmark(r.ref, r.seed, step)}
			onattempt={(a) => {
				store.recordAttempt({ ...r.ref, ...a, at: Date.now() });
				if (!bookmarking) saveBookmark(r.ref, r.seed, a.step);
			}}
			oncomplete={() => store.completeLesson({ ...r.ref, at: Date.now() })}
		/>
	{/if}
{/await}
