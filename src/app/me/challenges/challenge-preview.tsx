'use client';

/**
 * S13 · `/me/challenges` before the first challenge (tester mục 3): instead of
 * one line of "nothing yet", three steps with a game to start from, and a
 * sample of what the list looks like once friends answer, marked "Mẫu". The
 * sample is made up; no real player's name or score is shown.
 */

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import { gameTitle } from '@/src/data/playcombo';
import { ownGames, playPath } from '@/src/data/own-games';

/** Game9K's own games with a score, so "Thách bạn" shows on their result card. */
const CHALLENGE_GAMES = ['g9k-2048', 'g9k-lat-the', 'g9k-tinh-nham', 'g9k-cham-nhanh', 'g9k-xay-thap', 'g9k-ban-sao'];

const card = 'rounded-lg border border-border_detail bg-color_sec p-4';

export function ChallengeStart() {
    const { t } = useLanguage();
    const games = CHALLENGE_GAMES.map((id) => ownGames.find((g) => g.id === id)).filter((g) => g !== undefined);
    const first = games[0];
    return (
        <section aria-labelledby="mych-start" className={card}>
            <h2 id="mych-start" className="text-lg font-semibold text-color_text">
                {t('s13.mych.startTitle')}
            </h2>
            <ol className="mt-2 list-decimal space-y-1 ps-5 text-sm text-color_text_sec">
                <li>{t('s13.mych.step1')}</li>
                <li>{t('s13.mych.step2')}</li>
                <li>{t('s13.mych.step3')}</li>
            </ol>
            {first ? (
                <Link
                    href={playPath(first.id)}
                    className="mt-4 inline-flex min-h-11 items-center rounded-full bg-color_accent px-5 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background"
                >
                    ▶ {t('s13.play', { game: first.title })}
                </Link>
            ) : null}
            <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-color_text_sec">{t('s13.mych.orPick')}</p>
            <ul className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
                {games.map((g) => (
                    <li key={g.id} className="min-w-0">
                        <Link
                            href={playPath(g.id)}
                            className="group block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            <span className="block aspect-square overflow-hidden rounded-lg bg-border_detail">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={g.image}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    width={160}
                                    height={160}
                                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                                />
                            </span>
                            <span className="mt-1 line-clamp-2 block text-xs font-medium text-color_text">{gameTitle(g, t)}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

/** What the page looks like with challenges: a made-up example, said so on the card. */
export function ChallengeSample({ signIn }: { signIn: boolean }) {
    const { t, locale } = useLanguage();
    const fmt = (n: number) => n.toLocaleString(locale);
    const row = 'flex items-center justify-between gap-3 border-b border-border_detail py-2.5 last:border-0';
    return (
        <section aria-labelledby="mych-sample" className={card}>
            <div className="flex items-center justify-between gap-3">
                <h2 id="mych-sample" className="text-sm font-semibold uppercase tracking-wide text-color_text_sec">
                    {t('s13.mych.sampleTitle')}
                </h2>
                <span className="rounded-full border border-dashed border-color_text_sec px-2 py-0.5 text-[11px] font-semibold uppercase text-color_text_sec">
                    {t('s13.sample')}
                </span>
            </div>
            <p className="mt-3 text-xs font-semibold text-color_text_sec">{t('mych.sent')}</p>
            <ul aria-label={t('mych.sent')}>
                <li className={row}>
                    <div className="min-w-0">
                        <p className="truncate font-medium text-color_text">Ghép số 2048 · {fmt(2048)}</p>
                        <p className="text-xs text-color_text_sec">{t('mych.stats', { n: 3, b: 1 })}</p>
                    </div>
                </li>
            </ul>
            <p className="mt-3 text-xs font-semibold text-color_text_sec">{t('mych.taken')}</p>
            <ul aria-label={t('mych.taken')}>
                <li className={row}>
                    <div className="min-w-0">
                        <p className="truncate font-medium text-color_text">Lật thẻ trí nhớ · {t('challenge.target', { score: fmt(1200) })}</p>
                        <p className="text-xs text-color_success">{t('challenge.yourBest', { score: fmt(1350) })} ✓</p>
                    </div>
                </li>
                <li className={row}>
                    <div className="min-w-0">
                        <p className="truncate font-medium text-color_text">Tính nhẩm 60 giây · {t('challenge.target', { score: fmt(42) })}</p>
                        <p className="text-xs text-color_text_sec">{t('mych.notPlayed')}</p>
                    </div>
                </li>
            </ul>
            <p className="mt-3 text-xs text-color_text_sec">{t('s13.mych.sampleNote')}</p>
            {signIn ? (
                <p className="mt-2 text-xs text-color_text_sec">
                    <Link href={`/auth/sign-in?callbackUrl=${encodeURIComponent('/me/challenges')}`} className="font-medium text-color_accent hover:underline">
                        {t('s13.signInKeep')}
                    </Link>
                </p>
            ) : null}
        </section>
    );
}
