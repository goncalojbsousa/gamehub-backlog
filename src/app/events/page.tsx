import type { Metadata } from 'next';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { SEASONAL_EVENTS } from '@/src/lib/events/seasonal';
import { playableGames } from '@/src/lib/catalog/studio';
import type { PlayComboGame } from '@/src/data/playcombo';
import { vnDay } from '@/src/lib/player/ids';
import { EventsHub } from './events-hub';
import { eventsAround } from '@/src/lib/astro/events';
import { AstroCalendar } from '@/src/components/astro/astro-calendar';
import { WeekCard } from '@/src/components/three-body/week-card';
import { weekShown } from '@/src/lib/events/three-body-week';

/**
 * Rebuilt every 10 minutes: the festive rows change with the catalogue, and the
 * day it was built for picks the spotlight (the browser's clock takes over after mount).
 */
export const revalidate = 600;

export const metadata: Metadata = {
    title: 'Sự kiện | Game9K',
    description: 'Sự kiện theo mùa lễ và Hẹn giờ thiên văn trên Game9K: 14 ngày, mỗi ngày một game tuyển chọn, chơi cùng nhóm bạn; hẹn nhau xem Sao Hỏa xung đối, các hành tinh thẳng hàng. Không giải thưởng, không phí, không cá cược.',
};

export default async function EventsPage() {
    const games = await playableGames();
    const byId = new Map(games.map((g) => [g.id, g]));
    const picks: Record<string, PlayComboGame[]> = Object.fromEntries(
        SEASONAL_EVENTS.map((e) => [e.slug, e.picks.map((id) => byId.get(id)).filter((g): g is PlayComboGame => g !== undefined).map((g) => ({ ...g, description: '' }))]),
    );
    const now = new Date();
    const calendar = eventsAround(now)
        .filter((e) => Date.parse(e.at) + 86_400_000 >= now.getTime())
        .map((e) => ({ ...e, announced: Date.parse(e.announceAt) <= now.getTime() }));
    const day = vnDay();
    // Tuần lễ Ba Vật Thể: first on the page from its announcement to its last day, else after the seasonal events.
    const week = <WeekCard initialDay={day} />;
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            {/* S11 · The day the page was built for: the spotlight and the season's headline game are in the HTML. */}
            <EventsHub picks={picks} initialDay={day} lead={weekShown(day) ? week : null} />
            {weekShown(day) ? null : <div className="mt-6">{week}</div>}
            {/* A2 · Hẹn giờ thiên văn: real events worked out ahead, a countdown for each one announced. */}
            <div className="mt-10">
                <AstroCalendar events={calendar} />
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
