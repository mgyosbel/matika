import { defineActivity } from '$lib/engine/view';
import { instructions } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const instructionsEntry = defineActivity(instructions, { Practice, Demo, CheckIn });
