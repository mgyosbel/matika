import { error } from '@sveltejs/kit';
import { BUILT } from '$lib/content/built';
import { lessonSlug, topicOf } from '$lib/curriculum/catalogue';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () =>
	Object.entries(BUILT).flatMap(([unit, b]) =>
		b.unit(0).lessons.map((l) => ({ topic: topicOf(unit)!.slug, unit, lesson: lessonSlug(unit, l.id) }))
	);

export const load: PageLoad = ({ params }) => {
	const built = BUILT[params.unit];
	const lessons = built?.unit(0).lessons ?? [];
	const index = lessons.findIndex((l) => lessonSlug(params.unit, l.id) === params.lesson);
	if (index < 0 || topicOf(params.unit)?.slug !== params.topic) error(404);
	return { unitId: params.unit, lessonId: lessons[index].id, index };
};
