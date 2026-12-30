import { defineActivity } from '$lib/engine/view';
import { negative } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const negativeEntry = defineActivity(negative, { Practice, Demo, CheckIn });
