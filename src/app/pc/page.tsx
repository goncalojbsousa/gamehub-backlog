import { Suspense } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import IgdbShelf from '@/src/components/home/igdb-shelf';
import { PlayNow } from '@/src/components/home/play-now';
import { GameSectionSkeleton } from '@/src/components/skeleton';
import { defaultLocale } from '@/src/constants/locales';
import { translations } from '@/src/constants/translations';
import { playNowGames } from '@/src/lib/shelves/server';
import { igdbList } from '@/src/services/igdbServices/lists';
import { PcView } from './pc-view';

/**
 * A7 · `/pc` — the one entry to the IGDB side of the product (PC/console
 * tracking and price comparison), reached from the "Game PC/console" menu
 * item. Kept, not grown, in phase 1: three IGDB lists and a search box.
 *
 * Prebuilt like the homepage. Each list loads and fails on its own.
 */
export const revalidate = 600;

const t = translations[defaultLocale];
export const metadata = { title: `${t['pc.title']} | Game9K`, description: t['pc.lead'] };

const SHELVES = [
    { type: 'popular', titleKey: 'pc.popular' },
    { type: 'recent', titleKey: 'home.recentlyReleased' },
    { type: 'upcoming', titleKey: 'home.awaited' },
] as const;

/** Games to play when none of the lists could be loaded. */
async function NothingFromIgdb() {
    const lists = await Promise.all(SHELVES.map(({ type }) => igdbList(type)));
    if (lists.some((games) => games.length > 0)) return null;
    return <PlayNow games={await playNowGames()} />;
}

export default function PcPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-36 lg:pt-24">
            <Navbar />
            <PcView>
                {SHELVES.map(({ type, titleKey }) => (
                    <Suspense key={type} fallback={<GameSectionSkeleton cardCount={6} />}>
                        <IgdbShelf type={type} titleKey={titleKey} />
                    </Suspense>
                ))}
                <Suspense fallback={null}>
                    <NothingFromIgdb />
                </Suspense>
            </PcView>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
