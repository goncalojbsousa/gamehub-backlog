import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { gameLookup } from '@/src/lib/catalog/studio';
import { hiddenSlugs } from '@/src/lib/shelves/hidden';
import { overviewToday, scoreGames } from '@/src/lib/leaderboard/server';
import { demoTops, lbDemoOn } from '@/src/lib/leaderboard/demo';
import { playHref } from '@/src/components/play/play-extras';
import { isOwnGame } from '@/src/data/own-games';
import type { OverviewGame } from '@/src/lib/leaderboard/rules';
import { LeaderboardView } from './leaderboard-view';
import { langParam, metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('leaderboard', undefined, { locale }));

/** Rebuilt every 5 minutes; nothing here depends on the visitor (names follow the public rules). */
export const revalidate = 300;

async function load(): Promise<OverviewGame[]> {
    const [orders, hidden, games] = await Promise.all([scoreGames(), hiddenSlugs(), gameLookup()]);
    const list = Object.entries(orders)
        .filter(([slug]) => !hidden.includes(slug))
        .map(([slug, order]) => ({ game: games.get(slug), order }))
        .filter((x): x is { game: NonNullable<typeof x.game>; order: typeof x.order } => Boolean(x.game));
    const real = await overviewToday(list.map((x) => x.game.id), 3).catch((error) => {
        console.error('leaderboard overview failed', error);
        return new Map<string, { total: number; top: OverviewGame['top'] }>();
    });
    // Screenshots and phone tests without a database only (G9K_LB_DEMO=1, never on Vercel).
    const tops = real.size === 0 && lbDemoOn() ? demoTops(list.map((x) => x.game.id)) : real;
    return list
        .map(({ game, order }) => ({
            id: game.id,
            title: game.title,
            image: game.image,
            href: playHref(game.id, game.title),
            url: game.url,
            order,
            total: tops.get(game.id)?.total ?? 0,
            top: tops.get(game.id)?.top ?? [],
        }))
        .sort((a, b) => b.total - a.total || Number(isOwnGame(b.id)) - Number(isOwnGame(a.id)) || a.title.localeCompare(b.title, 'vi'));
}

export default async function LeaderboardPage({ params }: { params: Promise<{ lang?: string }> }) {
    const [games, locale] = await Promise.all([load(), params.then(langParam)]);
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <LeaderboardView games={games} locale={locale} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
