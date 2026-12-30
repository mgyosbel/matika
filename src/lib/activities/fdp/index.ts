import { defineActivity } from '$lib/engine/view';
import { fdp } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const fdpEntry = defineActivity(fdp, { Practice, Demo, CheckIn });
