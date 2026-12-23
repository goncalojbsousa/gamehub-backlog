'use client';

/**
 * EMB-1: in place of a game whose player tracks before consent, for a player
 * known to be under 18 (src/lib/catalog/minor-blocked.ts). Four of Game9K's
 * own games instead, and a way on. Loaded only when shown.
 */
import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { playPath } from '@/src/data/own-game-paths';
import { ownGames, RETIRED_OWN_GAMES } from '@/src/data/own-games';

/** Short rounds, every age, no reading needed. */
const PICKS = ['g9k-lat-the', 'g9k-2048', 'g9k-ran-san-moi', 'g9k-xay-thap', 'g9k-sudoku', 'g9k-tinh-nham'];

export default function KidBlocked() {
    const { t } = useLanguage();
    const games = PICKS.map((id) => ownGames.find((g) => g.id === id))
        .filter((g): g is (typeof ownGames)[number] => !!g && !RETIRED_OWN_GAMES.has(g.id))
        .slice(0, 4);
    return (
        <div data-testid="kid-blocked" className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 rounded-xl border border-border_detail bg-color_sec p-6 text-center lg:min-h-[480px]">
            <h2 className="text-xl font-bold text-color_text">{t('play.kidBlocked.title')}</h2>
            <p className="max-w-prose text-sm text-color_text_sec">{t('play.kidBlocked.text')}</p>
            <ul className="grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
                {games.map((g) => (
                    <li key={g.id}>
                        <Link href={playPath(g.id)} className="group block overflow-hidden rounded-lg border border-border_detail bg-color_main text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent">
                            <GameCover title={g.title} src={g.image} width={260} height={163} loading="lazy" decoding="async" className="aspect-[8/5] w-full object-cover" />
                            <span className="block min-h-11 px-2 py-2 text-sm font-semibold">{g.title}</span>
                        </Link>
                    </li>
                ))}
            </ul>
            <Link href="/play" className="inline-flex min-h-11 items-center rounded-full border border-border_detail bg-color_main px-5 text-sm font-semibold text-color_text hover:bg-color_hover">
                {t('play.kidBlocked.more')}
            </Link>
        </div>
    );
}
