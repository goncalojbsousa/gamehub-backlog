import Link from '@/src/components/locale-link';
import type { LocaleCode } from '@/src/constants/locales';
import type { TranslationKey } from '@/src/constants/translations';
import { HEALTH_GAMES, ownGames, playPath, type OwnGame } from '@/src/data/own-games';
import { serverT } from '@/src/lib/i18n/server-t';

/** The own games about the body, without the one on the page. */
export function healthGames(current: string | null): OwnGame[] {
    return HEALTH_GAMES.filter((id) => id !== current).flatMap((id) => ownGames.find((g) => g.id === id) ?? []);
}

/**
 * "Game sức khoẻ": a compact list for the narrow side column of a game's page (owner, 23/12/2026), and
 * under "Game giống thế này" on phones. Server HTML. The page may draw it twice, so it has no ids.
 */
export function HealthGames({ games, locale }: { games: OwnGame[]; locale: LocaleCode }) {
    if (games.length === 0) return null;
    const t = serverT(locale);
    return (
        <section data-testid="health-games" aria-label={t('play.health')} className="rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg">
            <h2 className="text-lg font-semibold text-color_text">{t('play.health')}</h2>
            <p className="mb-2 mt-0.5 text-sm text-color_text_sec">{t('play.healthLine')}</p>
            <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
                {games.map((g) => (
                    <li key={g.id} className="min-w-0">
                        <Link
                            href={playPath(g.id)}
                            className="-mx-2 flex min-h-16 items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={g.image.replace(/\.png$/, '-320.webp')} width={320} height={240} alt="" loading="lazy" decoding="async" className="h-[3.25rem] w-[4.25rem] shrink-0 rounded-md object-cover" />
                            <span className="line-clamp-2 min-w-0 text-sm font-semibold text-color_text">{t(`owngame.${g.id}.title` as TranslationKey) || g.title}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
