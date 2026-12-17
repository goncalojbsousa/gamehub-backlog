import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { GroupJourney } from '@/src/components/journey/hub/group-journey';

export const metadata = { title: 'Hành trình của nhóm — Game9K', robots: { index: false } };

/** H1 · A group ship's journey and passport (members only). */
export default async function GroupJourneyPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <GroupJourney id={id} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
