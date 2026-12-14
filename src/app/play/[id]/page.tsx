import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPlayComboGame, playComboGames } from '@/src/data/playcombo-games';
import PlayGameFrame from './play-game-frame';

interface PageProps {
    params: Promise<{ id: string }>;
}

/**
 * Every game page is known at build time: the catalogue is a static module, so
 * there is no reason to render these per request.
 */
export function generateStaticParams() {
    return playComboGames.map((game) => ({ id: game.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { id } = await params;
    const game = getPlayComboGame(id);
    if (!game) return { title: 'Game9K — Instant-play arcade' };
    return {
        title: `${game.title} — Game9K`,
        description: game.description.slice(0, 160),
    };
}

export default async function PlayGamePage({ params }: PageProps) {
    const { id } = await params;
    const game = getPlayComboGame(id);
    if (!game) notFound();

    return <PlayGameFrame game={game} />;
}
