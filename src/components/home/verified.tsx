'use client';

/**
 * S5 · The set of expert-verified slugs (S4), sent once from the server with the
 * page and read by every home card: no request per card. Pages without the
 * provider get an empty set, so shared rails look as before.
 */

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { ExpertMark } from '@/src/components/expert/expert-mark';
import { useLanguage } from '@/src/context/languageContext';

const EMPTY: ReadonlySet<string> = new Set();
const VerifiedContext = createContext<ReadonlySet<string>>(EMPTY);

export function VerifiedProvider({ slugs, children }: { slugs: readonly string[]; children: ReactNode }) {
    const set = useMemo(() => (slugs.length ? new Set(slugs) : EMPTY), [slugs]);
    return <VerifiedContext.Provider value={set}>{children}</VerifiedContext.Provider>;
}

export function useVerified(): ReadonlySet<string> {
    return useContext(VerifiedContext);
}

/** The corner mark when `slug` is verified; nothing otherwise. Needs a positioned parent. */
export function VerifiedMark({ slug }: { slug: string }) {
    const verified = useVerified();
    const { t } = useLanguage();
    return verified.has(slug) ? <ExpertMark label={t('xp.badge.short')} /> : null;
}
