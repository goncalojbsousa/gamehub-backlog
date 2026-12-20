import { notFound } from 'next/navigation';
import { PlanetWorkshop } from './planet-workshop';

export const metadata = { title: 'Trái Đất của nhóm — Game9K', robots: { index: false } };

const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** H2 · Trái Đất và xưởng: the group's Earth, 2D first, the 3D workshop on tap, opened by share of stage 1. */
export default async function PlanetWorkshopPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!isUuid(id)) notFound();
    return (
        <main className="min-h-[100dvh] bg-terra-page">
            <PlanetWorkshop id={id} />
        </main>
    );
}
