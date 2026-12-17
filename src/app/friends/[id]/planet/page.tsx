import { notFound } from 'next/navigation';
import { PlanetWorkshop } from './planet-workshop';

export const metadata = { title: 'Xưởng hành tinh — Game9K', robots: { index: false } };

const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** S9 · Xưởng hành tinh: the group's 3D Pocket World, opened bit by bit with group XP. */
export default async function PlanetWorkshopPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!isUuid(id)) notFound();
    return (
        <main className="min-h-[100dvh] bg-stone-950">
            <PlanetWorkshop id={id} />
        </main>
    );
}
