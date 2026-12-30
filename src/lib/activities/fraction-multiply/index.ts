import { defineActivity } from '$lib/engine/view';
import { fractionMultiply } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const fractionMultiplyEntry = defineActivity(fractionMultiply, { Practice, Demo, CheckIn });
