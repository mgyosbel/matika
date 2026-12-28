import { defineActivity } from '$lib/engine/view';
import { placeValue } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const placeValueEntry = defineActivity(placeValue, { Practice, Demo, CheckIn });
