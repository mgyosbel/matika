import { defineActivity } from '$lib/engine/view';
import { circle } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const circleEntry = defineActivity(circle, { Practice, Demo, CheckIn });
