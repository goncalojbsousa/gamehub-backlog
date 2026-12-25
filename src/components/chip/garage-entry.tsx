'use client';

/**
 * The way into Garage của Chip from /chip (docs/nghiep-vu/44 §7, decision 6): one card. Since 20/12/2026 the Chip menu and the tab bar also lead there (docs/nghiep-vu/61).
 * Words from the main catalogue (12 languages); one 44 px link, as wide as its words (clear of the Chip button).
 * Same column as the phone above it (ChipPhone's container).
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';

export function GarageEntry() {
    const { t } = useLanguage();
    return (
        <section className="container mx-auto -mt-4 max-w-5xl px-3 pb-10 sm:px-4 lg:px-8">
            <div className="flex flex-col gap-3 rounded-lg border border-border_detail bg-color_sec p-4 sm:flex-row sm:items-center sm:gap-5">
                <span aria-hidden className="relative hidden h-20 w-20 shrink-0 sm:block">
                    {/* eslint-disable-next-line @next/next/no-img-element -- static SVG layers, nothing to optimise */}
                    <img src="/brand/chip-items/chip-base.svg" alt="" width={80} height={84} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full" />
                    {/* eslint-disable-next-line @next/next/no-img-element -- static SVG layers, nothing to optimise */}
                    <img src="/brand/chip-items/hat-builder.svg" alt="" width={80} height={84} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full" />
                </span>
                <div className="min-w-0 sm:flex-1">
                    <h2 className="text-lg font-bold text-color_text">{t('chip.garage.title')}</h2>
                    <p className="mt-1 text-sm text-color_text_sec">{t('chip.garage.desc')}</p>
                </div>
                <Link
                    href="/chip/garage"
                    className="inline-flex min-h-11 shrink-0 items-center justify-center self-start rounded-lg bg-color_accent px-4 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent dark:text-background"
                >
                    {t('chip.garage.cta')}
                </Link>
            </div>
        </section>
    );
}
