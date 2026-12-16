import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { GameStatsView } from './game-stats-view';

export const metadata = { title: 'Số liệu game — Game9K', robots: { index: false } };

export default async function StudioGamePage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <GameStatsView slug={slug} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
