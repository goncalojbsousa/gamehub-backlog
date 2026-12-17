import GameSection from '@/src/components/game-section';
import type { TranslationKey } from '@/src/constants/translations';
import { igdbList, type IgdbListType } from '@/src/services/igdbServices/lists';

/**
 * One IGDB shelf, rendered behind its own Suspense boundary. When IGDB has
 * nothing to show the shelf is simply not there: the arcade carries the page,
 * and an error notice would only tell players about a service they never asked for.
 * No "see all" link: the PC/console lists (/pc) were dropped on 17/12/2026.
 */
export default async function IgdbShelf({ type, titleKey }: { type: IgdbListType; titleKey: TranslationKey }) {
    const games = await igdbList(type);
    if (games.length === 0) return null;
    return (
        <div className="mb-10 sm:mb-16">
            <GameSection titleKey={titleKey} games={games} coverImageUrl={games[0]?.screenshots?.[0]?.url ?? ''} />
        </div>
    );
}
