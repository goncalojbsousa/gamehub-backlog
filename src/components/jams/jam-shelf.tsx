import { CreditLine } from '@/src/components/play/credit-line';
import { GameCover } from '@/src/components/play/game-cover';
import 'server-only';
/**
 * Docs 70, 73 · A jam's shelf, drawn on the server: on its season's event page and on /events, from the
 * opening of the jam to 30 days after its results. Before the play window it says what the jam is and
 * links to its page; from the first play day it shows up to 8 games in the day's order. No score, no countdown.
 */
import type { LocaleCode } from '@/src/constants/locales';
import type { TranslationKey } from '@/src/constants/translations';
import { serverT } from '@/src/lib/i18n/server-t';
import { localePath } from '@/src/lib/i18n/locale-path';
import { cardImageUrl } from '@/src/data/playcombo';
import { playHref } from '@/src/components/play/play-extras';
import { jamDate } from '@/src/lib/jams/dates';
import { AWARD_KEYS, awardOrder, dailyOrder, gridVisible, jamPath, jamPhase, jamsShown, vnDayOf, type JamPhase, type JamRules } from '@/src/lib/jams/rules';
import { jamPublic } from '@/src/lib/jams/server';
import { jamResults } from '@/src/lib/jams/awards';
import { demoCards, jamDemoOn, jamNow } from '@/src/lib/jams/demo';

/** The shelves on now: every jam (`/events`), or only the one of a season's event page. */
export function JamShelves({ locale, event, className = '' }: { locale: LocaleCode; event?: string; className?: string }) {
    const jams = jamsShown(jamNow()).filter((j) => !event || j.eventSlug === event);
    if (!jams.length) return null;
    return (
        <div className={`grid gap-4 ${className}`}>
            {jams.map((jam) => (
                <JamShelf key={jam.slug} jam={jam} locale={locale} />
            ))}
        </div>
    );
}

async function JamShelf({ jam, locale }: { jam: JamRules; locale: LocaleCode }) {
    const demo = jamDemoOn();
    const now = jamNow();
    const data = await jamPublic(jam.slug, now);
    const phase = jamPhase(now, jam, data?.published ?? false);
    const t = serverT(locale);
    const cards = demo && !data?.cards.length ? demoCards(jam.slug) : (data?.cards ?? []);
    // Results day on: the winners lead the shelf, the judges' picks among them.
    const winners = (await jamResults(jam.slug, now))?.winners ?? [];
    const awardsOf = (g: { id: string }) => winners.find((w) => w.entryId === g.id)?.awards ?? [];
    const games = gridVisible(phase) ? awardOrder(dailyOrder(cards, vnDayOf(now)), awardsOf).slice(0, 8) : [];
    const lead: Record<JamPhase, readonly [TranslationKey, string]> = {
        soon: ['jam.card.wait', jam.playStartsOn],
        open: (data?.active ?? 0) >= jam.maxEntries ? ['jam.card.full', jam.playStartsOn] : ['jam.card.open', jam.closesAt],
        review: ['jam.card.wait', jam.playStartsOn],
        play: ['jam.card.play', jam.playEndsOn],
        judging: ['jam.card.results', jam.resultsOn],
        results: ['jam.card.results', jam.resultsOn],
    };
    const [leadKey, leadDate] = lead[phase];
    const id = `jam-shelf-${jam.slug}`;
    const nf = new Intl.NumberFormat(locale);
    const pageHref = localePath(jamPath(jam), locale);

    return (
        <section aria-labelledby={id} className="min-w-0 rounded-xl border border-red-300 bg-color_sec p-4 dark:border-red-900 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                    <h2 id={id} className="text-xl font-bold text-color_text">
                        <span aria-hidden="true">{jam.emoji} </span>
                        {t(jam.copy.name)}
                    </h2>
                    <p className="mt-1 text-sm text-color_text_sec">{t(leadKey, { theme: t(jam.copy.theme), date: jamDate(leadDate, locale) })}</p>
                </div>
                <a
                    href={pageHref}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border_detail bg-color_main px-4 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                >
                    {t('jam.card.link')}
                    <span aria-hidden="true" className="ms-1 rtl:rotate-180">›</span>
                </a>
            </div>
            {games.length ? (
                <ul className="-mx-1 mt-4 flex snap-x gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
                    {games.map((g) => (
                        <li key={g.id} className="w-36 shrink-0 snap-start sm:w-44">
                            <a href={localePath(playHref(g.gameSlug, g.title), locale)} className="group block overflow-hidden rounded-lg border border-border_detail bg-color_main hover:bg-color_hover">
                                <GameCover title={g.title} src={cardImageUrl(g.image, 320)} width={176} height={132} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
                                <span className="block p-2">
                                    {awardsOf(g)[0] ? <span className="mb-0.5 block truncate text-xs font-bold text-amber-800 dark:text-amber-300">🏆 {t(AWARD_KEYS[awardsOf(g)[0]])}</span> : null}
                                    <span className="line-clamp-1 text-sm font-bold text-color_text">{g.title}</span>
                                    <CreditLine game={{ url: '', studio: g.studio }} />
                                    <span className="block truncate text-xs text-color_text_sec">{t('jam.card.players', { n: nf.format(g.players) })}</span>
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            ) : null}
        </section>
    );
}
