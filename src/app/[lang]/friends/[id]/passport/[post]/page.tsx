import { notFound } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { isUuid } from '@/src/lib/player/ids';
import { GroupPassportView } from './group-passport-view';

export const metadata = { title: 'Hộ chiếu của nhóm — Game9K', robots: { index: false } };

/** Doc 132 · a passport posted in a group. The page holds nothing: the API answers members only. */
export default async function GroupPassportPage({ params }: { params: Promise<{ id: string; post: string }> }) {
    const { id, post } = await params;
    if (!isUuid(id) || !isUuid(post)) notFound();
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <GroupPassportView groupId={id} post={post} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
