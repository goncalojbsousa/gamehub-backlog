import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { CHRISTMAS_2026 } from '@/src/lib/events/christmas2026';
import { EventView } from './event-view';

interface PageProps {
    params: Promise<{ slug: string }>;
}

const KNOWN = new Set<string>([CHRISTMAS_2026.slug]);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    if (!KNOWN.has(slug)) return { title: 'Game9K', robots: { index: false } };
    return {
        title: 'Giáng Sinh 2026 — Game9K',
        description: '14 ngày, mỗi ngày một game mùa đông, từ 18/12 đến 31/12/2026. Chơi cùng nhóm bạn, nhận huy hiệu Giáng Sinh 2026.',
    };
}

export default async function EventPage({ params }: PageProps) {
    const { slug } = await params;
    if (!KNOWN.has(slug)) notFound();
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
