import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { DailyView } from './daily-view';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { ensureDailyChallenge } from '@/src/lib/daily/server';
import { findGame } from '@/src/lib/catalog/studio';
import type { DailyData } from '@/src/components/daily/use-daily';

export const generateMetadata = metadataFor((locale) => seoMetadata('daily', undefined, { locale }));

/**
 * Today's challenge is the same for everyone, so the server renders it and
 * the card's picture is in the first HTML (Lighthouse 18/12/2026: the picture
 * started 3.4 s late because the card waited for /api/daily). Five minutes of
 * cache; just after midnight the card's own read swaps in the new day.
 */
export const revalidate = 300;

async function todaysChallenge(): Promise<DailyData | null> {
    try {
        const challenge = await ensureDailyChallenge();
        if (!challenge) return null;
        const game = await findGame(challenge.gameSlug);
        if (!game) return null;
        return {
            challenge,
            game: { id: game.id, title: game.title, image: game.image, category: game.category },
            progress: null,
            week: null,
            streak: null,
        };
    } catch (error) {
        // The card then reads /api/daily itself, as before.
        console.error('daily page: challenge read failed', error);
        return null;
    }
}

export default async function DailyPage() {
    const initial = await todaysChallenge();
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <DailyView initial={initial} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
