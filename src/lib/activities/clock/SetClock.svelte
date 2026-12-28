<script lang="ts">
	import { setHands, timeOf, type Hands } from '$lib/math/clock';
	import ClockFace from './ClockFace.svelte';

	/**
	 * Setting a clock: a tap on a number points the chosen hand (`which`) at it. Like a real clock, the
	 * hour hand moves on with the minutes, so at y media it sits between two numbers.
	 */
	let {
		answer = $bindable(null),
		which,
		reveal,
		guided = false,
		locked = false
	}: { answer?: Hands | null; which: 'hour' | 'minute'; reveal?: Hands; guided?: boolean; locked?: boolean } = $props();

	// svelte-ignore state_referenced_locally
	const start = answer ? timeOf(answer) : { h: 12, m: 0 };
	let hour = $state(start.h);
	let minuteAt = $state(start.m === 0 ? 12 : start.m / 5);

	const shown = $derived(reveal ?? setHands(hour, minuteAt));

	function tap(n: number) {
		if (which === 'hour') hour = n;
		else minuteAt = n;
		answer = setHands(hour, minuteAt);
	}
</script>

<ClockFace hands={shown} {guided} ontap={tap} {locked} size="var(--set-clock, max(240px, min(19rem, 88cqb)))" label="reloj para poner la hora" />
