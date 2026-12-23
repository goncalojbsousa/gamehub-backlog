import Link from '@/src/components/locale-link';
import { CARD, FOCUS } from '@/src/components/news/news-bits';
import type { LocaleCode } from '@/src/constants/locales';
import { serverT } from '@/src/lib/i18n/server-t';
import { newsCoverSmall, newsPath, stripNews } from '@/src/lib/news/articles';
import { newsCard } from '@/src/lib/news/read';

/** Four on a tablet or laptop; phones show the first three, so the way to /news stays close. */
const COUNT = 4;

/**
 * "Bài khác của Chip" with the way into /news, right above the footer (docs/nghiep-vu/94-tin-cua-chip.md):
 * the layout's one on every page, a game's page passes its own with that game's guide first. Server HTML,
 * small cards: a picture and a title.
 */
export function NewsStrip({ gameId = null, locale }: { gameId?: string | null; locale: LocaleCode }) {
    const t = serverT(locale);
    return (
        <section data-testid="news-strip" aria-label={t('news.more')} className="container relative z-10 mx-auto px-4 pb-10 lg:px-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
                <h2 className="text-xl font-bold text-color_text">{t('news.more')}</h2>
                <Link href="/news" className={`inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-semibold text-color_accent underline-offset-4 hover:underline ${FOCUS}`}>
                    <span aria-hidden="true">📰</span>
                    {t('nav.chip.news')} · {t('news.all')}
                </Link>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {stripNews(gameId, COUNT).map((n) => (
                    <li key={n.no} className="min-w-0 max-sm:last:hidden">
                        <Link href={newsPath(n.slug)} className={`${CARD} flex h-full min-h-24 overflow-hidden transition hover:border-color_accent ${FOCUS}`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={newsCoverSmall(n)} width={320} height={240} alt="" loading="lazy" decoding="async" className="w-32 shrink-0 object-cover" />
                            <span className="min-w-0 flex-1 self-center p-3">
                                <span className="block text-xs text-color_text_sec">{t(`news.topic.${n.topic}`)}</span>
                                <span className="mt-0.5 line-clamp-3 text-sm font-bold leading-snug text-color_text">{newsCard(n, locale, t).title}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
