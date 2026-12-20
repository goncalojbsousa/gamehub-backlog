import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { UniverseView } from './universe-view';

export const metadata = { title: 'Bản đồ 9K — Game9K', robots: { index: false } };

/** N9 · Bản đồ 9K: friend-group planets that chose to show on the map. */
export default function UniversePage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <UniverseView />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
