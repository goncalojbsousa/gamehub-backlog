'use client';

import type { ComponentProps } from 'react';
import Link from '@/src/components/locale-link';
import { warmGame } from '@/src/lib/perf/warm';

/**
 * A link to a game that warms the game's host on the first sign of interest (pointer, focus,
 * touch), for game tiles drawn by a server component: only this small link is page JavaScript,
 * the tile inside it stays server HTML.
 */
export function WarmLink({ url, ...rest }: ComponentProps<typeof Link> & { url: string | undefined }) {
    const warm = () => warmGame(url);
    return <Link {...rest} onPointerEnter={warm} onFocusCapture={warm} onTouchStart={warm} />;
}
