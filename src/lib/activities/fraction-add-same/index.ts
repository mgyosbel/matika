import { defineActivity } from '$lib/engine/view';
import { fractionAddSame } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const fractionAddSameEntry = defineActivity(fractionAddSame, { Practice, Demo, CheckIn });
