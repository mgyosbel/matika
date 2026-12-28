import { defineActivity } from '$lib/engine/view';
import { shapes } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const shapesEntry = defineActivity(shapes, { Practice, Demo, CheckIn });
