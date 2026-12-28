import { error } from '@sveltejs/kit';
import { BUILT } from '$lib/content/built';
import { topicOf } from '$lib/curriculum/catalogue';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () =>
	Object.entries(BUILT)
		.filter(([, b]) => b.checkIn)
		.map(([unit]) => ({ topic: topicOf(unit)!.slug, unit }));

export const load: PageLoad = ({ params }) => {
	if (!BUILT[params.unit]?.checkIn || topicOf(params.unit)?.slug !== params.topic) error(404);
	return { unitId: params.unit };
};
