import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { SolarSystemView } from '@/src/components/journey/solar/solar-system-view';

export const metadata = { title: 'Hệ Mặt Trời của tàu — Game9K', robots: { index: false } };

/** H5 · The player's own ship (guest or account): the Solar System at the real date, true coordinates. */
export default function PlayerSolarSystemPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <SolarSystemView ship={{ kind: 'player' }} />
            <Footer />
        </main>
    );
}
