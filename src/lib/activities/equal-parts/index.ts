import { defineActivity } from '$lib/engine/view';
import { equalParts } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const equalPartsEntry = defineActivity(equalParts, { Practice, Demo, CheckIn });
