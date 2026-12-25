/**
 * "Góp ý cho Chip" under an article (docs/nghiep-vu/140-gop-y-bai-viet-chip.md). The page stays static: this
 * server part draws the card and its words, the comments and the form load when the reader comes near.
 */
import { NEWS_TOPICS } from '@/src/lib/news/types';
import { dirOf, type LocaleCode } from '@/src/constants/locales';
import { localePath } from '@/src/lib/i18n/locale-path';
import type { ServerT } from '@/src/lib/i18n/server-t';
import { newsPath } from '@/src/lib/news/articles';
import { commentCopy } from '@/src/lib/news-comments/copy';
import { CommentsIsland } from './comments-island';

export function NewsComments({ slug, locale, t }: { slug: string; locale: LocaleCode; t: ServerT }) {
    const c = commentCopy(locale);
    const back = `${localePath(newsPath(slug), locale)}#comments`;
    return (
        <section id="comments" lang={locale} dir={dirOf(locale)} aria-labelledby="comments-title" className="min-w-0 scroll-mt-24 rounded-lg border border-border_detail bg-color_sec p-4 sm:p-5">
            <h2 id="comments-title" className="text-lg font-bold text-color_text">{c.title}</h2>
            <p className="mt-0.5 text-sm text-color_text_sec">{c.lead}</p>
            <CommentsIsland
                view={{ c, slug, lang: locale, topics: NEWS_TOPICS.map((id) => ({ id, label: t(`news.topic.${id}`) })), signInHref: `/auth/sign-in?callbackUrl=${encodeURIComponent(back)}` }}
            />
        </section>
    );
}
