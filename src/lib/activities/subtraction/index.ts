import { defineActivity } from '$lib/engine/view';
import { subtraction } from './activity';
import Demo from './Demo.svelte';
import PaperAnswer from './PaperAnswer.svelte';
import Practice from './Practice.svelte';

export const subtractionEntry = defineActivity(subtraction, { Practice, Demo, CheckIn: PaperAnswer });
