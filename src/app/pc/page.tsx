import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { fetchGamesList } from '@/src/services/igdbServices/getGames';
import { localeFromCookie } from '@/src/lib/localeFromCookie';
import { translations } from '@/src/constants/translations';
import { PcView } from './pc-view';

/**
 * A7 · `/pc` — the one entry to the IGDB side of the product (PC/console
 * tracking and price comparison), reached from the "Game PC/console" menu
 * item. Kept, not grown, in phase 1: three IGDB lists and a search box.
 */
export const revalidate = 600;

export async function generateMetadata() {
    const t = translations[await localeFromCookie()];
    return { title: `${t['pc.title']} | Game9K`, description: t['pc.lead'] };
}

async function loadLists(): Promise<{ popular: Game[]; recent: Game[]; upcoming: Game[]; failed: boolean }> {
    try {
        const [popular, recent, upcoming] = await fetchGamesList(['popular', 'recent', 'upcoming'], 36);
        return { popular: popular ?? [], recent: recent ?? [], upcoming: upcoming ?? [], failed: false };
    } catch (error) {
        console.error('[pc] Unable to load games from IGDB:', error instanceof Error ? error.message : error);
        return { popular: [], recent: [], upcoming: [], failed: true };
    }
}

export default async function PcPage() {
    const lists = await loadLists();
    return (
        <main className="relative min-h-screen bg-background pt-20">
            <Navbar />
            <PcView {...lists} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
