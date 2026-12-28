<script lang="ts">
	import { goto } from '$app/navigation';
	import { base } from '$app/paths';
	import { activityEntry } from '$lib/activities/registry';
	import { BUILT } from '$lib/content/built';
	import { skillTree, unitPath } from '$lib/curriculum/map';
	import { lessonsPlayable } from '$lib/curriculum/status';
	import LessonRunner from '$lib/engine/LessonRunner.svelte';
	import { resumeStep, type LessonRef } from '$lib/progress/progress';
	import { progressStore, requireLearner } from '$lib/progress/device';
	import BackButton from '$lib/theme/BackButton.svelte';

	let { data } = $props();

	const store = progressStore();
	// A Bookmark marks a Lesson left mid-way, so only start saving one after the first Attempt.
	let bookmarking = false;

	const load = async (unitId: string, lessonId: string, index: number) => {
		const learnerId = await requireLearner();
		if (!learnerId) return null;
		const { statuses } = await skillTree(store, learnerId, Date.now());
		if (!lessonsPlayable(statuses[unitId])) {
			await goto(`${base}${unitPath(unitId)}`, { replaceState: true });
			return null;
		}
		const built = BUILT[unitId];
		const { activity, view } = activityEntry(built.activity.id);
		const ref: LessonRef = { learnerId, unitId, lessonId };
		const resume = resumeStep(await store.bookmark(ref), Date.now());
		const seed = resume?.seed ?? Date.now();
		bookmarking = resume !== null;
		return { activity, view, ref, lesson: built.unit(seed).lessons[index], seed, start: resume?.step ?? 0 };
	};
	let ready = $derived(load(data.unitId, data.lessonId, data.index));

	function saveBookmark(ref: LessonRef, seed: number, step: number) {
		bookmarking = true;
		store.saveBookmark({ ...ref, step, seed, savedAt: Date.now() });
	}
</script>

<BackButton href={unitPath(data.unitId)} label="Lecciones" />
{#await ready then r}
	{#if r}
		{#key r}
			<LessonRunner
				activity={r.activity}
				view={r.view}
				lesson={r.lesson}
				exit={unitPath(data.unitId)}
				start={r.start}
				onstep={(step) => bookmarking && saveBookmark(r.ref, r.seed, step)}
				onattempt={(a) => {
					store.recordAttempt({ ...r.ref, ...a, at: Date.now() });
					if (!bookmarking) saveBookmark(r.ref, r.seed, a.step);
				}}
				oncomplete={() => store.completeLesson({ ...r.ref, at: Date.now() })}
			/>
		{/key}
	{/if}
{/await}
