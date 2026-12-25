import 'server-only';
import { revalidateTag } from 'next/cache';
import { cachedRead } from '@/src/lib/cachedRead';
import { publicComments } from './db';

const TAG = 'news-comments';

/** What everybody reads under one article. A comment taken down is gone within a minute on every server. */
export const cachedComments = cachedRead('news-comments', publicComments, () => [], ['news-comments-v1'], { revalidate: 60, tags: [TAG] });

/** Something public changed: a review, a withdrawal, a comment hidden by reports. */
export const commentsChanged = () => revalidateTag(TAG);
