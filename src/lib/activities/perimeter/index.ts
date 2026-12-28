import { defineActivity } from '$lib/engine/view';
import { perimeterActivity } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const perimeterEntry = defineActivity(perimeterActivity, { Practice, Demo, CheckIn });
