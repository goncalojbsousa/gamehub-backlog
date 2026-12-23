import 'server-only';
/**
 * Docs 70 §8, 73 · The game jam card at the top of the home page. It turns itself on and off by date
 * (src/lib/jams/rules.ts, homeJam): taking games, being played, then the results for 14 days. Drawn on
 * the server in the frame of the season strip, so it adds no page JavaScript. One line, no countdown.
 */
import type { LocaleCode } from '@/src/constants/locales';
import { serverT } from '@/src/lib/i18n/server-t';
import { localePath } from '@/src/lib/i18n/locale-path';
import { findSeasonalEvent } from '@/src/lib/events/seasonal';
import { jamDate } from '@/src/lib/jams/dates';
import { AWARD_KEYS, JAMS, homeJam, jamPath, vnDayOf } from '@/src/lib/jams/rules';
import { jamState } from '@/src/lib/jams/server';
import { jamDemoOn, jamNow } from '@/src/lib/jams/demo';
import { homeWinners } from '@/src/lib/jams/awards';
import { HOME_EXCLUDED } from '@/src/lib/shelves/home-excluded';
import { playableGames } from '@/src/lib/catalog/studio';
import { cardImageUrl } from '@/src/data/playcombo';
import { playHref } from '@/src/components/play/play-extras';
import { GameCover } from '@/src/components/play/game-cover';

/** The jam's strip and, once there are results, its winners (§6). */
export async function HomeJamCard({ locale }: { locale: LocaleCode }) {
    const [strip, winners] = await Promise.all([JamStrip({ locale }), Winners({ locale })]);
    return strip || winners ? (
        <>
            {strip}
            {winners}
        </>
    ) : null;
}

/** §6 · The winning games, one card each, straight into the game: 14 days for the first prize, 7 for the player prizes. */
async function Winners({ locale }: { locale: LocaleCode }) {
    const prizes = await homeWinners();
    if (!prizes.length) return null;
    const playable = jamDemoOn() ? null : new Map((await playableGames()).map((g) => [g.id, g.image]));
    const shown = prizes.filter((p) => !HOME_EXCLUDED.has(p.winner.gameSlug) && (!playable || playable.has(p.winner.gameSlug))); // rule A2: a dice game that won stays on the jam's page
    if (!shown.length) return null;
    const t = serverT(locale);
    return (
        <ul data-testid="home-jam-winners" className={`mb-4 flex snap-x gap-2 overflow-x-auto [scrollbar-width:none] sm:grid sm:gap-3 sm:overflow-visible ${shown.length > 1 ? 'sm:grid-cols-2 lg:grid-cols-3' : ''}`}>
            {shown.map(({ jam, winner }) => (
                <li key={`${jam.slug}-${winner.entryId}`} className={`min-w-0 shrink-0 snap-start sm:w-auto ${shown.length > 1 ? 'w-[86%]' : 'w-full'}`}>
                    <a
                        href={localePath(playHref(winner.gameSlug, winner.title), locale)}
                        className="group flex h-full items-center gap-3 overflow-hidden rounded-xl border border-amber-400 bg-color_sec pe-3 shadow-sm hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                    >
                        <GameCover title={winner.title} src={cardImageUrl(winner.image || playable?.get(winner.gameSlug) || '', 320)} width={112} height={84} decoding="async" className="h-20 w-28 shrink-0 object-cover" />
                        <span className="min-w-0 flex-1 py-2">
                            <span className="block text-xs font-bold leading-snug text-amber-800 dark:text-amber-300">🏆 {winner.awards.map((a) => t(AWARD_KEYS[a])).join(' · ')}</span>
                            <span className="block truncate font-bold text-color_text">{winner.title}</span>
                            <span className="block truncate text-xs text-color_text_sec">
                                {winner.studio} · {t(jam.copy.name)}
                            </span>
                        </span>
                    </a>
                </li>
            ))}
        </ul>
    );
}

async function JamStrip({ locale }: { locale: LocaleCode }) {
    const now = jamNow();
    // The database is asked only for what the dates cannot say: results published, jam full.
    const today = vnDayOf(now);
    const due = JAMS.filter((j) => today >= j.resultsOn);
    const published = new Set<string>();
    for (const j of due) if (jamDemoOn() || (await jamState(j.slug)).published) published.add(j.slug);
    const on = homeJam(now, published);
    if (!on) return null;
    const { jam, phase } = on;
    const full = phase === 'open' && (await jamState(jam.slug)).full;
    const t = serverT(locale);
    const theme = t(jam.copy.theme);
    const text = full
        ? t('jam.card.full', { theme, date: jamDate(jam.playStartsOn, locale) })
        : phase === 'open'
          ? t('jam.card.open', { theme, date: jamDate(jam.closesAt, locale) })
          : phase === 'play'
            ? t('jam.card.play', { theme, date: jamDate(jam.playEndsOn, locale) })
            : t('jam.card.results', { theme });
    const look = findSeasonalEvent(jam.eventSlug)?.theme.header ?? 'bg-gradient-to-br from-emerald-800 via-emerald-900 to-red-900';
    return (
        <a
            href={localePath(jamPath(jam), locale)}
            data-testid="home-jam-card"
            className={`group mb-4 flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 text-white shadow-md hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent sm:px-6 lg:py-4 ${look}`}
        >
            <span aria-hidden="true" className="text-2xl sm:text-3xl">
                {jam.emoji}
            </span>
            <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-bold leading-snug sm:text-lg">{t(jam.copy.name)}</span>
                    {full ? null : <span className="hidden rounded-full bg-black/30 px-2 py-0.5 text-xs font-semibold text-amber-100 sm:inline">{t(`jam.tag.${phase}`)}</span>}
                </span>
                <span className="mt-0.5 line-clamp-2 block text-sm leading-snug text-white/90">{text}</span>
            </span>
            <span className="hidden min-h-11 flex-none items-center rounded-lg bg-amber-300 px-4 text-sm font-semibold text-stone-900 group-hover:bg-amber-200 sm:inline-flex">
                {t('jam.card.link')} <span aria-hidden="true" className="ms-1 rtl:rotate-180">›</span>
            </span>
            <span aria-hidden="true" className="flex-none text-xl text-amber-200 rtl:rotate-180 sm:hidden">
                ›
            </span>
        </a>
    );
}
