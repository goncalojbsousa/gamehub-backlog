import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { StoryListView } from './story-list-view';

export const metadata = { title: 'Truyện của nhóm — Game9K', robots: { index: false } };

/** T1 · Every chapter of the group's story; the group's ship opens one per journey stage (J4). Members only (checked by the API). */
export default async function StoryPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return (
        <main className="relative min-h-screen bg-terra-page pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <StoryListView groupId={id} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
