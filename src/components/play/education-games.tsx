import Link from '@/src/components/locale-link';
import type { LocaleCode } from '@/src/constants/locales';
import { eduFor, eduPath } from '@/src/data/education';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { playHref } from '@/src/components/play/play-extras';
import { blockedForMinors } from '@/src/lib/catalog/minor-blocked';
import { serverT } from '@/src/lib/i18n/server-t';
import type { EduGame } from '@/src/lib/shelves/education';

/** Enough for the empty side column without passing "Game giống thế này". */
const COUNT = 6;

/**
 * "Game giáo dục": a compact list for the narrow side column of a game's page (owner, 23/12/2026), and
 * under "Game giống thế này" on phones. The subject of the game on the page comes first. Server HTML.
 * The page may draw it twice, so it has no ids.
 */
export function EducationGames({ games, current, locale }: { games: EduGame[]; current: string | null; locale: LocaleCode }) {
    const list = eduFor(games, current, COUNT);
    if (list.length === 0) return null;
    const t = serverT(locale);
    return (
        <section data-testid="education-games" aria-label={t('edu.title')} className="rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg">
            <h2 className="text-lg font-semibold text-color_text">{t('edu.title')}</h2>
            <p className="mb-2 mt-0.5 text-sm text-color_text_sec">{t('edu.line')}</p>
            <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
                {list.map((g) => (
                    <li key={g.id} className="min-w-0">
                        <Link
                            {...(blockedForMinors(g.url) ? { 'data-tp': '' } : {})}
                            href={playHref(g.id, g.title)}
                            className="-mx-2 flex min-h-16 items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={cardImageUrl(g.image, 160)} width={320} height={240} alt="" loading="lazy" decoding="async" className="h-[3.25rem] w-[4.25rem] shrink-0 rounded-md object-cover" />
                            <span className="min-w-0">
                                <span className="line-clamp-2 text-sm font-semibold leading-snug text-color_text">{gameTitle(g, t)}</span>
                                <span className="block text-xs text-color_text_sec">{t(`edu.subject.${g.subject}`)}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            <Link href={eduPath()} className="mt-2 inline-flex min-h-11 items-center rounded text-sm font-semibold text-color_accent underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent">
                {t('edu.seeAll')} ›
            </Link>
        </section>
    );
}
