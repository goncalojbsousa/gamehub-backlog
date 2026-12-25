'use client';

/**
 * The way in from /gamification and /me/recap: a card from 26/12 to 20/2, a plain link the rest of the
 * year. Nothing before the first passport opens, nothing counting down.
 */

import { useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { latestPassportYear, passportPath, passportSeason } from '@/src/lib/year-passport/window';
import { put, usePassportCopy } from './copy';

export default function PassportInvite({ className = '' }: { className?: string }) {
    const c = usePassportCopy();
    const [now, setNow] = useState<{ year: number | null; season: boolean } | null>(null);
    useEffect(() => setNow({ year: latestPassportYear(), season: passportSeason() !== null }), []);
    if (!now?.year) return null;
    const href = passportPath(now.year);
    if (!now.season) {
        return (
            <Link href={href} className={`inline-flex min-h-11 items-center text-sm font-medium text-color_accent hover:underline ${className}`}>
                {put(c.title, { year: now.year })}
            </Link>
        );
    }
    return (
        <section className={`flex items-center gap-4 rounded-lg border border-border_detail bg-color_sec p-4 ${className}`}>
            <span aria-hidden className="year-passport-leather flex h-20 w-14 flex-none items-center justify-center rounded-l-sm rounded-r-lg">
                {/* eslint-disable-next-line @next/next/no-img-element -- static SVG */}
                <img src="/brand/chip-items/chip-base.svg" alt="" width={44} height={46} className="w-10" />
            </span>
            <div className="min-w-0 flex-1">
                <p className="font-semibold text-color_text">{put(c.ready, { year: now.year })}</p>
                <Link href={href} className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-border_detail bg-color_sec px-4 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent">
                    {c.open}
                </Link>
            </div>
        </section>
    );
}
