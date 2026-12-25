/** Server pieces shared by /news and /news/[slug] (docs/nghiep-vu/94-tin-cua-chip.md): none of this is page JavaScript. */
import Link from '@/src/components/locale-link';
import type { LocaleCode } from '@/src/constants/locales';
import type { ServerT } from '@/src/lib/i18n/server-t';
import { newsCover, newsCoverSmall, newsPath, type NewsMeta } from '@/src/lib/news/articles';
import { newsCard, newsGameTitle, newsPlayHref } from '@/src/lib/news/read';

export const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
export const CARD = 'rounded-lg border border-border_detail bg-color_sec';

/** "▶ Chơi ngay": the one main button of each block. */
export function PlayButton({ news, t, big = false }: { news: NewsMeta; t: ServerT; big?: boolean }) {
    const game = newsGameTitle(news, t);
    return (
        <Link
            href={newsPlayHref(news)}
            data-news-play={news.game ?? ''}
            aria-label={game ? t('news.playGame', { game }) : t('news.openGames')}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-color_accent font-bold text-white transition hover:brightness-110 dark:text-background ${FOCUS} ${
                big ? 'min-h-14 w-full px-8 text-lg sm:w-auto' : 'px-4 text-sm'
            }`}
        >
            <span aria-hidden="true">▶</span>
            {game ? t('news.play') : t('news.openGames')}
        </Link>
    );
}

/** Phones, and `side` (the side column of an article): picture beside the words. Else from `sm`: picture on top, like the game shelves. */
export function NewsCard({ news, locale, t, side = false }: { news: NewsMeta; locale: LocaleCode; t: ServerT; side?: boolean }) {
    const { title, dek } = newsCard(news, locale, t);
    return (
        <article className={`${CARD} group relative flex h-full overflow-hidden transition hover:border-color_accent ${side ? '' : 'sm:flex-col'}`}>
            <div className={`w-[38%] shrink-0 overflow-hidden ${side ? '' : 'sm:aspect-[4/3] sm:w-full'}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={newsCoverSmall(news)}
                    srcSet={`${newsCoverSmall(news)} 320w, ${newsCover(news)} 600w`}
                    sizes={side ? '(min-width: 1024px) 160px, 38vw' : '(min-width: 1280px) 16vw, (min-width: 1024px) 32vw, (min-width: 640px) 48vw, 38vw'}
                    width={320}
                    height={240}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105 motion-reduce:transition-none"
                />
            </div>
            <div className="flex min-w-0 flex-1 flex-col p-3">
                <h3 className="line-clamp-3 text-[15px] font-bold leading-snug text-color_text">
                    {/* The whole card opens the article; the play button sits above that link. */}
                    <Link href={newsPath(news.slug)} className={`inline-block min-h-6 after:absolute after:inset-0 after:content-[''] ${FOCUS}`}>
                        {title}
                    </Link>
                </h3>
                <p className={`mt-1 line-clamp-2 text-sm text-color_text_sec ${side ? '' : 'sm:line-clamp-3'}`}>{dek}</p>
                <div className="relative z-10 mt-auto w-fit pt-2.5">
                    <PlayButton news={news} t={t} />
                </div>
            </div>
        </article>
    );
}
