import { defineActivity } from '$lib/engine/view';
import { position } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const positionEntry = defineActivity(position, { Practice, Demo, CheckIn });
