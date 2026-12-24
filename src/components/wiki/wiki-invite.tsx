import Link from '@/src/components/locale-link';
import { PLAIN_BUTTON } from '@/src/components/wiki/wiki-bits';
import type { LocaleCode } from '@/src/constants/locales';
import { serverT } from '@/src/lib/i18n/server-t';
import { wikiOfGame, wikiPath } from '@/src/lib/wiki/pages';

/** On a game's page, under its frame: "Đọc trên Wiki" (doc 117). Nothing for a game without a wiki page. */
export function WikiInvite({ gameId, locale }: { gameId: string; locale: LocaleCode }) {
    const page = wikiOfGame(gameId);
    if (!page) return null;
    return (
        <Link href={wikiPath(page)} data-testid="game-wiki" className={`${PLAIN_BUTTON} mt-2`}>
            <span aria-hidden="true">📘</span> {serverT(locale)('wiki.readOn')}
        </Link>
    );
}
