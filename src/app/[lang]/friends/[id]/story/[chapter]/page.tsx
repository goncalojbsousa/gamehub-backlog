import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { ChapterView } from './chapter-view';

export const metadata = { title: 'Chương truyện — Game9K', robots: { index: false } };

/** T1 · One chapter, told by Chip, ending with today's game. Members only (checked by the API). */
export default async function ChapterPage({ params }: { params: Promise<{ id: string; chapter: string }> }) {
    const { id, chapter } = await params;
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChapterView groupId={id} chapter={chapter} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
