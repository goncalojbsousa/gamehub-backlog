import { notFound } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { PlanetReviewView } from '@/src/components/journey/solar/planet-review-view';
import { isBodyId } from '@/src/components/journey/solar/bodies';

export const metadata = { title: 'Xem lại hành tinh — Game9K', robots: { index: false } };

/** H4 · Look again at a body the player's own ship collected: 2D first, 3D on tap. */
export default async function PlayerPlanetReviewPage({ params }: { params: Promise<{ planet: string }> }) {
    const { planet } = await params;
    if (!isBodyId(planet)) notFound();
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <PlanetReviewView ship={{ kind: 'player' }} body={planet} />
            <Footer />
        </main>
    );
}
