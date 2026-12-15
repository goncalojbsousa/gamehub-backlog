import type { Metadata } from 'next';
import { localeFromCookie } from '@/src/lib/localeFromCookie';
import { translations } from '@/src/constants/translations';
import { PlaygroundView } from './playground-view';

export async function generateMetadata(): Promise<Metadata> {
    const t = translations[await localeFromCookie()];
    return {
        title: `${t['playground.title']} | Game9K`,
        description: t['playground.subtitle'],
    };
}

/**
 * /playground — the Portal's curation walkthrough (design S12).
 *
 * Static shell: the catalogue JSON ships with the client bundle (already
 * true for /play and /search), criteria evaluate on-device, and the
 * preview iframe is the same sandboxed embed used on game pages. No
 * server data, no force-dynamic, no runtime model calls.
 */
export default function PlaygroundPage() {
    return <PlaygroundView />;
}
