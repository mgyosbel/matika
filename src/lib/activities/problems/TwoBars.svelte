<script lang="ts">
	import { twoStepModels, type TwoStep } from '$lib/math/two-step';
	import BarModel from './BarModel.svelte';

	/**
	 * The two linked bar models of a two-step story, captioned Paso 1 and Paso 2. The result of step 1 is the ? of
	 * the first bars and the start of the second; it shows `mid` (what the Learner typed) once known, else «paso 1».
	 */
	let { story, mid = null, reveal = false }: { story: TwoStep; mid?: number | null; reveal?: boolean } = $props();

	const models = $derived(twoStepModels(story));
</script>

<div class="two">
	<figure>
		<figcaption>Paso 1</figcaption>
		<BarModel model={models[0]} mid={mid === null ? '?' : String(mid)} {reveal} seed={3} width={300} row={38} />
	</figure>
	<figure>
		<figcaption>Paso 2</figcaption>
		<BarModel model={models[1]} mid={mid === null ? 'paso 1' : String(mid)} {reveal} seed={17} width={300} row={38} />
	</figure>
</div>

<style>
	.two {
		display: flex;
		justify-content: center;
		gap: 0.6rem;
		width: 100%;
	}
	figure {
		margin: 0;
		flex: 1 1 0;
		max-width: 15rem;
		min-width: 0;
	}
	figcaption {
		font-weight: 700;
		font-size: 0.95rem;
		line-height: 1.2;
		text-align: center;
	}
	@media (max-height: 500px) {
		figure {
			max-width: 10rem;
		}
		figcaption {
			font-size: 0.85rem;
		}
	}
</style>
