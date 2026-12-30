import { defineActivity } from '$lib/engine/view';
import { areaActivity } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const areaEntry = defineActivity(areaActivity, { Practice, Demo, CheckIn });
