import { defineActivity } from '$lib/engine/view';
import { fractionAddUnlike } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const fractionAddUnlikeEntry = defineActivity(fractionAddUnlike, { Practice, Demo, CheckIn });
