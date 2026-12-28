import { defineActivity } from '$lib/engine/view';
import { polygons } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const polygonsEntry = defineActivity(polygons, { Practice, Demo, CheckIn });
