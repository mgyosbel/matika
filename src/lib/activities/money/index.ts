import { defineActivity } from '$lib/engine/view';
import { money } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const moneyEntry = defineActivity(money, { Practice, Demo, CheckIn });
