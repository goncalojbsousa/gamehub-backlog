'use client';

/**
 * The founders' line: the Game9K mission (owner, 17/12/2026), then what Game9K does with it.
 * Plain words only, never a quotation of scripture or its reference (docs/quy-tac/01-san-pham.md,
 * P10). It stands on /about, in the footer and on the studio pages, never on the home page, a
 * game page or while playing.
 *
 * - "hero": the opening block of /about.
 * - "line": one quiet line above the footer's copyright.
 * - "studio": for studios, with the one-line SDK promise.
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';

export function Manifesto({ variant, onBand = false }: { variant: 'hero' | 'line' | 'studio'; onBand?: boolean }) {
    const { t } = useLanguage();

    // On the ink band of the studio pages (src/components/studio-ui): no box, the band is the frame.
    if (variant === 'studio' && onBand) {
        return (
            <figure>
                <figcaption className="text-[13px] font-semibold text-sui-mute">{t('manifesto.kicker')}</figcaption>
                <p className="mt-2 font-serif text-xl italic leading-snug text-sui-ink sm:text-2xl">{t('manifesto.mission')}</p>
                <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-sui-mute">
                    {t('manifesto.build')} <strong className="font-semibold text-sui-ink">{t('manifesto.studio')}</strong>
                </p>
            </figure>
        );
    }

    if (variant === 'line') {
        return (
            <p className="mb-6 text-center text-sm italic text-color_text_sec">
                {t('manifesto.mission')}
                <span className="mx-2 not-italic" aria-hidden="true">·</span>
                <span className="not-italic">{t('manifesto.tap')}</span>
            </p>
        );
    }

    if (variant === 'studio') {
        return (
            <figure className="mb-6 rounded-xl border border-border_detail bg-color_sec px-4 py-4 sm:px-6">
                <figcaption className="text-xs font-semibold uppercase tracking-[0.2em] text-color_text_sec">{t('manifesto.kicker')}</figcaption>
                <p className="mt-1 font-serif text-lg italic leading-snug text-color_text sm:text-xl">
                    {t('manifesto.mission')}
                </p>
                <p className="mt-3 text-sm text-color_text sm:text-base">
                    {t('manifesto.build')} <strong>{t('manifesto.studio')}</strong>
                </p>
            </figure>
        );
    }

    return (
        <section aria-labelledby="manifesto-mission" className="mx-auto max-w-3xl px-4 py-10 text-center sm:py-16">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-color_text_sec">{t('manifesto.kicker')}</p>
            <p id="manifesto-mission" className="mt-5 font-serif text-3xl italic leading-tight text-color_text sm:text-5xl">
                {t('manifesto.mission')}
            </p>
            <p className="mx-auto mt-8 max-w-2xl text-xl leading-relaxed text-color_text sm:text-2xl">{t('manifesto.build')}</p>
            <Link
                href="/play"
                className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-color_accent px-7 py-3 text-lg font-semibold text-white dark:text-background transition hover:opacity-90"
            >
                ▶ {t('manifesto.tap')}
            </Link>
        </section>
    );
}
