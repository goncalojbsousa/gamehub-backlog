import 'server-only';
/**
 * Doc 70 §6 · "Hội làm game … · Giải Nhất" on the page of a game that won. Server component, under the
 * game and never in its frame; nothing for any other game.
 */
import type { LocaleCode } from '@/src/constants/locales';
import { serverT } from '@/src/lib/i18n/server-t';
import { localePath } from '@/src/lib/i18n/locale-path';
import { AWARD_KEYS, jamPath } from '@/src/lib/jams/rules';
import { prizesOfGame } from '@/src/lib/jams/awards';

export async function JamAwardBadge({ gameSlug, locale }: { gameSlug: string; locale: LocaleCode }) {
    const prizes = await prizesOfGame(gameSlug);
    if (!prizes.length) return null;
    const t = serverT(locale);
    return (
        <ul className="mb-4 flex flex-wrap gap-2" data-testid="jam-awards">
            {prizes.flatMap(({ jam, winner }) =>
                winner.awards.map((award) => (
                    <li key={`${jam.slug}-${award}`}>
                        <a
                            href={localePath(jamPath(jam), locale)}
                            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-400 bg-amber-100 px-4 py-1 text-sm font-semibold text-stone-900 hover:bg-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                        >
                            <span aria-hidden="true">🏆</span>
                            {t(jam.copy.name)} · {t(AWARD_KEYS[award])}
                        </a>
                    </li>
                )),
            )}
        </ul>
    );
}
