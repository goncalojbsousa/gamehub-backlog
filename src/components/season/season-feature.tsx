'use client';

/**
 * S11 · The season's headline game ("Game Noel nổi bật": Xe ủi tuyết for
 * Christmas 2026), in two sizes:
 *
 * - `SeasonFeatureTile`: the big tile of the home page's first grid, in place
 *   of today's pick while the season is on (the pick moves to the first small
 *   tile). Same box as the pick tile, so the grid does not move.
 * - `SeasonFeatureCard`: a wide card at the top of /events and of the event
 *   page: cover on one side, pitch and buttons on the other.
 *
 * Both are rendered from the day the server built the page for (no layout
 * shift), and only from the event's announcement to its last day.
 * "Chơi cùng bạn" opens the game with a new room (`?room=new`) once the game
 * has one (`feature.coop`).
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { useOnlineCoop } from '@/src/components/coop/use-online-coop';
import { playPath } from '@/src/data/own-game-paths';
import type { SeasonalEvent, SeasonFeature } from '@/src/lib/events/seasonal';
// The game's own config: its `coopEnabled` switch also hides "Chơi cùng bạn" here (one place to turn co-op off).
import realtimeConfig from '@/public/g/realtime-config.js';

/** Whether a headline game shows its "play with friends" button: the game has rooms, and rooms are switched on. */
export function coopOn(feature: SeasonFeature, config: { coopEnabled?: boolean } = realtimeConfig): boolean {
    return feature.coop && config.coopEnabled !== false;
}

type T = ReturnType<typeof useLanguage>['t'];

/** The game's name: own games are named in Vietnamese in the catalogue, so other languages use the translation. */
function useFeatureName(fallback: string): string {
    const { t, locale } = useLanguage();
    return locale === 'vi' ? fallback : t('snowplow.name');
}

function coopHref(feature: SeasonFeature): string {
    return `${playPath(feature.id)}?room=new`;
}

function PlayIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-current">
            <path d="M8 5v14l11-7z" />
        </svg>
    );
}

function FriendsIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-current">
            <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm7.5 0a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM9 13c-3.3 0-7 1.6-7 4v3h14v-3c0-2.4-3.7-4-7-4zm7.5 0c-.5 0-1 0-1.6.1 1.3.9 2.1 2.2 2.1 3.9v3h5v-3c0-2.2-3-4-5.5-4z" />
        </svg>
    );
}

function Cover({ feature, sizes, priority }: { feature: SeasonFeature; sizes: string; priority?: boolean }) {
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={feature.cover.large}
            srcSet={`${feature.cover.small} 640w, ${feature.cover.large} 1200w`}
            sizes={sizes}
            alt=""
            width={1200}
            height={675}
            decoding="async"
            fetchPriority={priority ? 'high' : undefined}
            loading={priority ? undefined : 'lazy'}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none"
        />
    );
}

function Kicker({ event, t }: { event: SeasonalEvent; t: T }) {
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow sm:text-xs">
            <span aria-hidden="true">{event.emoji}</span>
            {t('event.xmas.featured')}
        </span>
    );
}

function useTrack(where: string) {
    const player = useOptionalPlayer();
    return (gameSlug: string, action: 'play' | 'coop') =>
        void player?.record({ kind: 'track', name: 'shelf_click', props: { shelf: `season_feature_${where}`, gameSlug, position: action === 'play' ? 0 : 1 } });
}

/** The home grid's big tile during the season. Same box as FeaturedMosaic's pick tile. */
export function SeasonFeatureTile({ event, feature, title }: { event: SeasonalEvent; feature: SeasonFeature; title: string }) {
    const { t } = useLanguage();
    const name = useFeatureName(title);
    const online = useOnlineCoop();
    const track = useTrack('home');
    // Online rooms: a signed-in adult with a birth year only (src/lib/coop/online.ts).
    const coop = coopOn(feature) && online;
    const href = playPath(feature.id);
    return (
        <div className="group relative aspect-[8/5] h-full w-full overflow-hidden rounded-xl bg-[#1d1631] shadow-lg ring-2 ring-red-500/70 sm:aspect-auto">
            <Cover feature={feature} sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw" priority />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            {/* The whole tile opens the game; the buttons sit above this link. */}
            <Link href={href} onClick={() => track(feature.id, 'play')} aria-label={`${t('daily.play')}: ${name}`} data-snow-tile="" data-snow-title={name} className="absolute inset-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent" />
            <span className="pointer-events-none absolute start-3 top-3 sm:start-4 sm:top-4">
                <Kicker event={event} t={t} />
            </span>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 sm:p-5">
                <p className="line-clamp-1 text-xl font-extrabold text-white drop-shadow sm:text-3xl">{name}</p>
                <p className="hidden max-w-md text-sm text-zinc-200 sm:line-clamp-2 sm:block">{t('snowplow.pitch')}</p>
                <div className="mt-2 flex flex-wrap gap-2 sm:mt-3">
                    <Link
                        href={href}
                        onClick={() => track(feature.id, 'play')}
                        tabIndex={-1}
                        className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-amber-300 px-4 text-sm font-semibold text-stone-900 hover:bg-amber-200 sm:px-5 sm:text-base"
                    >
                        <PlayIcon />
                        {t('daily.play')}
                    </Link>
                    {coop ? (
                        <Link
                            href={coopHref(feature)}
                            onClick={() => track(feature.id, 'coop')}
                            className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-white/60 bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20 sm:px-5 sm:text-base"
                        >
                            <FriendsIcon />
                            {t('snowplow.playTogether')}
                        </Link>
                    ) : null}
                </div>
            </div>
        </div>
    );
}

/** The wide card at the top of /events and of the event page. */
export function SeasonFeatureCard({ event, feature, title, where }: { event: SeasonalEvent; feature: SeasonFeature; title: string; where: 'events' | 'event' }) {
    const { t } = useLanguage();
    const name = useFeatureName(title);
    const online = useOnlineCoop();
    const track = useTrack(where);
    // Online rooms: a signed-in adult with a birth year only (src/lib/coop/online.ts).
    const coop = coopOn(feature) && online;
    const href = playPath(feature.id);
    return (
        <section
            aria-labelledby={`season-feature-${where}`}
            className="mb-6 overflow-hidden rounded-xl bg-gradient-to-br from-[#1d1631] via-[#15204a] to-[#14532d] text-white shadow-lg ring-1 ring-white/10 sm:grid sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
        >
            <Link href={href} onClick={() => track(feature.id, 'play')} tabIndex={-1} aria-hidden="true" className="group relative block aspect-[16/9] overflow-hidden">
                <Cover feature={feature} sizes="(min-width: 1024px) 560px, (min-width: 640px) 55vw, 100vw" />
                <span className="absolute start-3 top-3">
                    <Kicker event={event} t={t} />
                </span>
            </Link>
            <div className="flex min-w-0 flex-col justify-center p-4 sm:p-6">
                <h2 id={`season-feature-${where}`} className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                    {name}
                </h2>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-amber-200">{t('snowplow.tags')}</p>
                <p className="mt-2 text-sm text-zinc-200 sm:text-base">{t('snowplow.pitch')}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                        href={href}
                        onClick={() => track(feature.id, 'play')}
                        className="season-glow inline-flex min-h-11 items-center gap-2 rounded-md bg-amber-300 px-5 text-base font-semibold text-stone-900 hover:bg-amber-200"
                    >
                        <PlayIcon />
                        {t('daily.play')}
                    </Link>
                    {coop ? (
                        <Link
                            href={coopHref(feature)}
                            onClick={() => track(feature.id, 'coop')}
                            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-white/60 bg-white/10 px-5 text-base font-semibold text-white hover:bg-white/20"
                        >
                            <FriendsIcon />
                            {t('snowplow.playTogether')}
                        </Link>
                    ) : null}
                </div>
                {coop ? <p className="mt-2 text-xs text-zinc-300">{t('snowplow.coopHint')}</p> : null}
            </div>
        </section>
    );
}
