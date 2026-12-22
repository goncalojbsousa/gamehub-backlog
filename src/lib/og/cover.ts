import { cardImageUrl } from '@/src/data/playcombo';

export interface ShareCover {
    url: string;
    width?: number;
    height?: number;
}

/**
 * A game's cover for link previews (Facebook, Zalo, Messenger) and for the pictures next/og draws. Never
 * WebP where we have the choice: next/og cannot read it (every /s/ preview of an own game answered 500 on
 * game9k.com, 22/12/2026) and not every crawler shows it. The size, when known, goes with it: without it
 * Facebook shows an empty box the first time a link is shared.
 */
export function shareCover(image: string): ShareCover | null {
    if (!image) return null;
    // Own covers: the 600×450 PNG original, not the WebP copy the cards use.
    if (/^\/g\/covers\/[a-z0-9-]+\.png$/.test(image)) return { url: image, width: 600, height: 450 };
    const url = cardImageUrl(image, 1200);
    if (!url) return null;
    if (url.startsWith('https://img.gamepix.com/')) {
        // imgix: a JPEG cut to the shape previews use.
        const jpg = new URL(url);
        jpg.searchParams.delete('auto');
        for (const [k, v] of Object.entries({ w: '1200', h: '630', fit: 'crop', fm: 'jpg', q: '70' })) jpg.searchParams.set(k, v);
        return { url: jpg.toString(), width: 1200, height: 630 };
    }
    return { url };
}
