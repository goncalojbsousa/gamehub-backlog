'use client';

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { cardImageUrl, categoryLabel, type PlayComboGame } from '@/src/data/playcombo';
import { playPath } from '@/src/data/own-games';

/** One game, shown large: today's pick from the selection. The whole block is the link. */
export function Billboard({ game }: { game: PlayComboGame }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    return (
        <section aria-labelledby="billboard-title" className="mb-6 sm:mb-8">
            <Link
                href={playPath(game.id)}
                onClick={() => void player?.record({ kind: 'track', name: 'shelf_click', props: { shelf: 'billboard', gameSlug: game.id, position: 0 } })}
                className="group relative block aspect-[4/4.2] overflow-hidden rounded-xl bg-zinc-900 shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent sm:aspect-[21/8]"
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={cardImageUrl(game.image, 800)}
                    alt=""
                    width={800}
                    height={500}
                    fetchPriority="high"
                    decoding="async"
                    className="absolute inset-x-0 top-0 aspect-[8/5] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transform-none sm:inset-x-auto sm:inset-y-0 sm:end-0 sm:aspect-auto sm:h-full sm:w-2/3"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 via-45% to-transparent to-80% sm:bg-gradient-to-r sm:from-zinc-950 sm:from-35% sm:via-zinc-950/70 sm:via-50% rtl:sm:bg-gradient-to-l" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:inset-y-0 sm:end-1/2 sm:flex sm:flex-col sm:justify-center sm:p-8">
                    <p className="text-sm font-medium text-zinc-200">{t('home.pick')}</p>
                    <h2 id="billboard-title" className="mt-1 line-clamp-2 text-2xl font-bold text-white sm:text-4xl">
                        {game.title}
                    </h2>
                    <p className="mt-1 text-sm text-zinc-300">{categoryLabel(game.category, t)}</p>
                    <span className="mt-3 inline-flex min-h-11 w-fit items-center gap-2 rounded-md bg-white px-5 text-base font-semibold text-zinc-950 group-hover:bg-zinc-200 sm:mt-5">
                        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                        {t('daily.play')}
                    </span>
                </div>
            </Link>
        </section>
    );
}
