'use client';

/**
 * The founders' line (owner, 12/2026): Genesis 1:31, then what Game9K does with it.
 * A statement of where the portal comes from, not a feature: it stands on /about, in
 * the footer and on the studio pages, never on the home page, a game page or while
 * playing (docs/north-star-charter.md, section 0).
 *
 * - "hero": the opening block of /about.
 * - "line": one quiet line above the footer's copyright.
 * - "studio": for studios, with the one-line SDK promise.
 */

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';

export function Manifesto({ variant }: { variant: 'hero' | 'line' | 'studio' }) {
    const { t } = useLanguage();

    if (variant === 'line') {
        return (
            <p className="mb-6 text-center text-sm italic text-color_text_sec">
                “{t('manifesto.verse')}” <span className="not-italic">({t('manifesto.ref')})</span>
                <span className="mx-2 not-italic" aria-hidden="true">·</span>
                <span className="not-italic">{t('manifesto.tap')}</span>
            </p>
        );
    }

    if (variant === 'studio') {
        return (
            <figure className="mb-6 rounded-xl border border-border_detail bg-color_sec px-4 py-4 sm:px-6">
                <blockquote className="font-serif text-lg italic leading-snug text-color_text sm:text-xl">
                    “{t('manifesto.verse')}”
                </blockquote>
                <figcaption className="mt-1 text-sm text-color_text_sec">{t('manifesto.ref')}</figcaption>
                <p className="mt-3 text-sm text-color_text sm:text-base">
                    {t('manifesto.build')} <strong>{t('manifesto.studio')}</strong>
                </p>
            </figure>
        );
    }

    return (
        <section aria-labelledby="manifesto-verse" className="mx-auto max-w-3xl px-4 py-10 text-center sm:py-16">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-color_text_sec">{t('manifesto.kicker')}</p>
            <blockquote id="manifesto-verse" className="mt-5 font-serif text-3xl italic leading-tight text-color_text sm:text-5xl">
                “{t('manifesto.verse')}”
            </blockquote>
            <p className="mt-3 text-base text-color_text_sec">{t('manifesto.ref')}</p>
            <p className="mx-auto mt-8 max-w-2xl text-xl leading-relaxed text-color_text sm:text-2xl">{t('manifesto.build')}</p>
            <Link
                href="/play"
                className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-color_reverse px-7 py-3 text-lg font-semibold text-color_main transition hover:opacity-90"
            >
                ▶ {t('manifesto.tap')}
            </Link>
        </section>
    );
}
