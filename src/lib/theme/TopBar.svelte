<script lang="ts">
	import BackButton from './BackButton.svelte';

	/** `progress` is the fraction done, from 0 to 1. */
	let { href, label, progress }: { href: string; label: string; progress: number } = $props();
</script>

<div class="top-bar">
	<BackButton {href} {label} inline />
	<div class="progress"><span style:width="{progress * 100}%"></span></div>
</div>

<style>
	.top-bar {
		display: flex;
		align-items: center;
		gap: 1rem;
		width: 100%;
	}
	.progress {
		flex: 1;
		min-width: 0;
		height: 14px;
		border: 2.5px solid var(--ink);
		border-radius: 10px;
		background: #fff;
		overflow: hidden;
	}
	.progress span {
		display: block;
		height: 100%;
		background: #ffe27a;
		transition: width 0.4s;
	}
	/* Short landscape phones: a slimmer back button leaves room for the Step (still a 44 px target). */
	@media (max-height: 500px) {
		.top-bar :global(.btn) {
			padding-block: 0.1rem;
			min-height: 44px;
		}
	}
</style>
