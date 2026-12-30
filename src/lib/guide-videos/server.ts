import 'server-only';
import { revalidateTag } from 'next/cache';
import { cachedRead } from '@/src/lib/cachedRead';
import { publicGuides } from './db';

const TAG = 'guide-videos';

/** The approved videos of one game, for its page. */
export const cachedGuides = cachedRead('guide-videos', publicGuides, () => [], ['guide-videos-v1'], { revalidate: 600, tags: [TAG] });

/** Something public changed: a review, a withdrawal, a report, the nightly check. The game page is rebuilt too. */
export const guidesChanged = () => revalidateTag(TAG);
