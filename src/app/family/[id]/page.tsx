import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { GroupView } from '../../friends/[id]/group-view';

export const metadata = { title: 'Nhóm gia đình — Game9K', robots: { index: false } };

export default async function GroupPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return (
        <main className="relative min-h-screen bg-terra-page pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <GroupView kind="FAMILY" id={id} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
