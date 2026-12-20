import { notFound } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { PlanetReviewView } from '@/src/components/journey/solar/planet-review-view';
import { isBodyId } from '@/src/components/journey/solar/bodies';

export const metadata = { title: 'Xem lại hành tinh — Game9K', robots: { index: false } };

const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** H4 · Look again at a body the group ship collected: 2D first, 3D on tap. Members only. */
export default async function GroupPlanetReviewPage({ params }: { params: Promise<{ id: string; planet: string }> }) {
    const { id, planet } = await params;
    if (!isUuid(id) || !isBodyId(planet)) notFound();
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <PlanetReviewView ship={{ kind: 'group', groupId: id }} body={planet} />
            <Footer />
        </main>
    );
}
