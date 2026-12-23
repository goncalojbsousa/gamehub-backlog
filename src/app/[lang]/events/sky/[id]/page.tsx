import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { publicEvent } from '@/src/lib/astro/challenge';
import { findAstroEvent, isAstroId, vnClock } from '@/src/lib/astro/events';
import { eventTitleVi, ASTRO_MOTTO } from '@/src/lib/astro/copy';
import { AstroEventView } from '@/src/components/astro/astro-event-view';

/** A2 · One astronomy appointment. Its moment is worked out in code; personal parts load in the browser. */
export const revalidate = 600;

interface PageProps {
    params: Promise<{ id: string }>;
}

function load(id: string) {
    const e = isAstroId(id) ? findAstroEvent(id) : null;
    // Until its deadline a parade's page, title included, names the week only.
    return e ? publicEvent(e, new Date()) : null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const e = load((await params).id);
    if (!e) return { title: 'Hẹn giờ thiên văn | Game9K', robots: { index: false } };
    const dm = (day: string) => day.split('-').reverse().join('/');
    const title = `${eventTitleVi(e)} · ${e.week ? `tuần ${dm(e.week.from).slice(0, 5)} – ${dm(e.week.to)}` : `${vnClock(e.at)} giờ Việt Nam`}`;
    return {
        title: `${title} | Game9K`,
        description: `${ASTRO_MOTTO}. Hẹn giờ cùng nhóm, mở cảnh 3D Hệ Mặt Trời đúng lúc để nhận huy hiệu "Tôi đã ở đó". Không phí, không giải thưởng, không cá cược.`,
    };
}

export default async function AstroEventPage({ params }: PageProps) {
    const e = load((await params).id);
    if (!e) notFound();
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <AstroEventView event={e} />
            <Footer />
        </main>
    );
}
