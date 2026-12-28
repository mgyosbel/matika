import { error, redirect } from '@sveltejs/kit';
import { base } from '$app/paths';
import { BUILT } from '$lib/content/built';
import { topicOf } from '$lib/curriculum/catalogue';
import { unitPath } from '$lib/curriculum/map';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () =>
	Object.entries(BUILT)
		.filter(([, b]) => b.checkIn)
		.map(([unit]) => ({ topic: topicOf(unit)!.slug, unit }));

export const load: PageLoad = ({ params }) => {
	if (!BUILT[params.unit] || topicOf(params.unit)?.slug !== params.topic) error(404);
	// A Unit without a Reto yet: back to its Lessons.
	if (!BUILT[params.unit].checkIn) redirect(307, `${base}${unitPath(params.unit)}`);
	return { unitId: params.unit };
};
