import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { libraryFloor, ownOnShelf } from '@/src/lib/press/game-count';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { pressTexts } from './content';
import kit from './kit-meta.json';
import { PressPage } from './press-page';

export const generateMetadata = metadataFor((locale) => seoMetadata('press', undefined, { locale }));

/**
 * Static, built once per deploy: the texts come from docs/press/, the game count from the
 * catalogue in the code (src/lib/press/game-count.ts; the page says on which day).
 * No data from the visitor, no outside script.
 */
export const dynamic = 'force-static';

export default function Page() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <PressPage
                games={libraryFloor()}
                ownGames={ownOnShelf()}
                builtAt={new Date().toISOString().slice(0, 10)}
                texts={pressTexts()}
                zipBytes={kit.zipBytes}
            />
            <Footer />
        </main>
    );
}
