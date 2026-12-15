'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { computePassport, type PassportData } from '@/src/lib/passport';
import { useLanguage } from '@/src/context/languageContext';

/**
 * Explorer Passport (design S8) — the long view of a child's own journeys.
 *
 * All numbers are derived from device-local records inside an effect, so the
 * server render and the first client render agree (neutral state), then the
 * real counts appear without a reload. XP is the only server number here:
 * it is read from the existing `/api/gamification/me` and simply omitted
 * for signed-out visitors — never faked, never defaulted to a stale 0.
 */
export const PassportView: React.FC = () => {
    const { t } = useLanguage();
    const [data, setData] = useState<PassportData | null>(null);
    const [xp, setXp] = useState<number | null>(null);

    useEffect(() => {
        setData(computePassport());
    }, []);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/gamification/me', { credentials: 'same-origin' })
            .then((res) => (res.ok ? res.json() : null))
            .then((body) => {
                if (!cancelled && body && typeof body.xp === 'number') setXp(body.xp);
            })
            .catch(() => {
                /* signed out or endpoint unreachable — the row degrades to the note */
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const mainStyle = {
        backgroundImage: `linear-gradient(to bottom, var(--gradient-start), var(--background)), url(/login-bg.webp)`,
        backgroundSize: '100% 1200px',
        backgroundPosition: 'center top',
        backgroundRepeat: 'no-repeat',
        backgroundColor: 'var(--background)',
    };

    const unlocked = data?.badges.filter((b) => b.unlocked).length ?? 0;

    return (
        <main className="relative min-h-screen bg-background pt-36 transition-colors duration-200 sm:pt-32 lg:pt-24" style={mainStyle}>
            <Navbar />

            <div className="container mx-auto px-4 py-8 lg:px-8">
                {/* ── Passport card (design S8: dark, no scores, no ranking) ── */}
                <section
                    aria-labelledby="passport-title"
                    className="animate-slide-in-up rounded-2xl bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 p-6 text-white shadow-xl sm:p-8"
                >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <h1 id="passport-title" className="text-2xl font-bold sm:text-3xl">
                                {t('passport.title')}
                            </h1>
                            <p className="mt-1 text-sm text-stone-300">
                                {t('passport.subtitle', { plans: data?.plans ?? 0 })}
                            </p>
                        </div>
                        <span className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-semibold">
                            {t('passport.badgesTitle')}: {unlocked}/{data?.badges.length ?? 6}
                        </span>
                    </div>

                    {/* XP Loyalty — real number when signed in, honest note otherwise. */}
                    <p className="mt-5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-stone-200">
                        {xp !== null ? (
                            <>
                                <b>⭐ {xp} XP</b> — {t('passport.xpNote')}
                            </>
                        ) : (
                            <>⭐ {t('passport.xpNote')}</>
                        )}
                        <Link href="/gamification" className="ml-2 font-semibold text-blue-300 underline-offset-2 hover:underline">
                            → {t('nav.gamification')}
                        </Link>
                    </p>

                    {/* Weekly shield: a principle, not a metric — stated once. */}
                    <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-green-500/50 bg-green-500/15 px-4 py-1.5 text-sm font-semibold text-green-300">
                        🛡 {t('passport.shield')}
                    </p>
                </section>

                {/* ── Badge grid ─────────────────────────────────────────── */}
                <section aria-label={t('passport.badgesTitle')} className="mt-8">
                    <h2 className="mb-4 text-xl font-bold text-color_text">
                        {t('passport.badgesTitle')}
                    </h2>

                    {!data || data.plans === 0 ? (
                        <div className="rounded-xl border border-border_detail bg-color_sec p-8 text-center shadow-lg">
                            <p className="mb-4 text-color_text_sec">{t('passport.empty')}</p>
                            <Link
                                href="/search"
                                className="inline-flex min-h-[44px] items-center rounded-lg bg-color_reverse_sec px-6 py-3 font-medium text-color_main transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                            >
                                ✨ {t('passport.cta')}
                            </Link>
                        </div>
                    ) : (
                        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                            {data.badges.map((badge) => (
                                <li
                                    key={badge.id}
                                    className={`rounded-xl border p-4 text-center shadow-sm transition ${
                                        badge.unlocked
                                            ? 'border-color_accent bg-color_sec'
                                            : 'border-border_detail bg-color_main opacity-75'
                                    }`}
                                >
                                    <span className="mb-2 block text-3xl" aria-hidden="true">
                                        {badge.unlocked ? '🏅' : '🔒'}
                                    </span>
                                    <h3 className="text-sm font-bold text-color_text">
                                        {t(badge.nameKey)}
                                    </h3>
                                    <p className="mt-1 text-xs text-color_text_sec">
                                        {t(badge.descKey)}
                                    </p>
                                    <p
                                        className={`mt-2 text-xs font-bold ${
                                            badge.unlocked ? 'text-color_success' : 'text-color_text_sec'
                                        }`}
                                    >
                                        {badge.unlocked
                                            ? '✓'
                                            : `${badge.progress}/${badge.target}`}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* Honesty note — same sentence the plan panel shows. */}
                <p className="mt-6 max-w-2xl text-sm text-color_text_sec">
                    🛡 {t('search.plan.privacy')}
                </p>
            </div>

            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
};
