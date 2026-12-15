import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { findSeasonalEvent } from '@/src/lib/events/seasonal';
import { EventView } from './event-view';

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const event = findSeasonalEvent(slug);
    if (!event) return { title: 'Game9K', robots: { index: false } };
    return { title: event.meta.title, description: event.meta.description };
}

export default async function EventPage({ params }: PageProps) {
    const { slug } = await params;
    if (!findSeasonalEvent(slug)) notFound();
    return (
        <main className="relative min-h-screen bg-background pt-36 sm:pt-32 lg:pt-24">
            <Navbar />
            <EventView slug={slug} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
