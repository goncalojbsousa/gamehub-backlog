'use client';

/**
 * Decides, on every page and every change, whether Microsoft Clarity may run
 * (rules in src/lib/clarity/policy.ts), shows the consent prompt when it
 * should, and loads Clarity only after "Đồng ý". Loaded on demand by
 * clarity-root.tsx, and only when NEXT_PUBLIC_CLARITY_ID is set.
 */

import { useEffect, useRef, useState } from 'react';
import { usePathname } from '@/src/lib/i18n/locale-router';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { CONSENT_EVENT, CONSENT_KEY, decide, deviceTag, excludedPath, pageTag } from '@/src/lib/clarity/policy';
import { ageView, browserSignal, readConsent, saveConsent } from './consent-store';
import { clarityLoaded, loadClarity, setClarityTag, stopClarity } from './load';
import { ConsentPrompt } from './consent-prompt';
import { noteSearchVisit } from './search-visit';

export default function ClarityGate({ id }: { id: string }) {
    const pathname = usePathname();
    const player = useOptionalPlayer();
    const { locale } = useLanguage();
    const [consent, setConsent] = useState(readConsent);
    const [signal] = useState(browserSignal);
    const loaded = useRef(false);

    useEffect(() => {
        const sync = () => setConsent(readConsent());
        const onStorage = (e: StorageEvent) => e.key === CONSENT_KEY && sync();
        window.addEventListener(CONSENT_EVENT, sync);
        window.addEventListener('storage', onStorage);
        return () => {
            window.removeEventListener(CONSENT_EVENT, sync);
            window.removeEventListener('storage', onStorage);
        };
    }, []);

    const age = ageView(player);
    const decision = decide({ id, pathname, signal, age, consent });
    // While the player is still loading (or refreshing), keep what is running.
    const settled = age !== null || excludedPath(pathname);

    useEffect(() => {
        if (decision === 'run') {
            if (!loaded.current && !clarityLoaded()) {
                loadClarity(id, { lang: locale, device: deviceTag(window.innerWidth), page: pageTag(pathname) });
            } else {
                setClarityTag('page', pageTag(pathname));
            }
            loaded.current = true;
            return;
        }
        // It ran on this page and must not any more (an excluded page, said no,
        // signed out, age changed): reload, so no Clarity code is left running.
        if (settled && (loaded.current || clarityLoaded())) {
            loaded.current = false;
            if (!excludedPath(pathname)) stopClarity();
            window.location.reload();
        }
    }, [decision, settled, id, locale, pathname]);

    // Doc 96: which search engine brought an agreeing adult to an article.
    useEffect(() => {
        if (decision === 'run') noteSearchVisit(pathname, locale, player);
    }, [decision, pathname, locale, player]);

    if (decision !== 'ask') return null;
    return <ConsentPrompt onChoose={(choice) => saveConsent(choice)} />;
}
