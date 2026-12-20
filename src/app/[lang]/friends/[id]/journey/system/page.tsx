import { notFound } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { SolarSystemView } from '@/src/components/journey/solar/solar-system-view';

export const metadata = { title: 'Hệ Mặt Trời của nhóm — Game9K', robots: { index: false } };

const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** H5 · The group ship's Solar System at the real date, true coordinates. Members only (checked when the ship loads). */
export default async function GroupSolarSystemPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!isUuid(id)) notFound();
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <SolarSystemView ship={{ kind: 'group', groupId: id }} />
            <Footer />
        </main>
    );
}
