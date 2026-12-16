'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { Mascot } from './mascot';

/** The panel is downloaded on the first tap, never before. */
const ChatPanel = dynamic(() => import('./chat-panel').then((m) => m.ChatPanel), { ssr: false });

/** Pages that already have the finder, or where a button would sit on the game. */
const HIDDEN = [/^\/search/, /^\/play\/[^/]+/, /^\/admin/, /^\/studio/, /^\/login/, /^\/s\//, /^\/c\//];

/** Opens the chat from anywhere else: `window.dispatchEvent(new Event('g9k:chat-open'))`. */
export const CHAT_OPEN_EVENT = 'g9k:chat-open';

/**
 * The game finder as a chat, one tap away on every page: a small button with
 * Chíp's face; the conversation opens only when asked for.
 */
export function ChatLauncher() {
    const { t } = useLanguage();
    const pathname = usePathname() ?? '/';
    const [open, setOpen] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const [tucked, setTucked] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);

    // Out of the way while reading down a page (it sat on the right edge of
    // cards and figures on phones), back as soon as the player scrolls up.
    useEffect(() => {
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            if (y > last + 8 && y > 200) setTucked(true);
            else if (y < last - 8 || y < 200) setTucked(false);
            last = y;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const show = useCallback(() => {
        setLoaded(true);
        setOpen(true);
    }, []);
    const close = useCallback(() => {
        setOpen(false);
        requestAnimationFrame(() => buttonRef.current?.focus());
    }, []);

    useEffect(() => {
        window.addEventListener(CHAT_OPEN_EVENT, show);
        return () => window.removeEventListener(CHAT_OPEN_EVENT, show);
    }, [show]);

    // A new page closes the panel: a game picked from it opens in full.
    useEffect(() => setOpen(false), [pathname]);

    if (HIDDEN.some((re) => re.test(pathname))) return null;

    return (
        <>
            <button
                    ref={buttonRef}
                    type="button"
                    data-testid="chat-open"
                    onClick={show}
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    className={`group fixed bottom-4 ${open ? 'hidden' : 'flex'} right-4 z-30 items-center gap-2 rounded-full border border-border_detail bg-color_sec py-1.5 pl-1.5 pr-1.5 shadow-xl transition hover:-translate-y-0.5 hover:shadow-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent motion-reduce:transition-none sm:pr-4 ${
                        tucked ? 'pointer-events-none translate-y-24 opacity-0 focus-visible:pointer-events-auto focus-visible:translate-y-0 focus-visible:opacity-100' : ''
                    }`}
                >
                    <Mascot size={44} />
                    <span className="sr-only text-sm font-semibold text-color_text sm:not-sr-only">{t('chat.open')}</span>
                </button>
            {loaded && <ChatPanel open={open} onClose={close} />}
        </>
    );
}
