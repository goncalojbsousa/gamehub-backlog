import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { publicRound } from '@/src/lib/launchpad/server';
import { RoundPage } from './round-view';

interface Props {
    params: Promise<{ id: string }>;
}
export const dynamic = 'force-dynamic';
const load = cache(publicRound);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const r = await load((await params).id).catch(() => null);
    return r ? { title: `${r.gameTitle} ${r.version}: ${r.title} | Game9K`, description: r.goals.slice(0, 160) } : { title: 'Launchpad | Game9K', robots: { index: false } };
}

export default async function Page({ params }: Props) {
    const round = await load((await params).id);
    if (!round) notFound();
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <RoundPage round={round} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
