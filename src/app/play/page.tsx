import type { Metadata } from 'next';
import PlayArcade from './play-arcade';
import { playComboCount } from '@/src/data/playcombo-games';

/**
 * The arcade is a presentation layer over a static catalogue, so it can be
 * prerendered - unlike the homepage, which needs IGDB and the session cookie.
 */
export const metadata: Metadata = {
    title: 'Game9K — Instant-play arcade',
    description: `${playComboCount} free browser games you can play without installing anything.`,
};

export default function PlayPage() {
    return <PlayArcade />;
}
