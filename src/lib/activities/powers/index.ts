import { defineActivity } from "$lib/engine/view";
import { powers } from "./activity";
import CheckIn from "./CheckIn.svelte";
import Demo from "./Demo.svelte";
import Practice from "./Practice.svelte";

export const powersEntry = defineActivity(powers, {
  Practice,
  Demo,
  CheckIn,
});
