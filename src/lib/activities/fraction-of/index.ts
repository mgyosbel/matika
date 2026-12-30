import { defineActivity } from '$lib/engine/view';
import { fractionOf } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const fractionOfEntry = defineActivity(fractionOf, { Practice, Demo, CheckIn });
