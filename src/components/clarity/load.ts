/**
 * Injects the Microsoft Clarity tag. Only imported by the lazy consent gate,
 * so pages without NEXT_PUBLIC_CLARITY_ID never download this code.
 */
import { validClarityId } from '@/src/lib/clarity/policy';

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] };
declare global {
    interface Window {
        clarity?: ClarityFn;
    }
}

const SENSITIVE = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]';
let observer: MutationObserver | null = null;

/** Every field the player types into is masked, on top of the dashboard's Strict masking. */
function maskFields(root: ParentNode) {
    root.querySelectorAll(SENSITIVE).forEach((el) => el.setAttribute('data-clarity-mask', 'true'));
}

function watchFields() {
    maskFields(document);
    observer?.disconnect();
    observer = new MutationObserver((changes) => {
        for (const change of changes) {
            change.addedNodes.forEach((node) => {
                if (!(node instanceof Element)) return;
                if (node.matches(SENSITIVE)) node.setAttribute('data-clarity-mask', 'true');
                maskFields(node);
            });
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
}

export function clarityLoaded(): boolean {
    return Boolean(document.querySelector('script[data-g9k-clarity]'));
}

/** Load once. Called only after the player said yes. */
export function loadClarity(id: string, tags: Record<string, string>) {
    if (!validClarityId(id) || clarityLoaded()) return;
    watchFields();
    // An element with id="clarity" would also be window.clarity: only a function counts.
    if (typeof window.clarity !== 'function') {
        const stub: ClarityFn = (...args: unknown[]) => {
            (stub.q ??= []).push(args);
        };
        window.clarity = stub;
    }
    const queue = window.clarity;
    // Consent was given for usage analytics only: no ad storage.
    queue('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    for (const [key, value] of Object.entries(tags)) queue('set', key, value);
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${id}`;
    script.dataset.g9kClarity = '1';
    document.head.appendChild(script);
}

export function setClarityTag(key: string, value: string) {
    if (typeof window.clarity === 'function') window.clarity('set', key, value);
}

/** Withdrawal: tell Clarity, drop its cookies, then the caller reloads so no Clarity code is left. */
export function stopClarity() {
    observer?.disconnect();
    try {
        if (typeof window.clarity === 'function') {
            window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
            window.clarity('consent', false);
        }
    } catch {}
    for (const name of ['_clck', '_clsk', 'CLID', 'ANONCHK', 'MR', 'MUID', 'SM']) {
        document.cookie = `${name}=; Max-Age=0; path=/`;
        document.cookie = `${name}=; Max-Age=0; path=/; domain=.${location.hostname.replace(/^www\./, '')}`;
    }
}
