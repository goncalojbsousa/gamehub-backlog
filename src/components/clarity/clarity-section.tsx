'use client';

/**
 * Privacy policy section on Microsoft Clarity (doc 37), in the visitor's
 * language, with the place to change one's mind at any time.
 */

import { useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { CONSENT_EVENT, adultForSure, validClarityId, type StoredConsent } from '@/src/lib/clarity/policy';
import { ageView, browserSignal, readConsent, saveConsent } from './consent-store';
import { MS_PRIVACY_URL, useClarityCopy } from './copy';

const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || '';

export function ClaritySection() {
    const c = useClarityCopy();
    const player = useOptionalPlayer();
    const [consent, setConsent] = useState<StoredConsent | null>(null);
    const [signal, setSignal] = useState(false);
    useEffect(() => {
        setConsent(readConsent());
        setSignal(browserSignal());
        const sync = () => setConsent(readConsent());
        window.addEventListener(CONSENT_EVENT, sync);
        return () => window.removeEventListener(CONSENT_EVENT, sync);
    }, []);

    const enabled = validClarityId(CLARITY_ID);
    const adult = adultForSure(ageView(player));
    const on = consent?.choice === 'yes';
    const status = !enabled ? c.statusNotEnabled : signal ? c.statusSignal : !adult ? c.statusNotForYou : on ? c.statusOn : c.statusOff;
    const button =
        'min-h-11 rounded-xl border border-border_detail bg-color_main px-4 py-2 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

    return (
        <section id="usage-analytics" aria-labelledby="clarity-title" className="scroll-mt-24" data-testid="clarity-section">
            <h2 id="clarity-title" className="text-2xl font-semibold mt-8 mb-4 text-color_text">{c.sectionTitle}</h2>
            <div className="space-y-4 leading-relaxed text-color_text">
                <p>{c.intro}</p>
                <p className="font-medium">{c.collectTitle}</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                    {c.collect.map((line) => <li key={line}>{line}</li>)}
                </ul>
                <p>{c.search}</p>
                <p className="font-medium">{c.notTitle}</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                    {c.not.map((line) => <li key={line}>{line}</li>)}
                </ul>
                <p>{c.kids}</p>
                <p>{c.signal}</p>
                <p>{c.withdraw}</p>
                <p>
                    {c.law}{' '}
                    <a href={MS_PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="text-color_accent hover:underline font-medium">{c.msLink}</a>
                </p>
                <div className="rounded-xl border border-border_detail bg-color_main p-4" aria-live="polite">
                    <p className="font-semibold">{c.statusTitle}</p>
                    <p className="mt-1 text-sm text-color_text_sec" data-testid="clarity-status">{status}</p>
                    {enabled && adult && !signal ? (
                        <button type="button" className={`${button} mt-3`} onClick={() => saveConsent(on ? 'no' : 'yes')}>
                            {on ? c.turnOff : c.turnOn}
                        </button>
                    ) : null}
                </div>
            </div>
        </section>
    );
}
