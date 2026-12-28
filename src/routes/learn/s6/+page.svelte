<script lang="ts">
	import { unitS6 } from '$lib/content/s6';
	import LessonRunner from '$lib/engine/LessonRunner.svelte';

	const unit = unitS6();
</script>

<LessonRunner lesson={unit.lessons[0]} oncomplete={() => {}} />
