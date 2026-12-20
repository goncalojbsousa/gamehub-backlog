'use client';

import Link from '@/src/components/locale-link';
import { useEffect, useState, type ReactNode } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import QrCode from '@/src/components/qr-code';
import { card, primary, secondary } from '../friends/friends-shared';
import { usePlaygroundCopy } from './copy';

export { card, input, primary, secondary } from '../friends/friends-shared';

export function PlaygroundShell({ title, lead, wide = false, home = false, children }: { title: string; lead: string; wide?: boolean; home?: boolean; children: ReactNode }) {
    const c = usePlaygroundCopy();
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className={`container mx-auto px-4 py-6 ${wide ? 'max-w-6xl' : 'max-w-2xl'}`}>
                {home ? null : (
                    <Link href="/playground" className="inline-flex min-h-11 items-center text-sm text-color_text_sec hover:text-color_text">← {c.back}</Link>
                )}
                <h1 className="mt-2 text-2xl font-bold text-color_text sm:text-3xl">{title}</h1>
                <p className="mt-2 text-color_text_sec">{lead}</p>
                {children}
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}

/** Copy, send with the phone's own sheet, or scan. `path` starts with `/`. */
export function ShareBox({ path, text }: { path: string; text: string }) {
    const c = usePlaygroundCopy();
    const [copied, setCopied] = useState(false);
    const [native, setNative] = useState(false);
    const [origin, setOrigin] = useState('');
    useEffect(() => {
        setNative(typeof navigator.share === 'function');
        setOrigin(window.location.origin);
    }, []);
    useEffect(() => setCopied(false), [path]);
    if (!origin) return null;
    const url = origin + path;
    return (
        <section aria-labelledby="pg-share" className={`${card} mt-4`}>
            <h2 id="pg-share" className="font-semibold text-color_text">{c.shareTitle}</h2>
            <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <QrCode value={url} size={128} label={c.qr} />
                <div className="w-full min-w-0 flex-1">
                    <p className="break-all rounded-lg bg-color_main px-3 py-2 text-xs text-color_text_sec">{url}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" className={primary} onClick={() => void navigator.clipboard?.writeText(url).then(() => setCopied(true))}>
                            {copied ? c.copied : c.copy}
                        </button>
                        {native ? (
                            <button type="button" className={secondary} onClick={() => void navigator.share({ text, url }).catch(() => undefined)}>
                                {c.send}
                            </button>
                        ) : null}
                    </div>
                    <p className="mt-3 text-xs text-color_text_sec">{c.shareNote}</p>
                </div>
            </div>
        </section>
    );
}
