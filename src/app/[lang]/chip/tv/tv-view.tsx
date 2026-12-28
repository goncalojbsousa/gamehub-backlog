'use client';

import { useEffect, useRef, useState } from 'react';
import { Mascot } from '@/src/components/chat/mascot';
import { useTvCopy } from './copy';

/** The set (public/chip-tv/, about 4 MB) is framed only after the press, so the page itself stays light. */
export function TvView() {
    const { c, locale } = useTvCopy();
    const [on, setOn] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    // A shared film arrives as #f=who.does.what.where: card ids only, checked again inside the set.
    const [film, setFilm] = useState('');
    useEffect(() => {
        const found = window.location.hash.match(/^#f=[a-z]+(\.[a-z]+){3}$/);
        if (found) setFilm(found[0]);
    }, []);
    // Bring the whole set on screen, so the controls under it are not below the fold on a phone.
    useEffect(() => {
        if (on) box.current?.scrollIntoView({ block: 'start' });
    }, [on]);
    return (
        <section className="mx-auto w-full max-w-6xl px-3 pb-10 sm:px-4 lg:px-8">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{c.title}</h1>
            <p className="mt-1 text-base text-color_text">{c.lead}</p>
            <div ref={box} className="mt-3 scroll-mt-20 h-[min(78svh,760px)] min-h-[420px] overflow-hidden rounded-2xl border border-border_detail bg-[#1e1b4b]">
                {on ? (
                    <iframe
                        src={`/chip-tv/index.html?lang=${locale}${film}`}
                        title={c.title}
                        allow="autoplay; clipboard-write; web-share"
                        referrerPolicy="no-referrer"
                        className="h-full w-full border-0"
                        data-testid="chip-tv-frame"
                    />
                ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-4 px-4 text-center">
                        <Mascot size={128} mood="vui" />
                        {film && <p className="text-base font-semibold text-white">🎁 {c.gift}</p>}
                        <button
                            type="button"
                            onClick={() => setOn(true)}
                            className="min-h-12 rounded-full bg-color_accent px-8 text-base font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background"
                        >
                            📺 {film ? c.watch : c.start}
                        </button>
                        <p className="max-w-md text-sm text-indigo-100">{c.note}</p>
                    </div>
                )}
            </div>
        </section>
    );
}
