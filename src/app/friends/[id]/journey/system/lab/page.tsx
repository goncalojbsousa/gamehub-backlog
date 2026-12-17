import { notFound } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { LabView } from '@/src/components/three-body/lab-view';

export const metadata = { title: 'Phòng thí nghiệm quỹ đạo — Game9K', robots: { index: false } };

const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** Phòng thí nghiệm quỹ đạo · the lab opened from a group's Solar System (the way back leads there). */
export default async function GroupLabPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!isUuid(id)) notFound();
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <LabView groupId={id} />
            <Footer />
        </main>
    );
}
