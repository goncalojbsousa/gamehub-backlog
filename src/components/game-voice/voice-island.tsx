'use client';

/**
 * The buttons of "Góp ý cùng Chip" load only when the section is near the screen: until then the
 * server's HTML (`children`) stands, with the same look. If the download fails it simply stays.
 */
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import type { VoiceView } from './voice-parts';

export function VoiceIsland({ view, children }: { view: VoiceView; children: ReactNode }) {
    const box = useRef<HTMLDivElement>(null);
    const [Live, setLive] = useState<ComponentType<{ view: VoiceView }> | null>(null);
    // A share link names an idea in the address (#idea-12). When the router swaps the page in, or a slow
    // phone is still drawing it, the browser looked for that idea before it was there and stayed at the
    // top: go to it, while the page is still at the top. A direct visit is usually there already.
    useEffect(() => {
        const id = /^#(idea-\d+|ideas|feedback)$/.exec(window.location.hash)?.[1];
        if (!id) return;
        const timers = [0, 400, 1200].map((ms) => setTimeout(() => window.scrollY === 0 && document.getElementById(id)?.scrollIntoView({ block: 'start' }), ms));
        return () => timers.forEach(clearTimeout);
    }, []);
    useEffect(() => {
        const seen = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                seen.disconnect();
                import('./voice-live').then((m) => setLive(() => m.VoiceLive), () => undefined);
            },
            { rootMargin: '300px' }
        );
        seen.observe(box.current!);
        return () => seen.disconnect();
    }, []);
    return <div ref={box} data-voice={Live ? 'live' : 'html'}>{Live ? <Live view={view} /> : children}</div>;
}
