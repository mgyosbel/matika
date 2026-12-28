import { defineActivity } from '$lib/engine/view';
import { problems } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const problemsEntry = defineActivity(problems, { Practice, Demo, CheckIn });
