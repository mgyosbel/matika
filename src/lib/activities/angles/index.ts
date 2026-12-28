import { defineActivity } from "$lib/engine/view";
import { angles } from "./activity";
import CheckIn from "./CheckIn.svelte";
import Demo from "./Demo.svelte";
import Practice from "./Practice.svelte";

export const anglesEntry = defineActivity(angles, { Practice, Demo, CheckIn });
