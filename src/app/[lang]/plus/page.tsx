import type { Metadata } from 'next';
import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { auth } from '@/src/lib/auth/authConfig';
import { isKnownAdult, shownItems } from '@/src/lib/plus-items/rules';
import { readInterests, readSwitches } from '@/src/lib/plus-items/server';
import { POINT_ITEMS } from '@/src/lib/plus-points/points';
import { prisma } from '@/src/lib/prisma';
import { GARAGE_COPY_EN, GARAGE_COPY_VI } from '../chip/garage/copy';
import InterestButton from './interest-button';
import PointsPanel from './points-panel';
import { PLUS_COPY } from './copy';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Game9K Plus', robots: { index: false, follow: false } };

/**
 * /plus: the shelf of planned items (docs/nghiep-vu/161 mục 12). Always open. Prices and Quan tâm
 * appear only when an admin shows prices, and only to known adults. Drawn on the server, so a viewer
 * who may not see a price never receives it. Nothing can be bought here.
 */
export default async function PlusPage({ params }: { params: Promise<{ lang?: string }> }) {
    const [{ lang }, switches] = await Promise.all([params, readSwitches()]);
    const session = await auth();
    const userId = (session?.user as { id?: string } | undefined)?.id;
    const user = userId ? await prisma.user.findUnique({ where: { id: userId }, select: { birthYear: true } }) : null;
    const adult = isKnownAdult(user?.birthYear);
    const interests = userId && adult ? await readInterests(userId) : new Set<string>();
    // Ownership has no source yet (docs/nghiep-vu/161 mục 3 proposes effort-earned items, not yet built),
    // so every item shows "Chưa có" to everyone. Replace this set when that source exists.
    const owned: ReadonlySet<string> = new Set();

    // Vietnamese, or English for the other languages until the items are approved.
    const code = !lang || lang === 'vi' ? 'vi' : 'en';
    const c = PLUS_COPY[code];
    const items = shownItems(switches ?? {}, adult);
    const garage = code === 'vi' ? GARAGE_COPY_VI : GARAGE_COPY_EN;
    const pointNames = Object.fromEntries(Object.keys(POINT_ITEMS).map((id) => [id, garage.items[id as keyof typeof garage.items]?.name ?? id]));

    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div lang={code} dir="ltr" className="mx-auto w-full max-w-6xl px-4 pb-16 lg:px-6">
                <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{c.title}</h1>
                <p className="mt-2 max-w-3xl text-color_text_sec">{c.lead}</p>
                {items.some((i) => i.canInterest) ? (
                    <p className="mt-2 max-w-3xl text-color_text_sec">{c.adultNote}</p>
                ) : (
                    <p className="mt-2 max-w-3xl text-color_text_sec">{c.otherNote}</p>
                )}
                <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => {
                        const has = owned.has(item.id);
                        return (
                            <li key={item.id} className="rounded-xl border border-border_detail bg-color_sec p-4">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="font-semibold text-color_text">{item[code]}</span>
                                    <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${has ? 'bg-color_accent text-white dark:text-background' : 'border border-border_detail text-color_text_sec'}`}>
                                        {has ? c.owned : c.notOwned}
                                    </span>
                                </div>
                                {item.vnd !== null && <p className="mt-2 tabular-nums text-color_text_sec">{item.vnd.toLocaleString('vi-VN')}đ</p>}
                                {item.canInterest && <InterestButton id={item.id} initial={interests.has(item.id)} code={code} />}
                            </li>
                        );
                    })}
                </ul>
                <PointsPanel code={code} names={pointNames} signedIn={Boolean(userId)} />
            </div>
            <Footer />
        </main>
    );
}
