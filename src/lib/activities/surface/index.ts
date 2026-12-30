import { defineActivity } from '$lib/engine/view';
import { surface } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const surfaceEntry = defineActivity(surface, { Practice, Demo, CheckIn });
