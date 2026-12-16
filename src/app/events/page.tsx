import type { Metadata } from 'next';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { SEASONAL_EVENTS } from '@/src/lib/events/seasonal';
import { playableGames } from '@/src/lib/catalog/studio';
import type { PlayComboGame } from '@/src/data/playcombo';
import { EventsHub } from './events-hub';

/** The festive rows only change with the catalogue; the phase of each event is worked out in the browser. */
export const revalidate = 600;

export const metadata: Metadata = {
    title: 'Sự kiện | Game9K',
    description: 'Sự kiện theo mùa lễ trên Game9K: 14 ngày, mỗi ngày một game tuyển chọn, chơi cùng nhóm bạn. Không giải thưởng, không phí, không cá cược.',
};

export default async function EventsPage() {
    const games = await playableGames();
    const byId = new Map(games.map((g) => [g.id, g]));
    const picks: Record<string, PlayComboGame[]> = Object.fromEntries(
        SEASONAL_EVENTS.map((e) => [e.slug, e.picks.map((id) => byId.get(id)).filter((g): g is PlayComboGame => g !== undefined).map((g) => ({ ...g, description: '' }))]),
    );
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <EventsHub picks={picks} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
