import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { ownGames } from '@/src/data/own-games';
import { playableGames } from '@/src/lib/catalog/studio';
import { seoMetadata } from '@/src/lib/seo/meta';
import { pressTexts } from './content';
import kit from './kit-meta.json';
import { PressPage } from './press-page';

export const metadata = seoMetadata('press');

/**
 * Static, refreshed with the shelf's cache: the texts come from docs/press/, the counts from
 * the shelf (the page says on which day). No data from the visitor, no outside script.
 */
export const dynamic = 'force-static';

export default async function Page() {
    const games = await playableGames();
    const own = new Set(ownGames.map((g) => g.id));
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <PressPage
                games={games.length}
                ownGames={games.filter((g) => own.has(g.id)).length}
                builtAt={new Date().toISOString().slice(0, 10)}
                texts={pressTexts()}
                zipBytes={kit.zipBytes}
            />
            <Footer />
        </main>
    );
}
