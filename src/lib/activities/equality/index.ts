import { defineActivity } from '$lib/engine/view';
import { equality } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const equalityEntry = defineActivity(equality, { Practice, Demo, CheckIn });
