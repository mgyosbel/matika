import { defineActivity } from '$lib/engine/view';
import { solidParts } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const solidPartsEntry = defineActivity(solidParts, { Practice, Demo, CheckIn });
