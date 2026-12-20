import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { GameStatsView } from './game-stats-view';

export const metadata = { title: 'Số liệu game — Game9K', robots: { index: false } };

export default async function StudioGamePage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <GameStatsView slug={slug} />
            <Footer />
        </main>
    );
}
