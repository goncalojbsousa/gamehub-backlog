import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { GameCardSkeleton } from '@/src/components/skeleton';
import { PlayNow } from '@/src/components/home/play-now';
import { translations, type TranslationKey } from '@/src/constants/translations';
import { localeFromCookie } from '@/src/lib/localeFromCookie';
import { playNowGames } from '@/src/lib/shelves/server';
import { IGDB_LIST_TYPES, igdbListPage, type IgdbListType } from '@/src/services/igdbServices/lists';
import { PC_LIST_TITLES } from '../lists';
import { PcListHeader, PcListView } from './pc-list-view';

type Props = { params: Promise<{ list: string }>; searchParams: Promise<{ page?: string }> };

const isList = (value: string): value is IgdbListType => (IGDB_LIST_TYPES as readonly string[]).includes(value);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { list } = await params;
    if (!isList(list)) return {};
    const t = translations[await localeFromCookie()];
    return { title: `${t[PC_LIST_TITLES[list] as TranslationKey]} | Game9K`, description: t['pc.lead'] };
}

/** The games, or something to play when IGDB cannot be asked. */
async function ListPage({ list, page }: { list: IgdbListType; page: number }) {
    const slice = await igdbListPage(list, page);
    if (slice.total === 0) return <PlayNow games={await playNowGames()} />;
    return <PcListView list={list} games={slice.items} page={slice.page} totalPages={slice.totalPages} total={slice.total} />;
}

function Loading() {
    return (
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {Array.from({ length: 12 }, (_, i) => (
                <GameCardSkeleton key={i} />
            ))}
        </div>
    );
}

/**
 * `/pc/popular?page=2`: the whole list behind a PC/console shelf title. The
 * heading shows at once; the games stream in behind it.
 */
export default async function PcListPage({ params, searchParams }: Props) {
    const { list } = await params;
    if (!isList(list)) notFound();
    const page = Number((await searchParams).page);
    return (
        <main className="min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="container mx-auto px-4 py-6 lg:px-8">
                <PcListHeader titleKey={PC_LIST_TITLES[list]} />
                <Suspense key={`${list}-${page}`} fallback={<Loading />}>
                    <ListPage list={list} page={page} />
                </Suspense>
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
