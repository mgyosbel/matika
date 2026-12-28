import { defineActivity } from '$lib/engine/view';
import { groups } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const groupsEntry = defineActivity(groups, { Practice, Demo, CheckIn });
