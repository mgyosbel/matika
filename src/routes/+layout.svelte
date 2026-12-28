<script lang="ts">
	import '../app.css';
	import { restoreLearnerSettings } from '$lib/progress/device';

	let { children } = $props();

	restoreLearnerSettings();
</script>

{@render children()}
