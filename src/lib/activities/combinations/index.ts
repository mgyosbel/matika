import { defineActivity } from '$lib/engine/view';
import { combinations } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const combinationsEntry = defineActivity(combinations, { Practice, Demo, CheckIn });
