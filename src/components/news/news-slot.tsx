'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { usePathname } from '@/src/lib/i18n/locale-router';

const Slot = createContext<ReactNode>(null);

/**
 * Carries the "Bài khác của Chip" block, already drawn by the layout on the server, to the page's
 * <Footer>: every page gets it right above its footer and no article reaches the browser's JavaScript.
 */
export function NewsSlot({ strip, children }: { strip: ReactNode; children: ReactNode }) {
    return <Slot.Provider value={strip}>{children}</Slot.Provider>;
}

/** The block for this page: none on /news and its articles (they list the articles themselves) nor in the admin pages and a studio's own workspace. */
export function useNewsStrip(): ReactNode {
    const strip = useContext(Slot);
    const path = usePathname();
    return /^\/(news|admin|studio\/(games|insights|preview))(\/|$)/.test(path) ? null : strip;
}
