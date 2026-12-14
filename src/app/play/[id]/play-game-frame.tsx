'use client'

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { useLanguage } from '@/src/context/languageContext';
import { categoryLabel, type PlayComboGame } from '@/src/data/playcombo';

/** How long to wait before assuming a silent embed was refused. */
const EMBED_TIMEOUT_MS = 6000;

/**
 * Plays one PlayCombo game in an iframe, with a way out.
 *
 * Why the fallback exists: several of these publishers send `X-Frame-Options` or
 * a CSP `frame-ancestors` that the browser enforces *silently* - `onLoad` never
 * fires and there is no error event to listen for. So "did it load" cannot be
 * answered by the iframe alone, and this component does not pretend otherwise:
 * it starts a timer, and if no `load` arrives it offers the new-tab route instead
 * of leaving the visitor staring at a blank frame.
 *
 * Nothing about the game is written anywhere: no status, no recents entry beyond
 * this browser's own `localStorage`, no database row. That separation is the whole
 * point of the second source.
 */
export default function PlayGameFrame({ game }: { game: PlayComboGame }) {
    const { t, locale } = useLanguage();
    const [state, setState] = useState<'loading' | 'ready' | 'blocked'>('loading');
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        timer.current = setTimeout(() => {
            setState((current) => (current === 'loading' ? 'blocked' : current));
        }, EMBED_TIMEOUT_MS);
        return () => {
            if (timer.current) clearTimeout(timer.current);
        };
    }, []);

    const onLoad = () => {
        if (timer.current) clearTimeout(timer.current);
        setState('ready');
    };

    return (
        <main className="min-h-screen bg-background pt-24 transition-colors duration-200">
            <Navbar />

            <div className="container mx-auto px-4 lg:px-8 py-8">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-color_text">{game.title}</h1>
                        <p className="mt-1 text-sm text-color_text_sec">
                            {categoryLabel(game.category, t, locale)} · {t('play.externalNote')}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            href={game.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-border_detail px-3 py-2 text-sm font-medium text-color_text transition-colors duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none"
                        >
                            {t('play.openExternal')}
                        </a>
                        <Link
                            href="/play"
                            className="rounded-lg border border-border_detail px-3 py-2 text-sm font-medium text-color_text transition-colors duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none"
                        >
                            {t('play.backToCatalog')}
                        </Link>
                    </div>
                </div>

                <div className="relative overflow-hidden rounded-xl border border-border_detail bg-color_sec">
                    {state === 'loading' && (
                        <p
                            role="status"
                            className="p-10 text-center text-sm text-color_text_sec"
                        >
                            {t('play.loading')}
                        </p>
                    )}

                    {/* The frame stays mounted while loading so a slow publisher
                        still gets its chance; it is only replaced once we are sure
                        the embed was refused. */}
                    {state !== 'blocked' && (
                        <iframe
                            src={game.url}
                            title={game.title}
                            onLoad={onLoad}
                            allow="autoplay; fullscreen; gamepad; microphone; accelerometer; gyroscope"
                            allowFullScreen
                            referrerPolicy="no-referrer-when-downgrade"
                            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock allow-orientation-lock"
                            className="h-[70vh] min-h-[420px] w-full border-0"
                        />
                    )}

                    {state === 'blocked' && (
                        <div className="p-10 text-center">
                            <h2 className="text-lg font-semibold text-color_text">{t('play.blockedTitle')}</h2>
                            <p className="mx-auto mt-2 max-w-xl text-sm text-color_text_sec">
                                {t('play.blockedText')}
                            </p>
                            <a
                                href={game.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-6 inline-block rounded-lg bg-color_accent px-5 py-3 text-sm font-semibold text-white transition-opacity duration-200 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none"
                            >
                                {t('play.openExternal')}
                            </a>
                        </div>
                    )}
                </div>

                {game.description ? (
                    <p className="mt-6 max-w-3xl text-color_text_sec">{game.description}</p>
                ) : null}
            </div>

            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
