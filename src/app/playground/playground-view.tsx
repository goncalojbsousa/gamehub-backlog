'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { useLanguage } from '@/src/context/languageContext';
import playComboGames from '@/src/data/playcombo-games.json';
import { rankCatalogue, type CatalogueGame } from '@/src/lib/playgroundCuration';

/**
 * Playground (design S12) — the Portal's curation walkthrough.
 *
 * Structure borrows from the references the review asked for:
 * - step sidebar + "Bước n/5" progression with live pass counters
 *   (well-kept-secrets lesson rail),
 * - sandboxed iframe preview straight from committed data
 *   (ai-browser-games run cards — no runtime model calls),
 * - on-device deterministic scoring (Zero-Tracking: nothing leaves).
 */
export const PlaygroundView: React.FC = () => {
    const { t } = useLanguage();
    const ranked = useMemo(() => rankCatalogue(playComboGames as CatalogueGame[]), []);
    const [index, setIndex] = useState(0);
    /** Criteria reveal one at a time — the "lesson step" feel. */
    const [revealed, setRevealed] = useState(1);

    const entry = ranked[index % ranked.length];
    const { game, result } = entry;
    const total = result.checks.length;
    const doneReveal = revealed >= total;

    const nextGame = () => {
        setIndex((i) => (i + 1) % ranked.length);
        setRevealed(1);
    };

    const mainStyle = {
        backgroundImage: `linear-gradient(to bottom, var(--gradient-start), var(--background)), url(/login-bg.webp)`,
        backgroundSize: '100% 1200px',
        backgroundPosition: 'center top',
        backgroundRepeat: 'no-repeat',
        backgroundColor: 'var(--background)',
    };

    return (
        <main className="relative min-h-screen bg-background pt-36 transition-colors duration-200 sm:pt-32 lg:pt-24" style={mainStyle}>
            <Navbar />

            <div className="container mx-auto px-4 py-8 lg:px-8">
                <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('playground.title')}</h1>
                <p className="mt-1 max-w-2xl text-sm text-color_text_sec">{t('playground.subtitle')}</p>

                <div className="mt-6 grid gap-4 lg:grid-cols-[280px_1fr]">
                    {/* ── Criteria rail (lesson sidebar pattern) ── */}
                    <aside
                        aria-label={t('playground.criteriaTitle')}
                        className="rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg"
                    >
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-sm font-bold text-color_text">{t('playground.criteriaTitle')}</h2>
                            <span className="rounded-full bg-color_reverse_sec px-2.5 py-1 text-xs font-bold text-color_main">
                                {t('playground.stepOf', { current: Math.min(revealed, total), total })}
                            </span>
                        </div>

                        <ol className="space-y-2">
                            {result.checks.map((check, i) => {
                                const shown = i < revealed;
                                return (
                                    <li
                                        key={check.id}
                                        className={`rounded-lg border px-3 py-2.5 text-sm transition ${
                                            !shown
                                                ? 'border-border_detail opacity-50'
                                                : check.pass
                                                  ? 'border-green-500/50 bg-green-500/10'
                                                  : 'border-amber-500/50 bg-amber-500/10'
                                        }`}
                                    >
                                        <span className="flex items-start gap-2">
                                            <span aria-hidden="true" className="font-bold">
                                                {!shown ? '·' : check.pass ? '✓' : '✗'}
                                            </span>
                                            <span className="text-color_text">{t(check.labelKey as never)}</span>
                                        </span>
                                        {shown && (
                                            <span className="mt-1 block pl-5 text-xs text-color_text_sec">
                                                {check.evidence}
                                            </span>
                                        )}
                                    </li>
                                );
                            })}
                        </ol>

                        <div className="mt-4 flex flex-col gap-2">
                            {!doneReveal ? (
                                <button
                                    type="button"
                                    onClick={() => setRevealed((r) => r + 1)}
                                    className="min-h-[44px] rounded-lg bg-color_reverse_sec px-4 py-3 font-medium text-color_main transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                                >
                                    → {t('playground.stepOf', { current: Math.min(revealed + 1, total), total })}
                                </button>
                            ) : (
                                <p
                                    role="status"
                                    className={`rounded-lg px-4 py-3 text-center text-sm font-bold ${
                                        result.verdict
                                            ? 'bg-green-500/15 text-green-600 dark:text-green-400'
                                            : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                    }`}
                                >
                                    {result.verdict ? `🏅 ${t('playground.verdict')}` : `⚠️ ${t('playground.verdictFail')}`}
                                    <span className="mt-1 block text-xs font-medium opacity-80">
                                        {t('playground.score', { passed: result.passed })}
                                    </span>
                                </p>
                            )}
                        </div>
                    </aside>

                    {/* ── Game under review: run-card + sandboxed preview ── */}
                    <section className="rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg sm:p-6" aria-label={game.title}>
                        <div className="flex flex-wrap items-start gap-4">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={game.image}
                                alt=""
                                width={96}
                                height={72}
                                loading="lazy"
                                className="h-[72px] w-24 shrink-0 rounded-lg border border-border_detail object-cover"
                            />
                            <div className="min-w-0 flex-1">
                                <h2 className="truncate text-lg font-bold text-color_text" title={game.title}>
                                    {game.title}
                                </h2>
                                <p className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                                    {game.category}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <Link
                                    href={`/play/${game.id}`}
                                    className="inline-flex min-h-[44px] items-center rounded-lg bg-color_reverse_sec px-5 py-3 font-medium text-color_main transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                                >
                                    ▶ {t('playground.play')}
                                </Link>
                                <button
                                    type="button"
                                    onClick={nextGame}
                                    className="inline-flex min-h-[44px] items-center rounded-lg border border-border_detail bg-color_main px-5 py-3 font-medium text-color_text transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                                >
                                    {t('playground.next')} →
                                </button>
                            </div>
                        </div>

                        <p className="mt-3 text-sm text-color_text_sec">{game.description}</p>

                        {/* Same sandbox policy as /play — third-party embed, no extra privileges. */}
                        <div className="mt-4 overflow-hidden rounded-lg border border-border_detail bg-color_main">
                            <iframe
                                src={game.url}
                                title={game.title}
                                loading="lazy"
                                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock allow-orientation-lock"
                                className="h-[360px] w-full"
                            />
                        </div>

                        <p className="mt-3 text-xs text-color_text_sec">🛡 {t('playground.note')}</p>
                    </section>
                </div>
            </div>

            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
};
