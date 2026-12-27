'use client';

/**
 * The journey itself (docs/nghiep-vu/149-xa-la-bao-xa.md), a standalone page in
 * public/g/how-far/ — the /g/ path is what lets the site frame it
 * (X-Frame-Options SAMEORIGIN in src/middleware.ts).
 *
 * The planets are drawn with WebGL, so as on the holiday card nothing loads on
 * arrival: a cover with one button, and the frame mounts on the press.
 * Vietnamese gets index.html, every other language en.html.
 */
import { useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { frameSandbox } from '@/src/lib/player/sandbox';

const BOX = 'block h-[calc(100dvh-5rem)] w-full sm:h-[calc(100dvh-8rem)] lg:h-[calc(100dvh-6rem)]';

const COPY = {
    vi: { app: '/g/how-far/index.html', title: 'Xa là bao xa?', lead: 'Cùng Chip và cả nhà bay từ Trái Đất tới rìa vũ trụ. Khoảng cách vẽ đúng tỉ lệ.', go: 'Bay thôi' },
    en: { app: '/g/how-far/en.html', title: 'How far is far?', lead: 'Fly with Chip and family from Earth to the edge of the universe, with distances drawn to scale.', go: 'Take off' },
};

export function HowFarFrame() {
    const { locale } = useLanguage();
    const c = locale === 'vi' ? COPY.vi : COPY.en;
    const [opened, setOpened] = useState(false);

    if (!opened) {
        return (
            <section lang={locale === 'vi' ? 'vi' : 'en'} className={`${BOX} flex flex-col items-center justify-center gap-4 bg-[#030a18] px-4 text-center`} data-testid="how-far-cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/chip-fox/chip-wave.svg" alt="" width={140} height={140} />
                <h2 className="text-2xl font-bold text-[#eef1f8] sm:text-3xl">{c.title}</h2>
                <p className="max-w-md text-[#c7d3ea]">{c.lead}</p>
                <button
                    type="button"
                    onClick={() => setOpened(true)}
                    className="inline-flex min-h-11 items-center rounded-full bg-amber-300 px-6 font-semibold text-stone-900 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                    {c.go}
                </button>
            </section>
        );
    }

    return (
        <iframe
            src={c.app}
            title={c.title}
            sandbox={frameSandbox(c.app, '', true).sandbox}
            allow="clipboard-write"
            // Arrow keys fly at once, without a first click inside the frame.
            ref={(el) => el?.focus()}
            referrerPolicy="no-referrer"
            data-testid="how-far-app"
            className={`${BOX} border-0 bg-[#030a18]`}
        />
    );
}
