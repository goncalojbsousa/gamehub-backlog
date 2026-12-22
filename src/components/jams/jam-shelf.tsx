import 'server-only';
/**
 * Doc 70 · The "Jam Tết" shelf, drawn on the server: under the headline game on the Tết event page
 * (/events/lunar-new-year-2027) and as a row on /events. Before 30/01 it announces the jam and links
 * to its page; from 30/01 it shows up to 8 jam games in the day's order. No score, no countdown.
 */
import type { LocaleCode } from '@/src/constants/locales';
import { serverT } from '@/src/lib/i18n/server-t';
import { localePath } from '@/src/lib/i18n/locale-path';
import { cardImageUrl } from '@/src/data/playcombo';
import { playHref } from '@/src/components/play/play-extras';
import { JAM_TET_2027, dailyOrder, gridVisible, jamPath, jamPhase, vnDayOf } from '@/src/lib/jams/rules';
import { jamPublic } from '@/src/lib/jams/server';
import { JAM_DEMO_NOW, demoCards, jamDemoOn } from '@/src/lib/jams/demo';

/** The shelf stays up from the announcement until 30 days after the results (the judges' picks keep it). */
function shelfVisible(day: string): boolean {
    const until = new Date(`${JAM_TET_2027.resultsOn}T00:00:00Z`);
    until.setUTCDate(until.getUTCDate() + 30);
    return day <= until.toISOString().slice(0, 10);
}

export async function JamShelf({ locale, className = '' }: { locale: LocaleCode; className?: string }) {
    const jam = JAM_TET_2027;
    const demo = jamDemoOn();
    const now = demo ? JAM_DEMO_NOW : new Date();
    if (!shelfVisible(vnDayOf(now))) return null;
    const data = await jamPublic(jam.slug, now);
    const phase = jamPhase(now, jam, data?.published ?? false);
    const t = serverT(locale);
    const cards = demo && !data?.cards.length ? demoCards() : (data?.cards ?? []);
    const games = gridVisible(phase) ? dailyOrder(cards, vnDayOf(now)).slice(0, 8) : [];
    const nf = new Intl.NumberFormat(locale);
    const pageHref = localePath(jamPath(jam), locale);

    return (
        <section aria-labelledby="jam-shelf-title" className={`rounded-xl border border-red-300 bg-color_sec p-4 dark:border-red-900 sm:p-5 ${className}`}>
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                    <h2 id="jam-shelf-title" className="text-xl font-bold text-color_text">
                        <span aria-hidden="true">🌸 </span>
                        {t('jam.tet.shelf')} <span className="text-base font-semibold text-color_text_sec">· {t('jam.tet.name')}</span>
                    </h2>
                    <p className="mt-1 text-sm text-color_text_sec">{games.length ? t('jam.tet.shelfLead') : t('jam.tet.hubLead')}</p>
                </div>
                <a
                    href={pageHref}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border_detail bg-color_main px-4 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                >
                    {t('jam.tet.open')}
                    <span aria-hidden="true" className="ms-1 rtl:rotate-180">›</span>
                </a>
            </div>
            {games.length ? (
                <ul className="-mx-1 mt-4 flex snap-x gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
                    {games.map((g) => (
                        <li key={g.id} className="w-36 shrink-0 snap-start sm:w-44">
                            <a href={localePath(playHref(g.gameSlug, g.title), locale)} className="group block overflow-hidden rounded-lg border border-border_detail bg-color_main hover:bg-color_hover">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={cardImageUrl(g.image, 320)} alt="" width={176} height={132} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
                                <span className="block p-2">
                                    <span className="line-clamp-1 text-sm font-bold text-color_text">{g.title}</span>
                                    <span className="block truncate text-xs text-color_text_sec">{t('jam.tet.players', { n: nf.format(g.players) })}</span>
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-3 text-sm font-semibold text-color_text">{t('jam.tet.soon')}</p>
            )}
        </section>
    );
}
