import { defineActivity } from '$lib/engine/view';
import { symmetry } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const symmetryEntry = defineActivity(symmetry, { Practice, Demo, CheckIn });
