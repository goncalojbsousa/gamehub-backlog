import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { auth } from '@/src/lib/auth/authConfig';
import { isKnownAdult, shownItems } from '@/src/lib/plus-items/rules';
import { readSwitches } from '@/src/lib/plus-items/server';
import { prisma } from '@/src/lib/prisma';
import { PLUS_COPY } from './copy';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Game9K Plus', robots: { index: false, follow: false } };

/**
 * /plus: the planned Plus items (docs/nghiep-vu/161 mục 12). A 404 until an admin shows prices.
 * Drawn on the server, so a viewer who may not see a price never receives it. Nothing can be bought here.
 */
export default async function PlusPage({ params }: { params: Promise<{ lang?: string }> }) {
    const [{ lang }, switches] = await Promise.all([params, readSwitches()]);
    if (!switches || !shownItems(switches, false)) notFound();

    const session = await auth();
    const user = session?.user?.id ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { birthYear: true } }) : null;
    const adult = isKnownAdult(user?.birthYear);
    const items = shownItems(switches, adult) ?? [];
    // Vietnamese, or English for the other languages until the items are approved.
    const code = !lang || lang === 'vi' ? 'vi' : 'en';
    const c = PLUS_COPY[code];

    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div lang={code} dir="ltr" className="mx-auto w-full max-w-6xl px-4 pb-16 lg:px-6">
                <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{c.title}</h1>
                <p className="mt-2 max-w-3xl text-color_text_sec">{c.lead}</p>
                <p className="mt-2 max-w-3xl text-color_text_sec">{adult ? c.adultNote : c.otherNote}</p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-4 rounded-xl border border-border_detail bg-color_sec p-4">
                            <span className="font-semibold text-color_text">{item[code]}</span>
                            {item.vnd !== null && <span className="whitespace-nowrap tabular-nums text-color_text_sec">{item.vnd.toLocaleString('vi-VN')}đ</span>}
                        </li>
                    ))}
                </ul>
            </div>
            <Footer />
        </main>
    );
}
